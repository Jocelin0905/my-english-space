import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import type { WordState } from '../../types';
import { useApp } from '../../store/AppStore';
import { describeWord, lookupDict } from '../../services/dictionary/lookup';
import { tokenize } from '../../services/dictionary/tokenize';
import { KNOWN_LEMMAS } from '../../data/dictionary';
import { useSpeak } from '../../hooks/useSpeak';
import { useToast } from '../ui/Toast';
import { Sheet } from '../ui/Sheet';

export interface OpenWordInput {
  lemma: string;
  form: string;
  sceneId?: string;
  context?: string;
}

interface WordSheetApi {
  openWord: (input: OpenWordInput) => void;
}

const WordSheetContext = createContext<WordSheetApi>({ openWord: () => {} });

const STATE_LABEL: Record<WordState, string> = {
  new: '未标记',
  marked: '已标记',
  review: '待复习',
  mastered: '已掌握',
};

export function WordSheetProvider({ children }: { children: ReactNode }) {
  const { wordByLemma, actions, data, sceneName, sentences } = useApp();
  const { playWord, speakingKey } = useSpeak();
  const { toast } = useToast();
  const [current, setCurrent] = useState<OpenWordInput | null>(null);
  const [draftZh, setDraftZh] = useState('');

  const entry = current ? wordByLemma.get(current.lemma) : undefined;
  const info = current ? describeWord(current.lemma, entry) : null;
  const dict = current ? lookupDict(current.lemma) : undefined;

  useEffect(() => {
    if (!current) return;
    setDraftZh(entry?.customZh ?? '');
  }, [current, entry?.customZh]);

  const openWord = useCallback((input: OpenWordInput) => {
    setCurrent(input);
  }, []);

  const close = useCallback(() => setCurrent(null), []);
  const api = useMemo(() => ({ openWord }), [openWord]);

  /** 这个词在哪些句子里出现过（按 lemma 匹配，重复词形只算一次） */
  const occurrences = useMemo(() => {
    if (!current) return [];
    return sentences.filter((s) =>
      tokenize(s.en, KNOWN_LEMMAS).some((t) => t.isWord && t.lemma === current.lemma),
    );
  }, [current, sentences]);

  const isSpeaking = current ? speakingKey === `word:${current.lemma}` : false;

  const handleAdd = () => {
    if (!current) return;
    actions.markWord(current.lemma, current.form, current.sceneId);
    if (data.settings.autoSpeakWord) playWord(current.form, current.lemma);
    toast(`已把 ${current.form} 加入个人词汇库`);
  };

  const handleRemove = () => {
    if (!current) return;
    actions.unmarkWord(current.lemma);
    toast(`已取消标记 ${current.form}`);
  };

  const sceneNames = entry
    ? ([...new Set(entry.sceneIds.map((id) => sceneName(id)))].filter(
        (n) => n && n !== '未分类',
      ) as string[])
    : undefined;

  return (
    <WordSheetContext.Provider value={api}>
      {children}
      <Sheet open={!!current} onClose={close} size="auto">
        {current && info && (
          <div className="word-sheet">
            <div className="word-sheet__head">
              <div>
                <h2 className="word-sheet__word">{current.form}</h2>
                <div className="word-sheet__meta">
                  {info.ipa && <span className="word-sheet__ipa">/{info.ipa}/</span>}
                  {info.pos && <span className="chip chip--ghost">{info.pos}</span>}
                  {entry && (
                    <span className={`chip chip--state chip--${entry.state}`}>
                      {STATE_LABEL[entry.state]}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className={`btn btn--icon btn--soft ${isSpeaking ? 'is-speaking' : ''}`}
                onClick={() => playWord(current.form, current.lemma)}
                aria-label="朗读单词"
              >
                🔊
              </button>
            </div>

            <div className="word-sheet__meaning">
              {info.zh ? (
                <p>{info.zh}</p>
              ) : (
                <p className="muted">词典暂未收录这个词，补充一个中文释义后就能进入词汇库。</p>
              )}
              {dict?.zh && entry?.customZh && (
                <p className="word-sheet__dict">词典释义：{dict.zh}</p>
              )}
              {current.lemma !== current.form.toLowerCase() && (
                <p className="word-sheet__lemma">原形：{current.lemma}</p>
              )}
            </div>

            {current.context && (
              <div className="word-sheet__context">
                <span className="word-sheet__label">当前句子</span>
                <p>{current.context}</p>
              </div>
            )}

            {occurrences.length > 0 && (
              <div className="word-sheet__occurrences">
                <span className="word-sheet__label">
                  出现在 {occurrences.length} 个句子里
                </span>
                <ul>
                  {occurrences.slice(0, 3).map((s) => (
                    <li key={s.id}>
                      <Link to={`/sentences/${s.id}`} onClick={close}>
                        <span className="occ-en">{s.en}</span>
                        <span className="occ-zh">{s.zh}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {occurrences.length > 3 && (
                  <Link
                    className="link-more"
                    to={`/search?q=${encodeURIComponent(current.lemma)}`}
                    onClick={close}
                  >
                    查看全部 {occurrences.length} 条 ›
                  </Link>
                )}
              </div>
            )}

            {entry ? (
              <>
                <div className="word-sheet__row">
                  <span className="word-sheet__label">学习状态</span>
                  <div className="chip-row">
                    {(['marked', 'review', 'mastered'] as WordState[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`chip chip--select ${entry.state === s ? 'is-active' : ''}`}
                        onClick={() => actions.setWordState(current.lemma, s)}
                      >
                        {STATE_LABEL[s]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="word-sheet__row">
                  <span className="word-sheet__label">我的释义</span>
                  <div className="inline-form">
                    <input
                      className="input"
                      value={draftZh}
                      placeholder="例如：重复；再说一遍"
                      onChange={(e) => setDraftZh(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn--soft btn--sm"
                      onClick={() => {
                        actions.setWordMeaning(current.lemma, draftZh);
                        toast('释义已保存');
                      }}
                    >
                      保存
                    </button>
                  </div>
                </div>

                {sceneNames && sceneNames.length > 0 && (
                  <div className="word-sheet__row">
                    <span className="word-sheet__label">出现场景</span>
                    <div className="chip-row">
                      {sceneNames.map((n) => (
                        <span key={n} className="chip chip--ghost">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="word-sheet__actions">
                  <button
                    type="button"
                    className={`btn ${entry.favorite ? 'btn--primary' : 'btn--soft'}`}
                    onClick={() => actions.toggleWordFavorite(current.lemma)}
                  >
                    {entry.favorite ? '★ 已收藏' : '☆ 收藏单词'}
                  </button>
                  <Link className="btn btn--soft" to={`/search?q=${encodeURIComponent(current.lemma)}`} onClick={close}>
                    查看包含它的句子
                  </Link>
                  <button type="button" className="btn btn--ghost btn--danger-text" onClick={handleRemove}>
                    取消标记
                  </button>
                </div>
              </>
            ) : (
              <div className="word-sheet__actions">
                <button type="button" className="btn btn--primary" onClick={handleAdd}>
                  加入个人词汇库
                </button>
                <Link
                  className="btn btn--soft"
                  to={`/search?q=${encodeURIComponent(current.lemma)}`}
                  onClick={close}
                >
                  查看包含它的句子
                </Link>
              </div>
            )}

            <p className="word-sheet__hint">
              标记后，所有场景中出现的这个词（含 repeats / repeated / repeating 等词形）都会自动高亮。
            </p>
          </div>
        )}
      </Sheet>
    </WordSheetContext.Provider>
  );
}

export function useWordSheet(): WordSheetApi {
  return useContext(WordSheetContext);
}
