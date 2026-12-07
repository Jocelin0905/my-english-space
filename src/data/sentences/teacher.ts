import type { RawSentence } from '../../types';

/**
 * 英语句子统一使用双引号包裹，因为真实口语内容里含大量缩写（I'm / don't / let's）。
 * 中文翻译使用单引号。
 */
const S = (
  sceneId: string,
  en: string,
  zh: string,
  level: RawSentence['level'] = 'A1',
  note?: string,
): RawSentence => ({ sceneId, en, zh, level, note });

/**
 * Online Chinese Teacher —— 线上中文教师场景（12 个子场景）。
 * 内容面向真实的 Preply / 一对一线上中文课堂，
 * 覆盖课前、开场、教学、提问、突发状况、下课与课后跟进。
 */
export const teacherSentences: RawSentence[] = [
  // ── 课前准备 ──────────────────────────────────────────────────────────
  S('t-before-class', "Hi, is this a good time for you?", '你好，现在这个时间你方便吗？'),
  S('t-before-class', "I'm just checking my microphone. Can you hear me?", '我在测试麦克风，你能听到我吗？'),
  S('t-before-class', "We'll start in two minutes.", '我们两分钟后开始。'),
  S('t-before-class', "Let me share my screen first.", '我先共享一下屏幕。', 'A2'),
  S('t-before-class', "Are you ready to start?", '你准备好开始了吗？'),
  S('t-before-class', "Please have a pen and paper ready.", '请准备好笔和纸。'),
  S('t-before-class', "Today we'll focus on pronunciation.", '今天我们会重点练发音。', 'A2'),
  S('t-before-class', "Let me open the lesson material.", '我打开一下课件。', 'A2'),
  S('t-before-class', "Just give me one second.", '稍等我一下。'),
  S('t-before-class', "I can see you now, so we're good to go.", '我现在能看到你了，可以开始了。', 'A2'),

  // ── 打招呼 ────────────────────────────────────────────────────────────
  S('t-greeting', "Hi, nice to see you again!", '你好，很高兴又见到你！'),
  S('t-greeting', "Hello! How are you today?", '你好！你今天怎么样？'),
  S('t-greeting', "Good morning! Did you sleep well?", '早上好！睡得好吗？'),
  S('t-greeting', "Welcome back!", '欢迎回来！'),
  S('t-greeting', "I'm happy you could make it today.", '很高兴你今天能来上课。', 'A2'),
  S('t-greeting', "How's your day going so far?", '你今天过得怎么样？', 'A2'),
  S('t-greeting', "It's good to finally meet you.", '终于见到你了，真好。', 'A2'),
  S('t-greeting', "Thanks for joining the lesson.", '谢谢你来上课。'),
  S('t-greeting', "You look happy today.", '你今天看起来很开心。'),
  S('t-greeting', "Long time no see! How have you been?", '好久不见！你最近怎么样？', 'A2'),

  // ── 自我介绍 ──────────────────────────────────────────────────────────
  S('t-introduction', "My name is Lin, and I'm from Chengdu.", '我叫林，来自成都。'),
  S('t-introduction', "I've been teaching Chinese for three years.", '我教中文三年了。', 'A2'),
  S('t-introduction', "I usually teach adults who are just starting out.", '我通常教刚入门的成年人。', 'A2'),
  S('t-introduction', "I speak a little English, so don't worry.", '我会说一点英语，别担心。'),
  S('t-introduction', "My lessons are relaxed and conversation based.", '我的课比较轻松，以对话为主。', 'A2'),
  S('t-introduction', "Tell me a little about yourself.", '跟我说说你自己吧。'),
  S('t-introduction', "Why do you want to learn Chinese?", '你为什么想学中文？'),
  S('t-introduction', "Have you studied Chinese before?", '你以前学过中文吗？'),
  S('t-introduction', "What's your goal for this month?", '你这个月的目标是什么？', 'A2'),
  S('t-introduction', "We'll go at your pace.", '我们会按你的节奏来。', 'A2'),

  // ── 课前闲聊 ──────────────────────────────────────────────────────────
  S('t-small-talk', "The weather is really nice today.", '今天天气真好。'),
  S('t-small-talk', "Is it cold where you are?", '你那边冷吗？'),
  S('t-small-talk', "What did you do last weekend?", '你上周末做了什么？'),
  S('t-small-talk', "Do you have any plans for the holiday?", '假期有什么安排吗？', 'A2'),
  S('t-small-talk', "I saw a great movie last night.", '我昨晚看了一部很好的电影。', 'A2'),
  S('t-small-talk', "How's your family doing?", '你家人怎么样？'),
  S('t-small-talk', "That sounds like fun!", '听起来很有意思！', 'A2'),
  S('t-small-talk', "I've never been there, but I'd love to go.", '我没去过那儿，不过很想去。', 'A2'),
  S('t-small-talk', "Are you a coffee person or a tea person?", '你喜欢咖啡还是茶？', 'A2'),
  S('t-small-talk', "Sorry, I got a bit distracted. Where were we?", '抱歉我走神了，我们刚说到哪？', 'A2'),

  // ── 开始上课 ──────────────────────────────────────────────────────────
  S('t-starting', "Let's get started.", '我们开始吧。'),
  S('t-starting', "Today we're going to talk about food.", '今天我们来讲食物。'),
  S('t-starting', "By the end of this lesson, you'll be able to order in a restaurant.", '这节课结束时，你就能在餐厅点餐了。', 'A2'),
  S('t-starting', "First, let's review what we learned last time.", '首先复习一下上次学的内容。', 'A2'),
  S('t-starting', "I'll explain first, and then you try.", '我先讲，然后你来试。'),
  S('t-starting', "Don't worry about making mistakes.", '别怕出错。'),
  S('t-starting', "We have fifty minutes today.", '我们今天有五十分钟。'),
  S('t-starting', "Here's our plan for today.", '这是我们今天的安排。', 'A2'),
  S('t-starting', "Can you see the slide on your screen?", '你能看到屏幕上的这张幻灯片吗？'),
  S('t-starting', "Let's begin with a quick warm up.", '我们先做个热身。', 'A2'),

  // ── 课堂教学 ──────────────────────────────────────────────────────────
  S('t-teaching', "This word has two tones, so listen carefully.", '这个词有两个声调，仔细听。', 'A2'),
  S('t-teaching', "The first tone is high and flat.", '第一声又高又平。', 'A2'),
  S('t-teaching', "Repeat after me, please.", '请跟我读。'),
  S('t-teaching', "Say it a little slower.", '说慢一点。'),
  S('t-teaching', "In Chinese, we don't change the verb for the past tense.", '中文里动词不随过去时变化。', 'A2'),
  S('t-teaching', "This character comes from a picture of a tree.", '这个字来自一幅树的图画。', 'A2'),
  S('t-teaching', "It's easier to remember if you say it out loud.", '大声说出来会更容易记住。', 'A2'),
  S('t-teaching', "Let me write it on the board.", '我写在白板上。'),
  S('t-teaching', "Can you read this sentence for me?", '你能帮我读一下这句话吗？'),
  S('t-teaching', "Good, that's the correct pronunciation.", '很好，这个发音是对的。'),

  // ── 课堂提问 ──────────────────────────────────────────────────────────
  S('t-asking', "Do you understand?", '你明白吗？'),
  S('t-asking', "Does that make sense?", '这样说得通吗？', 'A2'),
  S('t-asking', "Can you say that in your own words?", '你能用自己的话说一遍吗？', 'A2'),
  S('t-asking', "What does this word mean?", '这个词是什么意思？'),
  S('t-asking', "Can you give me an example?", '你能举个例子吗？'),
  S('t-asking', "How do you say this in Chinese?", '这个用中文怎么说？'),
  S('t-asking', "Which one sounds more natural to you?", '你觉得哪个听起来更自然？', 'A2'),
  S('t-asking', "Do you have any questions so far?", '到目前为止有什么问题吗？'),
  S('t-asking', "Why do you think that is?", '你觉得为什么会这样？', 'A2'),
  S('t-asking', "Can you try again from the beginning?", '你能从头再试一次吗？'),

  // ── 鼓励学生 ──────────────────────────────────────────────────────────
  S('t-encouragement', "Good job!", '做得好！'),
  S('t-encouragement', "That's much better.", '好多了。'),
  S('t-encouragement', "You're getting better every week.", '你每周都在进步。', 'A2'),
  S('t-encouragement', "Don't worry, everyone struggles with tones at first.", '别担心，大家一开始都对声调很头疼。', 'A2'),
  S('t-encouragement', "Take your time.", '慢慢来。'),
  S('t-encouragement', "It's okay to make mistakes.", '犯错没关系。'),
  S('t-encouragement', "I can tell you practiced.", '我看得出你练过了。', 'A2'),
  S('t-encouragement', "That was really close. Try once more.", '已经很接近了，再试一次。', 'A2'),
  S('t-encouragement', "You're doing better than you think.", '你比自己想的做得好。', 'A2'),
  S('t-encouragement', "I'm proud of your progress.", '我为你的进步感到高兴。', 'A2'),

  // ── 课堂沟通（听不懂 / 说不出 / 特殊情况）──────────────────────────────
  S('t-communication', "Sorry, I didn't catch that. Could you say it again?", '抱歉我没听清，你能再说一遍吗？', 'A2'),
  S('t-communication', "Could you speak a little more slowly?", '你能说慢一点吗？'),
  S('t-communication', "I'm not sure I understand. Do you mean this one?", '我不太确定你的意思，你是说这个吗？', 'A2'),
  S('t-communication', "Let me rephrase that.", '我换个说法。', 'A2'),
  S('t-communication', "How do you say this word in English?", '这个词用英语怎么说？'),
  S('t-communication', "I don't know the English word for this.", '我不知道这个的英文怎么说。', 'A2'),
  S('t-communication', "One moment, let me think.", '等一下，我想想。'),
  S('t-communication', "I'm not sure, but I can check and tell you next time.", '我不太确定，我查一下，下次告诉你。', 'A2'),
  S('t-communication', "Sorry, the connection is bad. Can you hear me now?", '抱歉信号不好，你现在能听到我吗？'),
  S('t-communication', "I missed the first part. Could you repeat the question?", '我漏掉了前半句，你能重复一下问题吗？', 'A2'),
  S('t-communication', "No problem, we can talk about it next lesson.", '没问题，我们下节课再聊这个。', 'A2'),
  S('t-communication', "I'm sorry you were sick. Do you feel better now?", '很抱歉你生病了，现在好些了吗？', 'A2'),

  // ── 技术问题 ──────────────────────────────────────────────────────────
  S('t-technical', "Can you turn your camera on?", '你能打开摄像头吗？'),
  S('t-technical', "Your microphone seems to be muted.", '你的麦克风好像静音了。', 'A2'),
  S('t-technical', "I can't hear you. Let's try again in a minute.", '我听不到你，我们一分钟后再试。'),
  S('t-technical', "It looks like you froze for a second.", '你好像卡了一下。', 'A2'),
  S('t-technical', "Sorry, my internet dropped. I'm back now.", '抱歉我网络断了，我回来了。', 'A2'),
  S('t-technical', "Let's switch to audio only.", '我们改成只用语音吧。', 'A2'),
  S('t-technical', "Could you move a little closer to the microphone?", '你能靠近麦克风一点吗？', 'A2'),
  S('t-technical', "The screen share isn't working. Can you see the file?", '屏幕共享不行，你能看到文件吗？', 'A2'),
  S('t-technical', "Let's continue in the chat while your video loads.", '视频加载的时候我们先在聊天框继续。', 'A2'),
  S('t-technical', "If we get disconnected, I'll send you a message.", '如果我们掉线了，我会给你发消息。', 'A2'),

  // ── 结束课程 ──────────────────────────────────────────────────────────
  S('t-ending', "Let's stop here for today.", '今天我们就到这里。'),
  S('t-ending', "We're almost out of time.", '我们快没时间了。', 'A2'),
  S('t-ending', "To sum up, today we practiced tones and greetings.", '总结一下，今天我们练了声调和问候。', 'A2'),
  S('t-ending', "For homework, please record yourself reading this dialogue.", '作业是录一段你读这个对话的音频。', 'A2'),
  S('t-ending', "Try to use these phrases this week.", '这周试着用这些短语。', 'A2'),
  S('t-ending', "Do you have five more minutes?", '你还能再待五分钟吗？'),
  S('t-ending', "Same time next week?", '下周同一时间？'),
  S('t-ending', "I'll send you the notes after class.", '课后我把笔记发给你。', 'A2'),
  S('t-ending', "Thanks for your hard work today.", '谢谢你今天的努力。'),
  S('t-ending', "Have a great week!", '祝你这一周愉快！'),

  // ── 课后交流 ──────────────────────────────────────────────────────────
  S('t-after-class', "Here are the notes from today's lesson.", '这是今天这节课的笔记。'),
  S('t-after-class', "I really enjoyed our lesson today.", '我今天上得很开心。', 'A2'),
  S('t-after-class', "Your pronunciation is improving. Keep practicing the third tone.", '你的发音在进步，继续练第三声。', 'A2'),
  S('t-after-class', "Feel free to message me if anything is unclear.", '有不清楚的地方随时给我发消息。', 'A2'),
  S('t-after-class', "I've booked your next lesson for Friday.", '我已经帮你约了周五的课。', 'A2'),
  S('t-after-class', "Sorry, I need to reschedule our lesson.", '抱歉，我需要调整我们的上课时间。', 'A2'),
  S('t-after-class', "Would Saturday morning work for you?", '周六上午你方便吗？', 'A2'),
  S('t-after-class', "Thanks for your feedback, it really helps.", '谢谢你的反馈，对我很有帮助。', 'A2'),
  S('t-after-class', "Great job on the homework!", '作业做得很好！'),
  S('t-after-class', "See you next class.", '下节课见。'),
];
