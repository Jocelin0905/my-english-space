import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { CATEGORY_MAP } from '../data/scenarios';
import { tokenize } from '../services/dictionary/tokenize';
import { KNOWN_LEMMAS } from '../services/dictionary/lookup';

const DAY = 24 * 60 * 60 * 1000;

export default function ProgressPage() {
  const { words, sentences, data, scenarios, sceneName, sentenceCountByScene } = useApp();

  const stats = useMemo(() => {
    const studied = new Set<string>();
    for (const [id, state] of Object.entries(data.sentenceStates)) {
      if (state !== 'new') studied.add(id);
    }
    for (const s of data.userSentences) studied.add(s.id);

    return {
      studiedSentences: studied.size,
      markedWords: words.length,
      masteredWords: words.filter((w) => w.state === 'mastered').length,
      favoriteSentences: data.favoriteSentences.length,
      reviews: data.reviewLog.length,
      totalSentences: sentences.length,
    };
  }, [words, sentences, data]);

  /** 最近 7 天的复习次数 */
  const week = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const buckets: { label: string; count: number; date: number }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const start = today.getTime() - i * DAY;
      const count = data.reviewLog.filter((r) => r.at >= start && r.at < start + DAY).length;
      buckets.push({
        label: `${new Date(start).getMonth() + 1}/${new Date(start).getDate()}`,
        count,
        date: start,
      });
    }
    return buckets;
  }, [data.reviewLog]);

  const maxCount = Math.max(1, ...week.map((w) => w.count));

  /** 各场景的接触进度：该场景里有多少句子已经包含你标记过的词 */
  const sceneProgress = useMemo(() => {
    const marked = new Set(words.map((w) => w.lemma));
    return scenarios
      .map((scene) => {
        const list = sentences.filter((s) => s.sceneId === scene.id);
        if (list.length === 0) return null;
        const touched = list.filter((s) =>
          tokenize(s.en, KNOWN_LEMMAS).some((t) => t.isWord && marked.has(t.lemma)),
        ).length;
        return {
          id: scene.id,
          name: scene.nameZh || scene.name,
          category: CATEGORY_MAP[scene.categoryId]?.name ?? '',
          total: list.length,
          touched,
        };
      })
      .filter((x): x is NonNullable<typeof x> => !!x)
      .sort((a, b) => b.touched / b.total - a.touched / a.total)
      .slice(0, 8);
  }, [scenarios, sentences, words]);

  const recent = data.history.slice(0, 12);

  const typeLabel: Record<string, string> = {
    scene: '进入场景',
    sentence: '添加句子',
    word: '标记单词',
    review: '复习单词',
    favorite: '收藏句子',
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Progress"
        title="学习进度"
        subtitle="所有数字都来自你的真实操作，没有任何虚构进度条。"
      />

      <div className="stat-strip stat-strip--wide">
        <div className="stat">
          <strong>{stats.studiedSentences}</strong>
          <span>学习过的句子</span>
        </div>
        <div className="stat">
          <strong>{stats.markedWords}</strong>
          <span>标记的单词</span>
        </div>
        <div className="stat">
          <strong>{stats.masteredWords}</strong>
          <span>已掌握单词</span>
        </div>
        <div className="stat">
          <strong>{stats.favoriteSentences}</strong>
          <span>收藏句子</span>
        </div>
        <div className="stat">
          <strong>{stats.reviews}</strong>
          <span>累计复习次数</span>
        </div>
      </div>

      <section className="section">
        <div className="section__head">
          <h2>最近 7 天</h2>
          <span className="section__sub">每日复习次数</span>
        </div>
        <div className="week-chart">
          {week.map((d) => (
            <div key={d.date} className="week-chart__col">
              <div className="week-chart__bar-wrap">
                <div
                  className="week-chart__bar"
                  style={{ height: `${Math.max(4, (d.count / maxCount) * 100)}%` }}
                  title={`${d.count} 次`}
                />
              </div>
              <span className="week-chart__count">{d.count || ''}</span>
              <span className="week-chart__label">{d.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>各场景情况</h2>
          <span className="section__sub">已包含你标记单词的句子比例</span>
        </div>
        {sceneProgress.length === 0 ? (
          <div className="soft-panel">还没有任何学习记录。先去场景里点几个词试试。</div>
        ) : (
          <div className="progress-list">
            {sceneProgress.map((s) => {
              const pct = Math.round((s.touched / s.total) * 100);
              return (
                <div key={s.id} className="progress-row">
                  <div className="progress-row__head">
                    <span>{s.name}</span>
                    <small>
                      {s.category} · {s.touched}/{s.total} 句
                    </small>
                  </div>
                  <div className="progress-row__bar">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section__head">
          <h2>最近学习记录</h2>
        </div>
        {recent.length === 0 ? (
          <div className="soft-panel">还没有记录。</div>
        ) : (
          <ul className="timeline">
            {recent.map((h) => (
              <li key={h.id} className="timeline__item">
                <span className="timeline__dot" />
                <div>
                  <strong>{typeLabel[h.type] ?? h.type}</strong>
                  <p>{h.label}</p>
                </div>
                <time>
                  {new Date(h.at).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}{' '}
                  {new Date(h.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="hint-line">
        当前共 {sentences.length} 条句子，分布在 {Object.keys(sentenceCountByScene).length} 个场景。{' '}
        <Link to="/settings">导出备份 ›</Link>
      </p>
    </div>
  );
}
