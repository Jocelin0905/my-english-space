import type { RawSentence } from '../../types';

const S = (
  sceneId: string,
  en: string,
  zh: string,
  level: RawSentence['level'] = 'A1',
): RawSentence => ({ sceneId, en, zh, level });

/** Daily Life —— 日常生活（8 个子场景，56 条） */
export const dailySentences: RawSentence[] = [
  // ── 餐厅点餐 ──────────────────────────────────────────────────────────
  S('d-restaurant', "A table for two, please.", '两位，谢谢。'),
  S('d-restaurant', "Could we sit by the window?", '我们可以坐窗边吗？', 'A2'),
  S('d-restaurant', "Can I see the menu, please?", '可以给我看一下菜单吗？'),
  S('d-restaurant', "What do you recommend?", '你推荐什么？'),
  S('d-restaurant', "I'll have the chicken, please.", '我要鸡肉，谢谢。'),
  S('d-restaurant', "Is this dish spicy?", '这道菜辣吗？'),
  S('d-restaurant', "Could we get the bill, please?", '可以买单吗？'),
  S('d-restaurant', "Can I pay by card?", '可以刷卡吗？'),
  S('d-restaurant', "We'd like separate bills.", '我们要分开结账。', 'A2'),
  S('d-restaurant', "Could I get this to go?", '这个可以打包吗？', 'A2'),

  // ── 咖啡店 ────────────────────────────────────────────────────────────
  S('d-coffee', "A medium latte, please.", '中杯拿铁，谢谢。'),
  S('d-coffee', "Could I get that with oat milk?", '可以换成燕麦奶吗？', 'A2'),
  S('d-coffee', "Is it for here or to go?", '在这里喝还是带走？'),
  S('d-coffee', "For here, please.", '在这里喝，谢谢。'),
  S('d-coffee', "Less sugar, please.", '少糖，谢谢。'),
  S('d-coffee', "Can I get an extra shot?", '可以加一份浓缩吗？', 'A2'),
  S('d-coffee', "Do you have decaf?", '有无咖啡因的吗？', 'A2'),
  S('d-coffee', "What's your most popular drink?", '你们最受欢迎的饮品是什么？', 'A2'),

  // ── 购物 ──────────────────────────────────────────────────────────────
  S('d-shopping', "How much is this?", '这个多少钱？'),
  S('d-shopping', "Do you have this in a smaller size?", '这个有小一号的吗？'),
  S('d-shopping', "Can I try it on?", '我可以试穿吗？'),
  S('d-shopping', "It's a little too big for me.", '对我来说有点大。'),
  S('d-shopping', "Do you have it in another color?", '有别的颜色吗？'),
  S('d-shopping', "Can I return it if it doesn't fit?", '不合适可以退吗？', 'A2'),
  S('d-shopping', "I'm just looking, thanks.", '我只是看看，谢谢。'),
  S('d-shopping', "Could I get a receipt?", '可以给我一张小票吗？', 'A2'),

  // ── 超市 ──────────────────────────────────────────────────────────────
  S('d-supermarket', "Where can I find the milk?", '牛奶在哪里？'),
  S('d-supermarket', "Excuse me, where is the checkout?", '打扰一下，收银台在哪里？'),
  S('d-supermarket', "Do you need a bag?", '需要袋子吗？'),
  S('d-supermarket', "I'll pay in cash.", '我付现金。'),
  S('d-supermarket', "Can I use my membership card here?", '这里可以用会员卡吗？', 'A2'),
  S('d-supermarket', "Is this on sale?", '这个在打折吗？', 'A2'),
  S('d-supermarket', "Could you weigh this for me?", '能帮我称一下这个吗？', 'A2'),
  S('d-supermarket', "This one is out of stock.", '这个没货了。', 'A2'),

  // ── 酒店和租房 ────────────────────────────────────────────────────────
  S('d-accommodation', "I have a reservation under Chen.", '我用陈的名字订了房。', 'A2'),
  S('d-accommodation', "What time is checkout?", '几点退房？'),
  S('d-accommodation', "Could I have a late checkout?", '可以晚点退房吗？', 'A2'),
  S('d-accommodation', "The air conditioner isn't working.", '空调坏了。', 'A2'),
  S('d-accommodation', "Could you send someone to fix it?", '能派人来修一下吗？', 'A2'),
  S('d-accommodation', "Is breakfast included?", '含早餐吗？'),
  S('d-accommodation', "How much is the deposit?", '押金多少？', 'A2'),
  S('d-accommodation', "Could I see the apartment first?", '我可以先看下房子吗？', 'A2'),

  // ── 交通出行 ──────────────────────────────────────────────────────────
  S('d-transport', "How do I get to the station?", '去车站怎么走？'),
  S('d-transport', "Is this the right bus for downtown?", '这辆公交是去市中心的吗？', 'A2'),
  S('d-transport', "How much is a ticket?", '票价多少钱？'),
  S('d-transport', "Which line goes to the airport?", '哪条线去机场？'),
  S('d-transport', "Could you take me to this address?", '能带我去这个地址吗？', 'A2'),
  S('d-transport', "Please drop me off at the corner.", '请在路口让我下车。', 'A2'),
  S('d-transport', "Do I need to change trains?", '我需要换乘吗？', 'A2'),
  S('d-transport', "How long does it take?", '要多久？'),

  // ── 医疗沟通 ──────────────────────────────────────────────────────────
  S('d-healthcare', "I'd like to make an appointment.", '我想预约。', 'A2'),
  S('d-healthcare', "I have a sore throat and a headache.", '我喉咙痛，还头疼。', 'A2'),
  S('d-healthcare', "It hurts here.", '这里疼。'),
  S('d-healthcare', "I've had a fever since yesterday.", '我从昨天开始发烧。', 'A2'),
  S('d-healthcare', "I'm allergic to penicillin.", '我对青霉素过敏。', 'A2'),
  S('d-healthcare', "Do I need a prescription?", '需要处方吗？', 'A2'),
  S('d-healthcare', "Where's the nearest pharmacy?", '最近的药店在哪？'),
  S('d-healthcare', "How often should I take this?", '这个多久吃一次？', 'A2'),

  // ── 日常问题与求助 ────────────────────────────────────────────────────
  S('d-daily-problems', "I think I lost my keys.", '我好像把钥匙丢了。', 'A2'),
  S('d-daily-problems', "Could you help me for a second?", '能帮我一下吗？'),
  S('d-daily-problems', "The sink is leaking.", '水槽漏水了。', 'A2'),
  S('d-daily-problems', "There's no hot water in my room.", '我房间没有热水。', 'A2'),
  S('d-daily-problems', "I need to report a problem.", '我要报修。', 'A2'),
  S('d-daily-problems', "Can I use your phone? Mine is dead.", '能借你的手机吗？我的没电了。', 'A2'),
  S('d-daily-problems', "Sorry to bother you, but I'm locked out.", '不好意思打扰你，我被锁在门外了。', 'A2'),
  S('d-daily-problems', "Where can I get a new key made?", '哪里可以配钥匙？', 'A2'),
];
