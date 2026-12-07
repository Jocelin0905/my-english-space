import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { CATEGORY_MAP } from '../data/scenarios';
import { tokenize } from '../services/dictionary/tokenize';
import { KNOWN_LEMMAS } from '../services/dictionary/lookup';
import { useSpeak } from '../hooks/useSpeak';
import type { Sentence, WordEntry } from '../types';

interface ReviewItem {
  word: WordEntry;
  sentence?: Sentence;
}

interface Session {
  title: string;
  items: ReviewItem[];
  index: number;
  revealed: boolean;
  remembered: number;
  forgot: number;
}

export default function ReviewPage() {
  const [params] = useSearchParams();
  const { words, sentences, scenesByCategory, sceneOf, sceneName, customScenarios, actions, data } = useApp();
  const { playWord, speakingKey } = useSpeak();
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [selectedScene, setSelectedScene] = useState(params.get('scene') ?? '');

  /** lemma → 包含它的句子，用于给单词配一个真实语境 */
  const sentenceIndex = useMemo(() => {
    const map = new Map<string, Sentence[]>();
    for (const s of sentences) {
      const lemmas = new Set(
        tokenize(s.en, KNOWN_LEMMAS)
          .filter((t) => t.isWord)
          .map((t) => t.lemma),
      );
      for (const l of lemmas) {
        const list = map.get(l);
        if (list) list.push(s);
        else map.set(l, [s]);
      }
    }
    return map;
  }, [sentences]);

  const now = Date.now();
  const dueWords = words.filter(
    (w) => w.state !== 'mastered' && (w.nextReviewAt == null || w.nextReviewAt <= now),
  );
  const weakWords = words.filter(
    (w) => w.state === 'review' || (w.reviewCount > 0 && w.correctStreak === 0),
  );

  const buildItems = (list: WordEntry[]): ReviewItem[] =>
    list.map((word) => {
      const candidates = sentenceIndex.get(word.lemma) ?? [];
      const preferred =
        candidates.find((s) => word.sceneIds.includes(s.sceneId)) ?? candidates[0];
      return { word, sentence: preferred };
    });

  const startSession = (title: string, list: WordEntry[]) => {
    if (list.length === 0) return;
    setSession({
      title,
      items: buildItems(list),
      index: 0,
      revealed: false,
      remembered: 0,
      forgot: 0,
    });
  };

  const startSceneSession = () => {
    if (!selectedScene) return;
    const sceneSentences = sentences.filter((s) => s.sceneId === selectedScene);
    const lemmas = new Set<string>();
    for (const s of sceneSentences) {
      for (const t of tokenize(s.en, KNOWN_LEMMAS)) {
        if (t.isWord) lemmas.add(t.lemma);
      }
    }
    const list = words.filter((w) => lemmas.has(w.lemma));
    if (list.length === 0) {
      toast('这个场景里还没有你标记过的单词，先去标记几个词吧');
      return;
    }
    startSession(`场景复习 · ${sceneName(selectedScene)}`, list);
  };

  const grade = (result: 'remembered' | 'forgot') => {
    if (!session) return;
    const item = session.items[session.index];
    actions.recordReview(item.word.lemma, result);
    const nextIndex = session.index + 1;
    setSession({
      ...session,
      index: nextIndex,
      revealed: false,
      remembered: session.remembered + (result === 'remembered' ? 1 : 0),
      forgot: session.forgot + (result === 'forgot' ? 1 : 0),
    });
  };

  // ── 会话进行中 ─────────────────────────────────────────────────────────
  if (session) {
    if (session.index >= session.items.length) {
      return (
        <div className="page">
          <PageHeader eyebrow="Review" title="这一轮复习完成" backTo="/review" />
          <div className="review-done">
            <p className="review-done__emoji" aria-hidden="true">
              🌿
            </p>
            <h2>{session.title}</h2>
            <p>
              共 {session.items.length} 个词：记住 {session.remembered} 个，需要再看{' '}
              {session.forgot} 个。
            </p>
            <div className="btn-row">
              <button type="button" className="btn btn--primary" onClick={() => setSession(null)}>
                回到复习中心
              </button>
              <Link to="/vocabulary" className="btn btn--soft">
                打开词汇库
              </Link>
            </div>
          </div>
        </div>
      );
    }

    const item = session.items[session.index];
    const word = data.words[item.word.lemma] ?? item.word;
    const isSpeaking = speakingKey === `word:${word.lemma}`;

    return (
      <div className="page">
        <PageHeader
          eyebrow={`${session.index + 1} / ${session.items.length} · ${session.title}`}
          title="这个词是什么意思？"
          actions={
            <button type="button" className="btn btn--soft btn--sm" onClick={() => setSession(null)}>
              结束复习
            </button>
          }
        />
        <div className="progress-bar">
          <span style={{ width: `${(session.index / session.items.length) * 100}%` }} />
        </div>

        <div className="review-card">
          {item.sentence ? (
            <p className="review-card__sentence">
              {tokenize(item.sentence.en, KNOWN_LEMMAS).map((t, i) => {
                if (!t.isWord) return <span key={i}>{t.raw}</span>;
                const isTarget = t.lemma === item.word.lemma;
                if (!session.revealed && isTarget) {
                  return (
                    <span key={i} className="review-blank">
                      {' '}
                      ？{' '}
                    </span>
                  );
                }
                return (
                  <span key={i} className={isTarget ? 'review-target' : undefined}>
                    {t.raw}
                  </span>
                );
              })}
            </p>
          ) : (
            <p className="review-card__sentence muted">（这个词暂时没有可用的例句）</p>
          )}

          {item.sentence?.zh && session.revealed && (
            <p className="sentence__zh">{item.sentence.zh}</p>
          )}

          {!session.revealed ? (
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={() => setSession({ ...session, revealed: true })}
            >
              显示答案
            </button>
          ) : (
            <div className="review-answer">
              <div className="review-answer__word">
                <strong>{word.display}</strong>
                {word.ipa && <span>/{word.ipa}/</span>}
                <button
                  type="button"
                  className={`icon-btn ${isSpeaking ? 'is-speaking' : ''}`}
                  onClick={() => playWord(word.display, word.lemma)}
                  aria-label="朗读"
                >
                  🔊
                </button>
              </div>
              <p className="review-answer__zh">{word.customZh || word.baseZh || '（还没有释义，去词汇库补一个）'}</p>
              {word.state !== 'new' && (
                <p className="review-answer__meta">
                  复习 {word.reviewCount} 次 · 连续记住 {word.correctStreak} 次
                </p>
              )}
              <div className="review-actions">
                <button type="button" className="btn btn--soft" onClick={() => grade('forgot')}>
                  还没记住
                </button>
                <button type="button" className="btn btn--primary" onClick={() => grade('remembered')}>
                  记住了
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="hint-line">
          连续两次「记住了」会自动标记为已掌握；「还没记住」会留在待复习里，稍后会再出现。
        </p>
      </div>
    );
  }

  // ── 复习中心首页 ───────────────────────────────────────────────────────
  return (
    <div className="page">
      <PageHeader
        eyebrow="Review"
        title="复习中心"
        subtitle="用最朴素但有效的方式：看到句子里的空，回忆这个词，然后给自己打分。"
      />

      <div className="review-modes">
        <button
          type="button"
          className="review-mode"
          onClick={() => startSession('今日复习', dueWords)}
          disabled={dueWords.length === 0}
        >
          <span className="review-mode__icon" aria-hidden="true">
            ☀️
          </span>
          <strong>今日复习</strong>
          <small>{dueWords.length} 个词到期</small>
          <span className="review-mode__cta">{dueWords.length ? '开始 ›' : '暂无内容'}</span>
        </button>

        <div className="review-mode review-mode--scene">
          <span className="review-mode__icon" aria-hidden="true">
            🗂
          </span>
          <strong>场景复习</strong>
          <select
            className="input input--select"
            value={selectedScene}
            onChange={(e) => setSelectedScene(e.target.value)}
          >
            <option value="">选择一个场景</option>
            {Object.entries(scenesByCategory).map(([catId, scenes]) => (
              <optgroup key={catId} label={CATEGORY_MAP[catId]?.name ?? catId}>
                {scenes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameZh}
                  </option>
                ))}
              </optgroup>
            ))}
            {customScenarios.length > 0 && (
              <optgroup label="我创建的分类">
                {customScenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameZh}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <button
            type="button"
            className="btn btn--soft btn--sm"
            disabled={!selectedScene}
            onClick={startSceneSession}
          >
            开始
          </button>
        </div>

        <button
          type="button"
          className="review-mode"
          onClick={() => startSession('薄弱词汇', weakWords)}
          disabled={weakWords.length === 0}
        >
          <span className="review-mode__icon" aria-hidden="true">
            🌧
          </span>
          <strong>薄弱词汇</strong>
          <small>{weakWords.length} 个反复忘记的词</small>
          <span className="review-mode__cta">{weakWords.length ? '开始 ›' : '暂无内容'}</span>
        </button>
      </div>

      {words.length === 0 && (
        <EmptyState
          icon="🌱"
          title="词汇库还是空的"
          description="复习需要先有内容。去场景里点几个词，把它们标记进词汇库。"
          action={
            <Link to="/scenarios" className="btn btn--primary btn--sm">
              去场景学习
            </Link>
          }
        />
      )}

      {dueWords.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2>今天到期的词</h2>
          </div>
          <div className="chip-row chip-row--wrap">
            {dueWords.slice(0, 24).map((w) => (
              <span key={w.id} className={`chip chip--word chip--${w.state}`}>
                {w.display}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
