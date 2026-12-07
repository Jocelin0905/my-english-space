/**
 * 内容体检脚本：`npx tsx scripts/audit-vocab.ts`
 *
 * 检查两件事：
 * 1. 句子数据里有多少词没有被内置词典收录（这些词在 UI 上会显示「待补充释义」）；
 * 2. 场景是否有句子数为 0 的情况。
 *
 * 这不是构建的一部分，只是内容维护工具。
 */
import { SYSTEM_SENTENCES } from '../src/data/sentences/index';
import { DICTIONARY, KNOWN_LEMMAS } from '../src/data/dictionary';
import { tokenize } from '../src/services/dictionary/tokenize';
import { SCENARIOS } from '../src/data/scenarios';

const missing = new Map<string, number>();
const perScene = new Map<string, number>();

for (const s of SYSTEM_SENTENCES) {
  perScene.set(s.sceneId, (perScene.get(s.sceneId) ?? 0) + 1);
  for (const t of tokenize(s.en, KNOWN_LEMMAS)) {
    if (!t.isWord) continue;
    if (!DICTIONARY[t.lemma]) missing.set(t.lemma, (missing.get(t.lemma) ?? 0) + 1);
  }
}

const sorted = [...missing.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

console.log(`句子总数: ${SYSTEM_SENTENCES.length}`);
console.log(`词典词条: ${Object.keys(DICTIONARY).length}`);
console.log(`未收录词形: ${sorted.length}（去重后）`);
console.log(sorted.map(([w, c]) => `${w}(${c})`).join(' '));

const emptyScenes = SCENARIOS.filter((s) => !perScene.get(s.id));
console.log(`\n场景数: ${SCENARIOS.length}，无句子的场景: ${emptyScenes.length}`);
if (emptyScenes.length) console.log(emptyScenes.map((s) => s.id).join(', '));

const teacher = SYSTEM_SENTENCES.filter((s) => s.sceneId.startsWith('t-')).length;
console.log(`教师模块句子: ${teacher}`);
