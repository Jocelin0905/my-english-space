import type { RawSentence } from '../../types';

const S = (
  sceneId: string,
  en: string,
  zh: string,
  level: RawSentence['level'] = 'A1',
): RawSentence => ({ sceneId, en, zh, level });

/** Travel & Work —— 旅行与工作（8 个子场景，56 条） */
export const travelSentences: RawSentence[] = [
  // ── 机场 ──────────────────────────────────────────────────────────────
  S('w-airport', "Where's the check-in counter for this flight?", '这个航班在哪里办登机手续？', 'A2'),
  S('w-airport', "I'd like a window seat, please.", '我想要靠窗的座位。', 'A2'),
  S('w-airport', "How many bags are you checking in?", '你要托运几件行李？', 'A2'),
  S('w-airport', "Is this bag too heavy?", '这个箱子超重了吗？', 'A2'),
  S('w-airport', "Which gate does it leave from?", '在哪个登机口？', 'A2'),
  S('w-airport', "I'm here for a connecting flight.", '我是来转机的。', 'A2'),
  S('w-airport', "My flight has been delayed.", '我的航班延误了。', 'A2'),
  S('w-airport', "Could you tell me where security is?", '能告诉我安检在哪吗？'),

  // ── 入境交流 ──────────────────────────────────────────────────────────
  S('w-immigration', "I'm here on vacation for two weeks.", '我来度假两周。', 'A2'),
  S('w-immigration', "I'll be staying at a hotel downtown.", '我住在市中心的一家酒店。', 'A2'),
  S('w-immigration', "I'm visiting a friend.", '我来拜访朋友。'),
  S('w-immigration', "Here's my return ticket.", '这是我的回程机票。', 'A2'),
  S('w-immigration', "I have nothing to declare.", '我没有需要申报的物品。', 'A2'),
  S('w-immigration', "This is my first time in this country.", '这是我第一次来这个国家。', 'A2'),
  S('w-immigration', "Sorry, could you repeat the question?", '抱歉，你能重复一下问题吗？'),
  S('w-immigration', "I don't speak much English.", '我英语说得不多。'),

  // ── 住宿与交通预订 ────────────────────────────────────────────────────
  S('w-booking', "I'd like to book a room for two nights.", '我想订两晚的房间。', 'A2'),
  S('w-booking', "Is breakfast included in the price?", '价格含早餐吗？', 'A2'),
  S('w-booking', "Could I change my reservation to Friday?", '我可以把预订改到周五吗？', 'A2'),
  S('w-booking', "I need to cancel my booking.", '我需要取消预订。', 'A2'),
  S('w-booking', "Do you have anything available for tonight?", '今晚还有空房吗？', 'A2'),
  S('w-booking', "Can I get a confirmation number?", '可以给我一个确认号吗？', 'A2'),
  S('w-booking', "Is there a cancellation fee?", '有取消费用吗？', 'A2'),
  S('w-booking', "I'd like to check in early.", '我想提前入住。', 'A2'),

  // ── 远程办公 ──────────────────────────────────────────────────────────
  S('w-remote-work', "Can we move the meeting to Thursday?", '我们能把会议挪到周四吗？', 'A2'),
  S('w-remote-work', "I'm in a different time zone this week.", '我这周在另一个时区。', 'A2'),
  S('w-remote-work', "You're on mute.", '你静音了。', 'A2'),
  S('w-remote-work', "Let me share my screen.", '我共享一下屏幕。', 'A2'),
  S('w-remote-work', "Sorry, I got cut off. What did I miss?", '抱歉我掉线了，错过了什么？', 'A2'),
  S('w-remote-work', "I'll follow up by email.", '我会用邮件跟进。', 'A2'),
  S('w-remote-work', "Can everyone see the document?", '大家能看见这个文档吗？', 'A2'),
  S('w-remote-work', "Let's take this offline.", '这个我们会后单独聊。', 'A2'),

  // ── 工作面试 ──────────────────────────────────────────────────────────
  S('w-interview', "Thanks for taking the time to meet me.", '谢谢你抽时间见我。', 'A2'),
  S('w-interview', "I've been working in education for three years.", '我在教育行业工作三年了。', 'A2'),
  S('w-interview', "I'm good at explaining difficult things simply.", '我擅长把复杂的东西讲得简单。', 'A2'),
  S('w-interview', "My strength is patience.", '我的优势是耐心。', 'A2'),
  S('w-interview', "I'm still improving my spoken English.", '我的英语口语还在提高。', 'A2'),
  S('w-interview', "Could you tell me more about the role?", '能多介绍一下这个岗位吗？', 'A2'),
  S('w-interview', "What does a typical day look like?", '一天的工作通常是什么样的？', 'A2'),
  S('w-interview', "When can I expect to hear back?", '什么时候能知道结果？', 'A2'),

  // ── 工作沟通 ──────────────────────────────────────────────────────────
  S('w-work-communication', "Just a quick update on the project.", '简单同步一下项目进展。', 'A2'),
  S('w-work-communication', "I'll send it over by the end of the day.", '我今天之内发给你。', 'A2'),
  S('w-work-communication', "Could you confirm that you received it?", '你能确认收到了吗？', 'A2'),
  S('w-work-communication', "Let me know if you need anything from me.", '如果需要我做什么，请告诉我。', 'A2'),
  S('w-work-communication', "I have a quick question about the schedule.", '我有个关于日程的小问题。', 'A2'),
  S('w-work-communication', "Thanks for the reminder.", '谢谢提醒。'),
  S('w-work-communication', "I'll be out of office tomorrow.", '我明天不在办公室。', 'A2'),
  S('w-work-communication', "Could we push the deadline to next Monday?", '能把截止日期推到下周一吗？', 'A2'),

  // ── 解决工作问题 ──────────────────────────────────────────────────────
  S('w-work-problems', "We're running into a problem with the payment system.", '我们的支付系统出了问题。', 'A2'),
  S('w-work-problems', "I think the issue is on our side.", '我觉得问题在我们这边。', 'A2'),
  S('w-work-problems', "Here's what I suggest.", '我的建议是这样。', 'A2'),
  S('w-work-problems', "Let's try a different approach.", '我们换个方法试试。', 'A2'),
  S('w-work-problems', "I'll take care of it.", '这件事我来处理。', 'A2'),
  S('w-work-problems', "I need more time to finish this.", '我需要更多时间来完成。', 'A2'),
  S('w-work-problems', "Can you walk me through what happened?", '你能跟我讲讲发生了什么吗？', 'A2'),
  S('w-work-problems', "It should be fixed by tomorrow.", '明天应该就能修好。', 'A2'),

  // ── 旅行求助 ──────────────────────────────────────────────────────────
  S('w-travel-help', "Excuse me, I think I'm lost.", '打扰一下，我好像迷路了。', 'A2'),
  S('w-travel-help', "My wallet was stolen.", '我的钱包被偷了。', 'A2'),
  S('w-travel-help', "I lost my passport. What should I do?", '我的护照丢了，我该怎么办？', 'A2'),
  S('w-travel-help', "Where's the nearest police station?", '最近的警察局在哪？'),
  S('w-travel-help', "Could you call a taxi for me?", '能帮我叫辆出租车吗？', 'A2'),
  S('w-travel-help', "I need to change my flight.", '我需要改签航班。', 'A2'),
  S('w-travel-help', "Is there a hospital nearby?", '附近有医院吗？'),
  S('w-travel-help', "Please help me, it's an emergency.", '请帮帮我，这是紧急情况。', 'A2'),
];
