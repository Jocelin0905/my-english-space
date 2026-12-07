import type { RawSentence } from '../../types';

const S = (
  sceneId: string,
  en: string,
  zh: string,
  level: RawSentence['level'] = 'A1',
): RawSentence => ({ sceneId, en, zh, level });

/** Social Life —— 社交生活（8 个子场景，56 条） */
export const socialSentences: RawSentence[] = [
  // ── 初次见面 ──────────────────────────────────────────────────────────
  S('s-meeting', "Nice to meet you.", '很高兴认识你。'),
  S('s-meeting', "I've heard a lot about you.", '我常听人提起你。', 'A2'),
  S('s-meeting', "How do you two know each other?", '你们俩怎么认识的？', 'A2'),
  S('s-meeting', "I'm here with my friend.", '我是和朋友一起来的。'),
  S('s-meeting', "Sorry, what was your name again?", '抱歉，你叫什么名字？'),
  S('s-meeting', "Could I add you on WhatsApp?", '我可以加你 WhatsApp 吗？', 'A2'),
  S('s-meeting', "It was great meeting you.", '认识你真好。'),
  S('s-meeting', "Let's keep in touch.", '保持联系。', 'A2'),

  // ── 自我介绍 ──────────────────────────────────────────────────────────
  S('s-self-intro', "I'm from China, but I live in Canada now.", '我来自中国，现在住在加拿大。', 'A2'),
  S('s-self-intro', "I work as an online Chinese teacher.", '我是一名线上中文老师。', 'A2'),
  S('s-self-intro', "I moved here about a year ago.", '我大概一年前搬来这里。', 'A2'),
  S('s-self-intro', "I'm still learning English, so please be patient with me.", '我还在学英语，请多包涵。', 'A2'),
  S('s-self-intro', "In my free time, I like cooking and hiking.", '空闲时我喜欢做饭和徒步。', 'A2'),
  S('s-self-intro', "I'm the youngest in my family.", '我是家里最小的。', 'A2'),
  S('s-self-intro', "I used to work in an office.", '我以前在办公室上班。', 'A2'),
  S('s-self-intro', "That's the short version of my story.", '这就是我的大致情况。', 'A2'),

  // ── 交朋友 ────────────────────────────────────────────────────────────
  S('s-friends', "We should hang out sometime.", '我们改天一起玩吧。', 'A2'),
  S('s-friends', "Are you free this weekend?", '你这周末有空吗？'),
  S('s-friends', "Do you want to grab a coffee?", '要不要一起喝杯咖啡？', 'A2'),
  S('s-friends', "I'll text you the details.", '我把细节发消息给你。', 'A2'),
  S('s-friends', "That place is a bit far for me.", '那个地方对我来说有点远。', 'A2'),
  S('s-friends', "Let's meet at seven, if that works.", '如果方便的话，我们七点见。', 'A2'),
  S('s-friends', "I had a really good time today.", '我今天玩得很开心。'),
  S('s-friends', "Let me know when you're free.", '你有空的时候告诉我。', 'A2'),

  // ── 日常聊天 ──────────────────────────────────────────────────────────
  S('s-daily-chat', "Really? Tell me more.", '真的吗？多说点。', 'A2'),
  S('s-daily-chat', "That makes sense.", '有道理。', 'A2'),
  S('s-daily-chat', "Same here.", '我也一样。'),
  S('s-daily-chat', "I know what you mean.", '我懂你的意思。', 'A2'),
  S('s-daily-chat', "How come?", '怎么会呢？', 'A2'),
  S('s-daily-chat', "What happened next?", '后来呢？', 'A2'),
  S('s-daily-chat', "That's interesting. I didn't know that.", '真有意思，我之前不知道。', 'A2'),
  S('s-daily-chat', "Sorry, I have to go in a minute.", '抱歉，我一会儿得走了。', 'A2'),

  // ── 表达观点 ──────────────────────────────────────────────────────────
  S('s-opinions', "I think it's a good idea.", '我觉得这是个好主意。'),
  S('s-opinions', "I'm not sure about that.", '我不太确定。', 'A2'),
  S('s-opinions', "To be honest, I prefer the first one.", '老实说，我更喜欢第一个。', 'A2'),
  S('s-opinions', "I see your point, but I disagree.", '我明白你的观点，但我不同意。', 'A2'),
  S('s-opinions', "It depends on the situation.", '这要看情况。', 'A2'),
  S('s-opinions', "For me, time is the most important thing.", '对我来说，时间最重要。', 'A2'),
  S('s-opinions', "That's a fair point.", '这个说法有道理。', 'A2'),
  S('s-opinions', "I'd rather not say.", '我还是不说了。', 'A2'),

  // ── 分享经历 ──────────────────────────────────────────────────────────
  S('s-experiences', "Last year I went to Japan for the first time.", '去年我第一次去了日本。', 'A2'),
  S('s-experiences', "I was so nervous that I forgot my words.", '我紧张得把话全忘了。', 'A2'),
  S('s-experiences', "It took us three hours to get there.", '我们在路上花了三个小时。', 'A2'),
  S('s-experiences', "I've never tried anything like that before.", '我以前从没试过那样的事。', 'A2'),
  S('s-experiences', "At first it was hard, but then I got used to it.", '一开始很难，后来我就习惯了。', 'A2'),
  S('s-experiences', "That was the best trip of my life.", '那是我人生中最棒的一次旅行。', 'A2'),
  S('s-experiences', "We ended up staying one more night.", '我们最后又多住了一晚。', 'A2'),
  S('s-experiences', "Long story short, everything worked out.", '长话短说，最后一切都顺利。', 'A2'),

  // ── 提问与回应 ────────────────────────────────────────────────────────
  S('s-questions', "Can I ask you something?", '我可以问你一件事吗？'),
  S('s-questions', "What do you mean by that?", '你这话是什么意思？', 'A2'),
  S('s-questions', "How long have you been living here?", '你在这里住多久了？', 'A2'),
  S('s-questions', "Would you mind if I asked why?", '你介意我问一下为什么吗？', 'A2'),
  S('s-questions', "Is it okay to ask about your job?", '可以问一下你的工作吗？', 'A2'),
  S('s-questions', "Sorry, that's a bit personal.", '抱歉，这个有点私人。', 'A2'),
  S('s-questions', "Could you explain that a bit more?", '你能再多解释一下吗？', 'A2'),
  S('s-questions', "Do you mind if I join you?", '你介意我加入吗？', 'A2'),

  // ── 告别 ──────────────────────────────────────────────────────────────
  S('s-goodbye', "It was nice talking to you.", '和你聊天很开心。'),
  S('s-goodbye', "I should get going.", '我该走了。', 'A2'),
  S('s-goodbye', "Let's do this again soon.", '我们尽快再约。', 'A2'),
  S('s-goodbye', "Take care!", '保重！'),
  S('s-goodbye', "Have a good night.", '晚安。'),
  S('s-goodbye', "Say hi to your family for me.", '替我向你家人问好。', 'A2'),
  S('s-goodbye', "Text me when you get home.", '到家给我发消息。', 'A2'),
  S('s-goodbye', "See you next week.", '下周见。'),
];
