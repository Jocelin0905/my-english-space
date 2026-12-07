import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppData,
  HistoryEvent,
  HistoryType,
  Sentence,
  SentenceEdit,
  SentenceState,
  Settings,
  Scenario,
  WordEntry,
  WordState,
} from '../types';
import { EMPTY_DATA, loadSettings, saveSettings } from '../data/defaults';
import { SCENARIOS, CATEGORIES, CATEGORY_MAP } from '../data/scenarios';
import { SYSTEM_SENTENCES, SYSTEM_SENTENCE_MAP } from '../data/sentences';
import { DICTIONARY } from '../data/dictionary';
import { clearStoredData, loadAppData, saveAppData, flushSave } from '../services/storage/db';
import { mergeData } from '../services/storage/backup';
import { uid } from '../utils/id';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export interface NewSentenceInput {
  en: string;
  zh: string;
  sceneId: string;
  level?: Sentence['level'];
  tags?: string[];
  note?: string;
  origin?: string;
}

interface Actions {
  markWord: (lemma: string, form: string, sceneId?: string) => void;
  unmarkWord: (lemma: string) => void;
  setWordState: (lemma: string, state: WordState) => void;
  setWordMeaning: (lemma: string, zh: string) => void;
  toggleWordFavorite: (lemma: string) => void;
  toggleSentenceFavorite: (id: string) => void;
  setSentenceState: (id: string, state: SentenceState) => void;
  addSentence: (input: NewSentenceInput) => Sentence;
  updateSentence: (id: string, patch: SentenceEdit) => void;
  deleteSentence: (id: string) => void;
  addScene: (input: {
    name: string;
    nameZh: string;
    description: string;
    icon: string;
    categoryId: Scenario['categoryId'];
  }) => Scenario;
  updateScene: (id: string, patch: Partial<Scenario>) => void;
  deleteScene: (id: string) => void;
  addExpression: (input: { en: string; zh?: string }) => void;
  removeExpression: (id: string) => void;
  recordReview: (lemma: string, result: 'remembered' | 'forgot') => void;
  updateSettings: (patch: Partial<Settings>) => void;
  importData: (next: AppData, mode: 'merge' | 'replace') => void;
  clearAll: () => Promise<void>;
  logSceneVisit: (sceneId: string) => void;
  logEvent: (type: HistoryType, refId: string, label: string) => void;
}

interface StoreValue {
  data: AppData;
  ready: boolean;
  scenarios: Scenario[];
  builtinScenarios: Scenario[];
  customScenarios: Scenario[];
  scenesByCategory: Record<string, Scenario[]>;
  sentences: Sentence[];
  sentenceById: Map<string, Sentence>;
  sentenceCountByScene: Record<string, number>;
  words: WordEntry[];
  wordByLemma: Map<string, WordEntry>;
  favoriteSentences: Sentence[];
  actions: Actions;
  sceneName: (sceneId: string) => string;
  sceneOf: (sceneId: string) => Scenario | undefined;
  sentencesOfScene: (sceneId: string) => Sentence[];
}

const StoreContext = createContext<StoreValue | null>(null);

function historyEntry(type: HistoryType, refId: string, label: string): HistoryEvent {
  return { id: uid('h'), type, refId, label, at: Date.now() };
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [ready, setReady] = useState(false);

  // ── 启动：从 IndexedDB 读取历史数据 ───────────────────────────────────
  // 注意：这里不能用「只执行一次」的 ref 守卫。React 18 StrictMode 会挂载两次，
  // 守卫会让第一次执行被 cleanup 取消、第二次又提前 return，导致数据永远读不出来。
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const stored = await loadAppData();
      if (cancelled) return;
      const localSettings = loadSettings();
      if (stored) {
        setData({ ...stored, settings: { ...stored.settings, ...localSettings } });
      } else {
        setData({ ...EMPTY_DATA, settings: localSettings });
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── 持久化：数据变化后防抖写入 ────────────────────────────────────────
  useEffect(() => {
    if (!ready) return;
    saveAppData(data);
    saveSettings(data.settings);
  }, [data, ready]);

  // 离开页面前把未落盘的改动写完
  useEffect(() => {
    const handler = () => {
      void flushSave();
    };
    window.addEventListener('pagehide', handler);
    window.addEventListener('beforeunload', handler);
    return () => {
      window.removeEventListener('pagehide', handler);
      window.removeEventListener('beforeunload', handler);
    };
  }, []);

  const logEvent = useCallback((type: HistoryType, refId: string, label: string) => {
    setData((prev) => ({
      ...prev,
      history: [historyEntry(type, refId, label), ...prev.history].slice(0, 300),
    }));
  }, []);

  const markWord = useCallback((lemma: string, form: string, sceneId?: string) => {
    const key = lemma.toLowerCase();
    setData((prev) => {
      const existing = prev.words[key];
      const now = Date.now();
      const dict = DICTIONARY[key];
      const nextWord: WordEntry = existing
        ? {
            ...existing,
            state: existing.state === 'mastered' ? 'marked' : existing.state,
            sceneIds: sceneId
              ? [...new Set([...existing.sceneIds, sceneId])]
              : existing.sceneIds,
            updatedAt: now,
          }
        : {
            id: key,
            lemma: key,
            display: form,
            ipa: dict?.ipa,
            pos: dict?.pos,
            baseZh: dict?.zh,
            state: 'marked',
            favorite: false,
            sceneIds: sceneId ? [sceneId] : [],
            createdAt: now,
            updatedAt: now,
            reviewCount: 0,
            correctStreak: 0,
          };
      return {
        ...prev,
        words: { ...prev.words, [key]: nextWord },
        history: [historyEntry('word', key, form), ...prev.history].slice(0, 300),
      };
    });
  }, []);

  const unmarkWord = useCallback((lemma: string) => {
    setData((prev) => {
      const next = { ...prev.words };
      delete next[lemma.toLowerCase()];
      return { ...prev, words: next };
    });
  }, []);

  const setWordState = useCallback((lemma: string, state: WordState) => {
    setData((prev) => {
      const key = lemma.toLowerCase();
      const existing = prev.words[key];
      if (!existing) return prev;
      return {
        ...prev,
        words: {
          ...prev.words,
          [key]: {
            ...existing,
            state,
            updatedAt: Date.now(),
            nextReviewAt: state === 'mastered' ? existing.nextReviewAt : Date.now(),
          },
        },
      };
    });
  }, []);

  const setWordMeaning = useCallback((lemma: string, zh: string) => {
    setData((prev) => {
      const key = lemma.toLowerCase();
      const existing = prev.words[key];
      if (!existing) return prev;
      return {
        ...prev,
        words: {
          ...prev.words,
          [key]: { ...existing, customZh: zh.trim() || undefined, updatedAt: Date.now() },
        },
      };
    });
  }, []);

  const toggleWordFavorite = useCallback((lemma: string) => {
    setData((prev) => {
      const key = lemma.toLowerCase();
      const existing = prev.words[key];
      if (!existing) return prev;
      return {
        ...prev,
        words: {
          ...prev.words,
          [key]: { ...existing, favorite: !existing.favorite, updatedAt: Date.now() },
        },
      };
    });
  }, []);

  const toggleSentenceFavorite = useCallback((id: string) => {
    setData((prev) => {
      const has = prev.favoriteSentences.includes(id);
      return {
        ...prev,
        favoriteSentences: has
          ? prev.favoriteSentences.filter((x) => x !== id)
          : [id, ...prev.favoriteSentences],
        history: has
          ? prev.history
          : [historyEntry('favorite', id, '收藏句子'), ...prev.history].slice(0, 300),
      };
    });
  }, []);

  const setSentenceState = useCallback((id: string, state: SentenceState) => {
    setData((prev) => ({
      ...prev,
      sentenceStates: { ...prev.sentenceStates, [id]: state },
    }));
  }, []);

  const addSentence = useCallback((input: NewSentenceInput): Sentence => {
    const now = Date.now();
    const sentence: Sentence = {
      id: uid('usr'),
      en: input.en.trim(),
      zh: input.zh.trim(),
      sceneId: input.sceneId,
      source: 'user',
      level: input.level ?? 'A1',
      tags: input.tags ?? [],
      note: input.note,
      origin: input.origin,
      createdAt: now,
      updatedAt: now,
    };
    setData((prev) => ({
      ...prev,
      userSentences: [sentence, ...prev.userSentences],
      history: [historyEntry('sentence', sentence.id, sentence.en), ...prev.history].slice(0, 300),
    }));
    return sentence;
  }, []);

  const updateSentence = useCallback((id: string, patch: SentenceEdit) => {
    setData((prev) => {
      const isSystem = !!SYSTEM_SENTENCE_MAP[id];
      if (isSystem) {
        // 系统句子：修改保存在叠加层，原始内容永远保留
        return {
          ...prev,
          edits: {
            ...prev.edits,
            [id]: { ...(prev.edits[id] ?? {}), ...patch },
          },
        };
      }
      return {
        ...prev,
        userSentences: prev.userSentences.map((s) =>
          s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s,
        ),
      };
    });
  }, []);

  const deleteSentence = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      userSentences: prev.userSentences.filter((s) => s.id !== id),
      favoriteSentences: prev.favoriteSentences.filter((x) => x !== id),
      edits: Object.fromEntries(Object.entries(prev.edits).filter(([k]) => k !== id)),
    }));
  }, []);

  const addScene = useCallback(
    (input: {
      name: string;
      nameZh: string;
      description: string;
      icon: string;
      categoryId: Scenario['categoryId'];
    }): Scenario => {
      const scene: Scenario = {
        id: uid('scene'),
        categoryId: input.categoryId,
        name: input.name.trim(),
        nameZh: input.nameZh.trim() || input.name.trim(),
        description: input.description.trim(),
        icon: input.icon || '📁',
        builtin: false,
        createdAt: Date.now(),
      };
      setData((prev) => ({ ...prev, userScenes: [...prev.userScenes, scene] }));
      return scene;
    },
    [],
  );

  const updateScene = useCallback((id: string, patch: Partial<Scenario>) => {
    setData((prev) => ({
      ...prev,
      userScenes: prev.userScenes.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteScene = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.userScenes.find((s) => s.id === id);
      if (!target) return prev;
      // 找一个同大类的其它自定义分类来接收句子；找不到就归到「未分类」，
      // 句子本身绝不因为删分类而丢失。
      const fallback = prev.userScenes.find(
        (s) => s.id !== id && s.categoryId === target.categoryId,
      );
      return {
        ...prev,
        userScenes: prev.userScenes.filter((s) => s.id !== id),
        userSentences: prev.userSentences.map((s) =>
          s.sceneId === id
            ? { ...s, sceneId: fallback ? fallback.id : 'uncategorized' }
            : s,
        ),
      };
    });
  }, []);

  const addExpression = useCallback((input: { en: string; zh?: string }) => {
    setData((prev) => ({
      ...prev,
      expressions: [
        { id: uid('exp'), en: input.en.trim(), zh: input.zh?.trim(), createdAt: Date.now() },
        ...prev.expressions,
      ],
    }));
  }, []);

  const removeExpression = useCallback((id: string) => {
    setData((prev) => ({ ...prev, expressions: prev.expressions.filter((e) => e.id !== id) }));
  }, []);

  const recordReview = useCallback((lemma: string, result: 'remembered' | 'forgot') => {
    setData((prev) => {
      const key = lemma.toLowerCase();
      const word = prev.words[key];
      if (!word) return prev;
      const now = Date.now();
      const streak = result === 'remembered' ? word.correctStreak + 1 : 0;
      const nextState: WordState = result === 'forgot' ? 'review' : streak >= 2 ? 'mastered' : 'marked';
      const nextReviewAt =
        result === 'forgot' ? now : nextState === 'mastered' ? now + 14 * DAY : now + 2 * DAY;
      const updated: WordEntry = {
        ...word,
        state: nextState,
        reviewCount: word.reviewCount + 1,
        correctStreak: streak,
        lastReviewedAt: now,
        nextReviewAt,
        updatedAt: now,
      };
      return {
        ...prev,
        words: { ...prev.words, [key]: updated },
        reviewLog: [
          { id: uid('rv'), wordId: key, result, at: now },
          ...prev.reviewLog,
        ].slice(0, 1000),
        history: [historyEntry('review', key, word.display), ...prev.history].slice(0, 300),
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const importData = useCallback((next: AppData, mode: 'merge' | 'replace') => {
    setData((prev) => (mode === 'merge' ? mergeData(prev, next) : { ...next }));
  }, []);

  const clearAll = useCallback(async () => {
    await clearStoredData();
    setData({ ...EMPTY_DATA, settings: loadSettings() });
  }, []);

  const logSceneVisit = useCallback((sceneId: string) => {
    setData((prev) => {
      const scene = [...SCENARIOS, ...prev.userScenes].find((s) => s.id === sceneId);
      if (!scene) return prev;
      const last = prev.history[0];
      if (last && last.type === 'scene' && last.refId === sceneId && Date.now() - last.at < 60000) {
        return prev; // 一分钟内重复进入同一场景只记一次
      }
      return {
        ...prev,
        history: [historyEntry('scene', sceneId, scene.name), ...prev.history].slice(0, 300),
      };
    });
  }, []);

  const actions = useMemo<Actions>(
    () => ({
      markWord,
      unmarkWord,
      setWordState,
      setWordMeaning,
      toggleWordFavorite,
      toggleSentenceFavorite,
      setSentenceState,
      addSentence,
      updateSentence,
      deleteSentence,
      addScene,
      updateScene,
      deleteScene,
      addExpression,
      removeExpression,
      recordReview,
      updateSettings,
      importData,
      clearAll,
      logSceneVisit,
      logEvent,
    }),
    [
      markWord,
      unmarkWord,
      setWordState,
      setWordMeaning,
      toggleWordFavorite,
      toggleSentenceFavorite,
      setSentenceState,
      addSentence,
      updateSentence,
      deleteSentence,
      addScene,
      updateScene,
      deleteScene,
      addExpression,
      removeExpression,
      recordReview,
      updateSettings,
      importData,
      clearAll,
      logSceneVisit,
      logEvent,
    ],
  );

  const value = useMemo<StoreValue>(() => {
    const customScenes = data.userScenes ?? [];
    const scenarios = [...SCENARIOS, ...customScenes];

    // 系统句子 + 用户修改叠加层
    const sentences: Sentence[] = SYSTEM_SENTENCES.map((s) => {
      const edit = data.edits[s.id];
      return edit ? { ...s, ...edit, edited: true, updatedAt: Date.now() } : s;
    });
    const userSentences = data.userSentences.map((s) => ({ ...s }));

    const allSentences = [...userSentences, ...sentences];
    const sentenceById = new Map(allSentences.map((s) => [s.id, s]));

    const sentenceCountByScene: Record<string, number> = {};
    for (const s of allSentences) {
      sentenceCountByScene[s.sceneId] = (sentenceCountByScene[s.sceneId] ?? 0) + 1;
    }

    const words = Object.values(data.words).sort((a, b) => b.createdAt - a.createdAt);
    const wordByLemma = new Map(words.map((w) => [w.lemma, w]));

    const favoriteSentences = data.favoriteSentences
      .map((id) => sentenceById.get(id))
      .filter((s): s is Sentence => !!s);

    const scenesByCategory: Record<string, Scenario[]> = {};
    for (const cat of CATEGORIES) {
      scenesByCategory[cat.id] = scenarios.filter((s) => s.categoryId === cat.id);
    }

    const sceneOf = (sceneId: string) => scenarios.find((s) => s.id === sceneId);
    const sceneName = (sceneId: string) => {
      const scene = sceneOf(sceneId);
      if (!scene) return '未分类';
      return scene.nameZh || scene.name;
    };

    return {
      data,
      ready,
      scenarios,
      builtinScenarios: SCENARIOS,
      customScenarios: customScenes,
      scenesByCategory,
      sentences: allSentences,
      sentenceById,
      sentenceCountByScene,
      words,
      wordByLemma,
      favoriteSentences,
      actions,
      sceneName,
      sceneOf,
      sentencesOfScene: (sceneId: string) => allSentences.filter((s) => s.sceneId === sceneId),
    };
  }, [data, ready, actions]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useApp 必须在 AppStoreProvider 内部使用');
  return ctx;
}

export { CATEGORY_MAP };
