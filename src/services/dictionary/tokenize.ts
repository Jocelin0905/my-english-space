import type { Token } from '../../types';
import { lemmatize } from './lemmatize';

/**
 * 英文分词器。
 *
 * 关键点：
 * 1. 不能用 text.split(' ') —— 标点、缩写、连字符都会出问题。
 * 2. 词与词之间的空白与标点也要保留，否则句子渲染会变形（这里用 isWord=false 的 token 表示）。
 * 3. 缩写（don't / I'm / let's）作为整体一个 token，点击时展示整体含义更符合初学者直觉。
 */
const WORD_RE = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;

export function tokenize(text: string, known: Set<string>): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;

  for (const match of text.matchAll(WORD_RE)) {
    const start = match.index ?? 0;
    const raw = match[0];
    if (start > cursor) {
      tokens.push({
        raw: text.slice(cursor, start),
        lower: text.slice(cursor, start),
        lemma: text.slice(cursor, start),
        start: cursor,
        end: start,
        isWord: false,
      });
    }
    tokens.push({
      raw,
      lower: raw.toLowerCase(),
      lemma: lemmatize(raw, known),
      start,
      end: start + raw.length,
      isWord: true,
    });
    cursor = start + raw.length;
  }

  if (cursor < text.length) {
    tokens.push({
      raw: text.slice(cursor),
      lower: text.slice(cursor),
      lemma: text.slice(cursor),
      start: cursor,
      end: text.length,
      isWord: false,
    });
  }

  return tokens;
}

/** 取出一句话里所有不重复的原形，用于收录单词、建立索引 */
export function lemmasOf(text: string, known: Set<string>): string[] {
  const set = new Set<string>();
  for (const t of tokenize(text, known)) {
    if (t.isWord) set.add(t.lemma);
  }
  return [...set];
}

/** 取出一句话里所有不重复的原形及其首次出现的拼写 */
export function lemmaFormsOf(text: string, known: Set<string>): Map<string, string> {
  const map = new Map<string, string>();
  for (const t of tokenize(text, known)) {
    if (t.isWord && !map.has(t.lemma)) map.set(t.lemma, t.raw);
  }
  return map;
}
