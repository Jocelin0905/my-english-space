import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { useWordSheet } from '../components/vocabulary/WordSheetProvider';
import { useSpeak } from '../hooks/useSpeak';
import type { WordState } from '../types';

const STATE_TABS: { key: WordState | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'marked', label: '已标记' },
  { key: 'review', label: '待复习' },
  { key: 'mastered', label: '已掌握' },
];

export default function VocabularyPage() {
  const { words, scenarios, sceneName, data, actions } = useApp();
  const { openWord } = useWordSheet();
  const { playWord, speakingKey } = useSpeak();
  const [tab, setTab] = useState<WordState | 'all'>('all');
  const [sceneFilter, setSceneFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return words.filter((w) => {
      if (tab !== 'all' && w.state !== tab) return false;
      if (sceneFilter !== 'all' && !w.sceneIds.includes(sceneFilter)) return false;
      if (favoriteOnly && !w.favorite) return false;
      if (!q) return true;
      return (
        w.lemma.includes(q) ||
        w.display.toLowerCase().includes(q) ||
        (w.customZh ?? '').includes(q) ||
        (w.baseZh ?? '').includes(q)
      );
    });
  }, [words, tab, sceneFilter, favoriteOnly, query]);

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: words.length, marked: 0, review: 0, mastered: 0 };
    for (const w of words) base[w.state] = (base[w.state] ?? 0) + 1;
    return base;
  }, [words]);

  return (
    <div className="page">
      <PageHeader
        eyebrow="My Vocabulary"
        title="个人词汇库"
        subtitle="所有你标记过的词都在这里。词形变化会被合并到同一个原形下，所以 repeat 和 repeated 算一个词。"
      />

      <div className="stat-strip">
        <div className="stat">
          <strong>{counts.all}</strong>
          <span>收录单词</span>
        </div>
        <div className="stat">
          <strong>{counts.review}</strong>
          <span>待复习</span>
        </div>
        <div className="stat">
          <strong>{counts.mastered}</strong>
          <span>已掌握</span>
        </div>
        <div className="stat">
          <strong>{words.filter((w) => w.favorite).length}</strong>
          <span>收藏</span>
        </div>
      </div>

      <div className="toolbar toolbar--wrap">
        <div className="segmented">
          {STATE_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={tab === t.key ? 'is-active' : ''}
              onClick={() => setTab(t.key)}
            >
              {t.label} {counts[t.key] ?? 0}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar toolbar--wrap">
        <input
          className="input input--search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索单词或中文释义"
        />
        <select className="input input--select" value={sceneFilter} onChange={(e) => setSceneFilter(e.target.value)}>
          <option value="all">全部场景</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameZh}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={`chip chip--select ${favoriteOnly ? 'is-active' : ''}`}
          onClick={() => setFavoriteOnly((v) => !v)}
        >
          ★ 只看收藏
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="📖"
          title={words.length === 0 ? '词汇库还是空的' : '没有符合条件的单词'}
          description={
            words.length === 0
              ? '在任意场景里点一个英文单词，选择「加入个人词汇库」，它就会出现在这里，并在全站高亮。'
              : '换一个筛选条件试试。'
          }
        />
      ) : (
        <div className="word-list">
          {filtered.map((w) => {
            const isSpeaking = speakingKey === `word:${w.lemma}`;
            return (
              <div key={w.id} className={`word-row word-row--${w.state}`}>
                <button
                  type="button"
                  className="word-row__main"
                  onClick={() =>
                    openWord({
                      lemma: w.lemma,
                      form: w.display,
                      sceneId: w.sceneIds[0],
                    })
                  }
                >
                  <div className="word-row__head">
                    <strong>{w.display}</strong>
                    {w.ipa && <span className="word-row__ipa">/{w.ipa}/</span>}
                    {w.pos && <span className="tag tag--ghost">{w.pos}</span>}
                  </div>
                  <p className="word-row__zh">
                    {w.customZh || w.baseZh || <span className="muted">还没有中文释义，点击补充</span>}
                  </p>
                  {w.sceneIds.length > 0 && (
                    <p className="word-row__scenes">
                      {[...new Set(w.sceneIds.map((id) => sceneName(id)))].join(' · ')}
                    </p>
                  )}
                </button>
                <div className="word-row__side">
                  <span className={`state-dot state-dot--${w.state}`} title={w.state} />
                  <button
                    type="button"
                    className={`icon-btn ${isSpeaking ? 'is-speaking' : ''}`}
                    aria-label="朗读单词"
                    onClick={() => playWord(w.display, w.lemma)}
                  >
                    🔊
                  </button>
                  <button
                    type="button"
                    className={`icon-btn ${w.favorite ? 'is-favorite' : ''}`}
                    aria-label="收藏单词"
                    onClick={() => actions.toggleWordFavorite(w.lemma)}
                  >
                    {w.favorite ? '★' : '☆'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="hint-line">
        数据保存在本机浏览器，共 {data.words ? Object.keys(data.words).length : 0} 条。可在
        <Link to="/settings"> 设置 </Link>里导出备份。
      </p>
    </div>
  );
}
