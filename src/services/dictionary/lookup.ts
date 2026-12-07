import { DICTIONARY, KNOWN_LEMMAS } from '../../data/dictionary';
import type { DictEntry, WordEntry } from '../../types';

export { KNOWN_LEMMAS };

export function lookupDict(lemma: string): DictEntry | undefined {
  return DICTIONARY[lemma.toLowerCase()];
}

/** 单词详情页要展示的信息，优先使用用户自定义释义 */
export function describeWord(
  lemma: string,
  personal?: WordEntry,
): { ipa?: string; pos?: string; zh: string; known: boolean } {
  const dict = lookupDict(lemma);
  const zh = personal?.customZh?.trim() || dict?.zh || '';
  return {
    ipa: personal?.ipa || dict?.ipa,
    pos: personal?.pos || dict?.pos,
    zh,
    known: !!dict || !!personal?.customZh,
  };
}

/** 词典未收录时给用户的说明文案 */
export const UNKNOWN_WORD_HINT = '词典暂未收录这个词，你可以自己补充一个中文释义，之后它就会进入你的个人词汇库。';
