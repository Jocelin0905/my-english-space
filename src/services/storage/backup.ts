import type { AppData, Sentence, Scenario, WordEntry } from '../../types';
import { EMPTY_DATA } from '../../data/defaults';

export interface ExportPayload {
  app: 'my-english-space';
  schema: 1;
  exportedAt: string;
  counts: {
    words: number;
    userSentences: number;
    userScenes: number;
    favoriteSentences: number;
  };
  data: AppData;
}

export function buildExport(data: AppData): ExportPayload {
  return {
    app: 'my-english-space',
    schema: 1,
    exportedAt: new Date().toISOString(),
    counts: {
      words: Object.keys(data.words).length,
      userSentences: data.userSentences.length,
      userScenes: data.userScenes.length,
      favoriteSentences: data.favoriteSentences.length,
    },
    data,
  };
}

export function downloadExport(data: AppData): string {
  const payload = buildExport(data);
  const text = JSON.stringify(payload, null, 2);
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `my-english-space-${stamp}.json`;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export class ImportError extends Error {}

/** 严格校验导入文件结构，避免脏数据把整个本地库写坏。 */
export function parseImport(text: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ImportError('文件不是合法的 JSON，请确认选择的是本应用导出的备份文件。');
  }

  const raw = parsed as Partial<ExportPayload> & { data?: unknown };
  const candidate = (raw?.data ?? parsed) as Partial<AppData>;

  if (!candidate || typeof candidate !== 'object') {
    throw new ImportError('文件结构不正确：找不到数据主体。');
  }
  if (raw?.app && raw.app !== 'my-english-space') {
    throw new ImportError('这不是 My English Space 的备份文件。');
  }
  if (candidate.words != null && typeof candidate.words !== 'object') {
    throw new ImportError('文件中的 words 字段格式不正确。');
  }
  if (candidate.userSentences != null && !Array.isArray(candidate.userSentences)) {
    throw new ImportError('文件中的 userSentences 字段格式不正确。');
  }
  if (candidate.userScenes != null && !Array.isArray(candidate.userScenes)) {
    throw new ImportError('文件中的 userScenes 字段格式不正确。');
  }

  const sentences = (candidate.userSentences ?? []).filter(
    (s): s is Sentence =>
      !!s && typeof s.en === 'string' && typeof s.zh === 'string' && typeof s.sceneId === 'string',
  );
  const scenes = (candidate.userScenes ?? []).filter(
    (s): s is Scenario => !!s && typeof s.id === 'string' && typeof s.name === 'string',
  );

  return {
    ...EMPTY_DATA,
    ...candidate,
    version: 1,
    words: sanitizeWords(candidate.words),
    userSentences: sentences,
    userScenes: scenes,
    edits: candidate.edits ?? {},
    favoriteSentences: Array.isArray(candidate.favoriteSentences) ? candidate.favoriteSentences : [],
    expressions: Array.isArray(candidate.expressions) ? candidate.expressions : [],
    sentenceStates: candidate.sentenceStates ?? {},
    reviewLog: Array.isArray(candidate.reviewLog) ? candidate.reviewLog : [],
    history: Array.isArray(candidate.history) ? candidate.history : [],
    settings: { ...EMPTY_DATA.settings, ...(candidate.settings ?? {}) },
  };
}

function sanitizeWords(input: unknown): Record<string, WordEntry> {
  if (!input || typeof input !== 'object') return {};
  const out: Record<string, WordEntry> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    const w = value as Partial<WordEntry>;
    if (!w || typeof w !== 'object' || typeof w.lemma !== 'string') continue;
    out[key] = {
      id: w.id ?? key,
      lemma: w.lemma,
      display: w.display ?? w.lemma,
      ipa: w.ipa,
      pos: w.pos,
      baseZh: w.baseZh,
      customZh: w.customZh,
      state: w.state ?? 'marked',
      favorite: !!w.favorite,
      sceneIds: Array.isArray(w.sceneIds) ? w.sceneIds : [],
      note: w.note,
      createdAt: w.createdAt ?? Date.now(),
      updatedAt: w.updatedAt ?? Date.now(),
      reviewCount: w.reviewCount ?? 0,
      correctStreak: w.correctStreak ?? 0,
      lastReviewedAt: w.lastReviewedAt,
      nextReviewAt: w.nextReviewAt,
    };
  }
  return out;
}

/** 合并导入：以「较新的更新时间为准」，保留两边独有的数据。 */
export function mergeData(current: AppData, incoming: AppData): AppData {
  const words: Record<string, WordEntry> = { ...current.words };
  for (const [key, w] of Object.entries(incoming.words)) {
    const existing = words[key];
    if (!existing || (w.updatedAt ?? 0) >= (existing.updatedAt ?? 0)) {
      words[key] = existing
        ? { ...w, sceneIds: [...new Set([...existing.sceneIds, ...w.sceneIds])] }
        : w;
    }
  }

  const sentenceMap = new Map<string, Sentence>();
  for (const s of current.userSentences) sentenceMap.set(s.id, s);
  for (const s of incoming.userSentences) {
    const existing = sentenceMap.get(s.id);
    if (!existing || (s.updatedAt ?? 0) >= (existing.updatedAt ?? 0)) sentenceMap.set(s.id, s);
  }

  const sceneMap = new Map<string, Scenario>();
  for (const s of current.userScenes) sceneMap.set(s.id, s);
  for (const s of incoming.userScenes) sceneMap.set(s.id, s);

  const history = [...incoming.history, ...current.history]
    .sort((a, b) => b.at - a.at)
    .slice(0, 300);

  const reviewLog = [...incoming.reviewLog, ...current.reviewLog]
    .sort((a, b) => b.at - a.at)
    .slice(0, 1000);

  return {
    version: 1,
    words,
    userSentences: [...sentenceMap.values()],
    userScenes: [...sceneMap.values()],
    edits: { ...incoming.edits, ...current.edits },
    favoriteSentences: [...new Set([...current.favoriteSentences, ...incoming.favoriteSentences])],
    expressions: [
      ...new Map(
        [...current.expressions, ...incoming.expressions].map((e) => [e.id, e]),
      ).values(),
    ],
    sentenceStates: { ...incoming.sentenceStates, ...current.sentenceStates },
    reviewLog,
    history,
    settings: current.settings,
  };
}
