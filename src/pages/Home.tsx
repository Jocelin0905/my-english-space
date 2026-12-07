import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { CATEGORIES } from '../data/scenarios';
import { useWordSheet } from '../components/vocabulary/WordSheetProvider';
import { SentenceCard } from '../components/sentence/SentenceCard';

const isToday = (ts?: number) => {
  if (!ts) return false;
  const d = new Date(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

export default function HomePage() {
  const { data, words, sentences, sentenceCountByScene, sceneOf, sentencesOfScene, scenesByCategory, ready } = useApp();
  const { openWord } = useWordSheet();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const now = Date.now();

  const dueWords = useMemo(
    () =>
      words.filter(
        (w) => w.state !== 'mastered' && (w.nextReviewAt == null || w.nextReviewAt <= now),
      ),
    [words, now],
  );

  const todayStats = useMemo(() => {
    const newWords = words.filter((w) => isToday(w.createdAt)).length;
    const reviews = data.reviewLog.filter((r) => isToday(r.at)).length;
    const newSentences = data.userSentences.filter((s) => isToday(s.createdAt)).length;
    return { newWords, reviews, newSentences };
  }, [words, data.reviewLog, data.userSentences]);

  const recentScenes = useMemo(() => {
    const seen = new Set<string>();
    const list: { id: string; name: string; nameZh: string; icon: string; count: number }[] = [];
    for (const h of data.history) {
      if (h.type !== 'scene' || seen.has(h.refId)) continue;
      const scene = sceneOf(h.refId);
      if (!scene) continue;
      seen.add(h.refId);
      list.push({
        id: scene.id,
        name: scene.name,
        nameZh: scene.nameZh,
        icon: scene.icon,
        count: sentencesOfScene(scene.id).length,
      });
      if (list.length >= 4) break;
    }
    return list;
  }, [data.history, sceneOf, sentencesOfScene]);

  const teacher = CATEGORIES[0];

  const teacherSentenceTotal = useMemo(() => {
    let total = 0;
    for (const [sceneId, count] of Object.entries(sentenceCountByScene)) {
      if (sceneId.startsWith('t-')) total += count;
    }
    return total;
  }, [sentenceCountByScene]);

  const recentSentences = data.userSentences.slice(0, 2);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  if (!ready) {
    return <div className="page page--loading">正在读取你的学习数据…</div>;
  }

  return (
    <div className="page page--home">
      <section className="hero">
        <p className="hero__eyebrow">Hi, 今天想说什么英语？</p>
        <h1 className="hero__title">
          在真实场景里，
          <br />
          找到马上能用的那句英语。
        </h1>
        <form className="search-box" onSubmit={onSearch} role="search">
          <span aria-hidden="true">🔍</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索单词、句子、中文翻译或场景"
            aria-label="全站搜索"
          />
          <button type="submit" className="btn btn--soft btn--sm">
            搜索
          </button>
        </form>

        <div className="hero__stats">
          <Link to="/review" className="mini-stat">
            <strong>{dueWords.length}</strong>
            <span>今日待复习</span>
          </Link>
          <Link to="/vocabulary" className="mini-stat">
            <strong>{words.length}</strong>
            <span>个人单词</span>
          </Link>
          <Link to="/sentences" className="mini-stat">
            <strong>{data.userSentences.length}</strong>
            <span>我添加的句子</span>
          </Link>
        </div>

        <p className="hero__today">
          今天：新标记 {todayStats.newWords} 个单词 · 复习 {todayStats.reviews} 次 · 新增{' '}
          {todayStats.newSentences} 条句子
        </p>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>从最需要的场景开始</h2>
          <Link to="/scenarios" className="link-more">
            全部场景 ›
          </Link>
        </div>

        <Link to={teacher.route} className="feature-card">
          <div className="feature-card__icon" aria-hidden="true">
            {teacher.icon}
          </div>
          <div className="feature-card__body">
            <span className="feature-card__eyebrow">
              优先建设 · {scenesByCategory.teacher?.length ?? 12} 个子场景
            </span>
            <h3>{teacher.name}</h3>
            <p>{teacher.description}</p>
            <div className="feature-card__meta">
              <span>{teacherSentenceTotal} 条句子</span>
              <span>Preply 真实课堂</span>
            </div>
          </div>
          <span className="feature-card__cta">进入 ›</span>
        </Link>

        <div className="category-grid">
          {CATEGORIES.slice(1).map((cat) => {
            const count = Object.entries(sentenceCountByScene)
              .filter(([id]) => sceneOf(id)?.categoryId === cat.id)
              .reduce((sum, [, n]) => sum + n, 0);
            return (
              <Link key={cat.id} to={cat.route} className="category-card">
                <span className="category-card__icon" aria-hidden="true">
                  {cat.icon}
                </span>
                <div>
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                </div>
                <span className="category-card__count">{count} 句</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>今天要复习的单词</h2>
          <Link to="/review" className="link-more">
            去复习 ›
          </Link>
        </div>
        {dueWords.length === 0 ? (
          <div className="soft-panel">
            <p>
              现在没有待复习的单词。在句子里点任何一个词，把它标记进词汇库，这里就会出现今天要复习的内容。
            </p>
          </div>
        ) : (
          <div className="word-chip-grid">
            {dueWords.slice(0, 8).map((w) => (
              <button
                key={w.id}
                type="button"
                className={`word-chip word-chip--${w.state}`}
                onClick={() => openWord({ lemma: w.lemma, form: w.display })}
              >
                <strong>{w.display}</strong>
                <small>{w.customZh || w.baseZh || '待补充释义'}</small>
              </button>
            ))}
          </div>
        )}
      </section>

      {recentScenes.length > 0 && (
        <section className="section">
          <div className="section__head">
            <h2>最近学习的场景</h2>
          </div>
          <div className="recent-scenes">
            {recentScenes.map((s) => {
              const scene = sceneOf(s.id);
              return (
                <Link
                  key={s.id}
                  to={scene ? `/scenarios/${scene.categoryId}/${scene.id}` : '/scenarios'}
                  className="recent-scene"
                >
                  <span aria-hidden="true">{s.icon}</span>
                  <div>
                    <strong>{s.name}</strong>
                    <small>{s.nameZh} · {s.count} 句</small>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section__head">
          <h2>最近添加的句子</h2>
          <Link to="/sentences" className="link-more">
            我的句子 ›
          </Link>
        </div>
        {recentSentences.length === 0 ? (
          <div className="soft-panel">
            <p>还没有自己添加的句子。生活中听到、看到的好句子，都可以收进来。</p>
            <Link to="/sentences/add" className="btn btn--primary btn--sm">
              ＋ 添加第一句
            </Link>
          </div>
        ) : (
          <div className="stack">
            {recentSentences.map((s) => (
              <SentenceCard key={s.id} sentence={s} />
            ))}
          </div>
        )}
      </section>

      <section className="section section--cta">
        <div className="cta-panel">
          <div>
            <h3>听到一句不会的英语？</h3>
            <p>把它加进来：自动拆词、可以点词查义、能播放发音，还能进入全站高亮。</p>
          </div>
          <Link to="/sentences/add" className="btn btn--primary">
            ＋ 添加句子
          </Link>
        </div>
      </section>

      <footer className="page-foot">
        共 {sentences.length} 条句子 · {Object.keys(sentenceCountByScene).length} 个场景在用
      </footer>
    </div>
  );
}
