/**
 * 词形还原（lemmatization）。
 *
 * 为什么必须做：全局单词高亮如果不能识别词形变化，用户标记了 repeat，
 * 在别处看到 repeated / repeating 就不会高亮，功能价值直接打折。
 * 这里用「不规则表 + 规则后缀剥离 + 词典命中校验」的混合策略：
 * 只有当候选原形真的存在于词典里，才认为还原成功，否则保留原形，
 * 避免出现 repeat → repea 这类错误匹配。
 */

const IRREGULAR: Record<string, string> = {
  am: 'be',
  is: 'be',
  are: 'be',
  was: 'be',
  were: 'be',
  been: 'be',
  being: 'be',
  has: 'have',
  had: 'have',
  having: 'have',
  does: 'do',
  did: 'do',
  done: 'do',
  doing: 'do',
  says: 'say',
  said: 'say',
  goes: 'go',
  went: 'go',
  gone: 'go',
  makes: 'make',
  made: 'make',
  takes: 'take',
  took: 'take',
  taken: 'take',
  comes: 'come',
  came: 'come',
  gets: 'get',
  got: 'get',
  gotten: 'get',
  gives: 'give',
  gave: 'give',
  given: 'give',
  sees: 'see',
  saw: 'see',
  seen: 'see',
  knows: 'know',
  knew: 'know',
  known: 'know',
  thinks: 'think',
  thought: 'think',
  tells: 'tell',
  told: 'tell',
  speaks: 'speak',
  spoke: 'speak',
  spoken: 'speak',
  writes: 'write',
  wrote: 'write',
  written: 'write',
  hears: 'hear',
  heard: 'hear',
  feels: 'feel',
  felt: 'feel',
  leaves: 'leave',
  left: 'leave',
  loses: 'lose',
  lost: 'lose',
  finds: 'find',
  found: 'find',
  pays: 'pay',
  paid: 'pay',
  meets: 'meet',
  met: 'meet',
  buys: 'buy',
  bought: 'buy',
  sells: 'sell',
  sold: 'sell',
  sends: 'send',
  sent: 'send',
  brings: 'bring',
  brought: 'bring',
  keeps: 'keep',
  kept: 'keep',
  runs: 'run',
  ran: 'run',
  sits: 'sit',
  sat: 'sit',
  stands: 'stand',
  stood: 'stand',
  eats: 'eat',
  ate: 'eat',
  eaten: 'eat',
  drinks: 'drink',
  drank: 'drink',
  sleeps: 'sleep',
  slept: 'sleep',
  forgets: 'forget',
  forgot: 'forget',
  forgotten: 'forget',
  begins: 'begin',
  began: 'begin',
  begun: 'begin',
  breaks: 'break',
  broke: 'break',
  broken: 'break',
  wins: 'win',
  won: 'win',
  wears: 'wear',
  wore: 'wear',
  worn: 'wear',
  falls: 'fall',
  fell: 'fall',
  fallen: 'fall',
  chooses: 'choose',
  chose: 'choose',
  chosen: 'choose',
  draws: 'draw',
  drew: 'draw',
  drawn: 'draw',
  catches: 'catch',
  caught: 'catch',
  freezes: 'freeze',
  froze: 'freeze',
  frozen: 'freeze',
  understands: 'understand',
  understood: 'understand',
  stolen: 'steal',
  means: 'mean',
  meant: 'mean',
  teaches: 'teach',
  taught: 'teach',
  grows: 'grow',
  grew: 'grow',
  grown: 'grow',
  holds: 'hold',
  held: 'hold',
  children: 'child',
  people: 'person',
  men: 'man',
  women: 'woman',
};

function dedouble(s: string): string {
  if (s.length > 2 && s[s.length - 1] === s[s.length - 2]) return s.slice(0, -1);
  return '';
}

function candidates(lower: string): string[] {
  const out: string[] = [];
  const push = (s: string) => {
    if (s && s.length >= 2 && s !== lower && !out.includes(s)) out.push(s);
  };

  // 所有格 / 缩写：today's、don't 之类先按整体处理，这里只处理 's
  if (lower.endsWith("'s")) push(lower.slice(0, -2));

  if (lower.endsWith('ies')) push(`${lower.slice(0, -3)}y`);
  if (lower.endsWith('ied')) push(`${lower.slice(0, -3)}y`);
  // easier → easy / easiest → easy
  if (lower.endsWith('ier')) push(`${lower.slice(0, -3)}y`);
  if (lower.endsWith('iest')) push(`${lower.slice(0, -4)}y`);
  if (lower.endsWith('es')) {
    push(lower.slice(0, -1));
    push(lower.slice(0, -2));
  }
  if (lower.endsWith('s') && !lower.endsWith('ss')) push(lower.slice(0, -1));

  if (lower.endsWith('ing')) {
    const stem = lower.slice(0, -3);
    push(stem);
    push(`${stem}e`);
    push(dedouble(stem));
    if (stem.endsWith('y')) push(`${stem.slice(0, -1)}ie`);
  }
  if (lower.endsWith('ed')) {
    const stem = lower.slice(0, -2);
    push(stem);
    push(`${stem}e`);
    push(dedouble(stem));
    push(lower.slice(0, -1));
  }
  if (lower.endsWith('er')) {
    const stem = lower.slice(0, -2);
    push(stem);
    push(`${stem}e`);
    push(dedouble(stem));
  }
  if (lower.endsWith('est')) {
    const stem = lower.slice(0, -3);
    push(stem);
    push(`${stem}e`);
  }
  if (lower.endsWith('ly')) {
    push(lower.slice(0, -2));
    push(`${lower.slice(0, -2)}l`);
  }
  return out;
}

/** 把任意词形还原为词典中的原形；无法还原时返回小写原形。 */
export function lemmatize(raw: string, known: Set<string>): string {
  const lower = raw.toLowerCase().replace(/’/g, "'").trim();
  if (!lower) return lower;
  if (IRREGULAR[lower]) return IRREGULAR[lower];
  if (known.has(lower)) return lower;
  for (const cand of candidates(lower)) {
    if (known.has(cand)) return cand;
  }
  // 词典未收录：仅做最小化处理，保证同一词形在不同句子中被视为同一个词
  return lower;
}
