import { SYSTEM_SENTENCES } from '../src/data/sentences/index';

const teacher = SYSTEM_SENTENCES.filter((s) => s.sceneId.startsWith('t-'));
const perScene = new Map<string, number>();
for (const s of teacher) perScene.set(s.sceneId, (perScene.get(s.sceneId) ?? 0) + 1);

console.log('教师模块:', teacher.length);
console.log(Object.fromEntries([...perScene.entries()].sort()));

// 英文原句查重（全库）
const seen = new Map<string, string[]>();
for (const s of SYSTEM_SENTENCES) {
  const key = s.en.toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
  seen.set(key, [...(seen.get(key) ?? []), s.sceneId]);
}
const dup = [...seen.entries()].filter(([, v]) => v.length > 1);
console.log('重复句子:', dup.length);
if (dup.length) console.log(dup.map(([k, v]) => `${k} :: ${v.join('/')}`).join('\n'));

// 中文翻译查重（仅教师模块）
const zhSeen = new Map<string, number>();
for (const s of teacher) zhSeen.set(s.zh, (zhSeen.get(s.zh) ?? 0) + 1);
const zhDup = [...zhSeen.entries()].filter(([, c]) => c > 1);
console.log('重复中文翻译:', zhDup.length);
if (zhDup.length) console.log(zhDup.map(([k, c]) => `${k} x${c}`).join('\n'));
