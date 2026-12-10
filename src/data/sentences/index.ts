import type { RawSentence, Sentence } from '../../types';
import { systemSentenceId } from '../../utils/id';
import { teacherSentences } from './teacher';
import { dailySentences } from './daily';
import { socialSentences } from './social';
import { travelSentences } from './travel';

const RAW: RawSentence[] = [
  ...teacherSentences,
  ...dailySentences,
  ...socialSentences,
  ...travelSentences,
];

/**
 * 内置句子的 id 由英文原文哈希得出，而不是「第几条」。
 * 这样以后新增 / 调整内容顺序时，用户已标记的单词、收藏、复习记录不会错位。
 */
export const SYSTEM_SENTENCES: Sentence[] = RAW.map((raw) => ({
  id: systemSentenceId(raw.en),
  en: raw.en,
  zh: raw.zh,
  sceneId: raw.sceneId,
  source: 'system' as const,
  level: raw.level,
  tags: [],
  note: raw.note,
  role: raw.role,
  createdAt: 0,
  updatedAt: 0,
}));

export const SYSTEM_SENTENCE_MAP: Record<string, Sentence> = Object.fromEntries(
  SYSTEM_SENTENCES.map((s) => [s.id, s]),
);

export function countByScene(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of SYSTEM_SENTENCES) {
    counts[s.sceneId] = (counts[s.sceneId] ?? 0) + 1;
  }
  return counts;
}

export const SENTENCE_COUNT_BY_SCENE = countByScene();
