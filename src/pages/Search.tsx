import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { SentenceCard } from '../components/sentence/SentenceCard';
import { EmptyState } from '../components/ui/EmptyState';
import { search } from '../services/search/search';
import { useWordSheet } from '../components/vocabulary/WordSheetProvider';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [query, setQuery] = useState(initial);
  const navigate = useNavigate();
  const { sentences, words, sceneName, sentenceById, scenarios } = useApp();
  const { openWord } = useWordSheet();

  const results = useMemo(
    () =>
      search(query, {
        sentences,
        sceneName,
        words: words.map((w) => ({ lemma: w.lemma, display: w.display, zh: w.customZh || w.baseZh })),
      }),
    [query, sentences, words, sceneName],
  );

  const sentenceHits = results.filter((r) => r.type === 'sentence');
  const wordHits = results.filter((r) => r.type === 'word');

  const sceneHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return scenarios.filter(
      (s) => s.name.toLowerCase().includes(q) || s.nameZh.includes(q) || s.description.includes(q),
    );
  }, [query, scenarios]);

  return (
    <div className="page">
      <PageHeader
        eyebrow="Search"
        title="全站搜索"
        subtitle="英文、中文、场景名、你自己添加的内容都能搜到。"
        backTo="/"
        backLabel="返回首页"
      />

      <form
        className="search-box search-box--page"
        onSubmit={(e) => {
          e.preventDefault();
          setParams({ q: query });
        }}
      >
        <span aria-hidden="true">🔍</span>
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入英文单词、中文或场景名"
          aria-label="搜索"
        />
        <button type="submit" className="btn btn--soft btn--sm">
          搜索
        </button>
      </form>

      {query.trim() === '' ? (
        <div className="soft-panel">
          试试搜索 <code>repeat</code>、<code>点餐</code>、<code>课堂</code>，或者你在别处听到的一句话。
        </div>
      ) : results.length === 0 && sceneHits.length === 0 ? (
        <EmptyState
          icon="🫧"
          title={`没有找到「${query}」`}
          description="换个关键词，或者直接把这个句子添加进来。"
          action={
            <Link
              to={`/sentences/add?en=${encodeURIComponent(query)}`}
              className="btn btn--primary btn--sm"
            >
              ＋ 添加为句子
            </Link>
          }
        />
      ) : (
        <>
          {sceneHits.length > 0 && (
            <section className="section">
              <div className="section__head">
                <h2>场景</h2>
              </div>
              <div className="scene-list">
                {sceneHits.map((s) => (
                  <Link
                    key={s.id}
                    to={`/scenarios/${s.categoryId}/${s.id}`}
                    className="scene-row"
                  >
                    <span className="scene-row__icon" aria-hidden="true">
                      {s.icon}
                    </span>
                    <div className="scene-row__body">
                      <strong>{s.name}</strong>
                      <small>{s.nameZh}</small>
                    </div>
                    <span className="scene-row__count">›</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {wordHits.length > 0 && (
            <section className="section">
              <div className="section__head">
                <h2>我的单词</h2>
                <span className="section__sub">{wordHits.length} 个</span>
              </div>
              <div className="chip-row chip-row--wrap">
                {wordHits.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className="chip chip--word"
                    onClick={() => openWord({ lemma: h.id, form: h.title })}
                  >
                    {h.title}
                    <span className="chip__sub">{h.subtitle}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {sentenceHits.length > 0 && (
            <section className="section">
              <div className="section__head">
                <h2>句子</h2>
                <span className="section__sub">{sentenceHits.length} 条</span>
              </div>
              <div className="stack">
                {sentenceHits.map((h) => {
                  const sentence = sentenceById.get(h.id);
                  if (!sentence) return null;
                  return (
                    <div key={h.id}>
                      <SentenceCard sentence={sentence} />
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      <p className="hint-line">
        找不到想要的内容？
        <button
          type="button"
          className="link-more"
          onClick={() => navigate(`/sentences/add?en=${encodeURIComponent(query)}`)}
        >
          把它添加进来 ›
        </button>
      </p>
    </div>
  );
}
