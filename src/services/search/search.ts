import type { SearchHit, Sentence } from '../../types';

/**
 * 全站搜索：英文句子、中文翻译、场景名、个人词汇。
 * 数据量在千级以内，用线性扫描 + 加权评分足够快，
 * 不需要引入 lunr / fuse 这类索引库（也就没有额外依赖和体积）。
 */
interface SearchContext {
  sentences: Sentence[];
  sceneName: (sceneId: string) => string;
  words: { lemma: string; display: string; zh?: string }[];
}

export function search(query: string, ctx: SearchContext): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const s of ctx.sentences) {
    const en = s.en.toLowerCase();
    const zh = s.zh.toLowerCase();
    let score = 0;
    if (en === q) score = 120;
    else if (en.startsWith(q)) score = 100;
    else if (new RegExp(`\\b${escapeRegExp(q)}\\b`).test(en)) score = 80;
    else if (en.includes(q)) score = 50;
    if (zh.includes(q)) score = Math.max(score, 60);
    if (s.tags.some((t) => t.toLowerCase().includes(q))) score = Math.max(score, 45);
    if (!score) continue;

    hits.push({
      type: 'sentence',
      id: s.id,
      title: s.en,
      subtitle: s.zh,
      sceneId: s.sceneId,
      source: s.source,
      score: score + (s.source === 'user' ? 5 : 0),
    });
  }

  for (const w of ctx.words) {
    const lemma = w.lemma.toLowerCase();
    const display = w.display.toLowerCase();
    let score = 0;
    if (lemma === q) score = 120;
    else if (lemma.startsWith(q)) score = 90;
    else if (display.includes(q)) score = 60;
    if (w.zh && w.zh.toLowerCase().includes(q)) score = Math.max(score, 70);
    if (!score) continue;
    hits.push({
      type: 'word',
      id: w.lemma,
      title: w.display,
      subtitle: w.zh ?? '（还没有中文释义）',
      score: score + 10,
    });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 60);
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
