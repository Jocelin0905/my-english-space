import type { Category, Scenario } from '../types';

/**
 * 四大场景分类。首页按 priority 排序，线上中文教师始终排在最前，
 * 因为这是当前用户最高频、最真实的使用场景。
 */
export const CATEGORIES: Category[] = [
  {
    id: 'teacher',
    name: '线上中文教师',
    nameEn: 'Online Chinese Teacher',
    description: '从课前问候到课后跟进，覆盖 Preply 真实课堂的完整流程',
    icon: '🎓',
    route: '/scenarios/teacher',
    priority: 0,
  },
  {
    id: 'daily-life',
    name: '日常生活',
    nameEn: 'Daily Life',
    description: '吃饭、购物、租房、看病、出行，出门就能用上的表达',
    icon: '🏠',
    route: '/scenarios/daily-life',
    priority: 1,
  },
  {
    id: 'social-life',
    name: '社交生活',
    nameEn: 'Social Life',
    description: '认识新朋友、闲聊、表达观点，不再只会说 Nice to meet you',
    icon: '☕',
    route: '/scenarios/social-life',
    priority: 2,
  },
  {
    id: 'travel-work',
    name: '旅行与工作',
    nameEn: 'Travel & Work',
    description: '机场入境、住宿预订、远程办公、面试与协作沟通',
    icon: '✈️',
    route: '/scenarios/travel-work',
    priority: 3,
  },
];

interface SceneSeed {
  id: string;
  categoryId: Scenario['categoryId'];
  name: string;
  nameZh: string;
  description: string;
  icon: string;
}

const SEEDS: SceneSeed[] = [
  // ── Online Chinese Teacher ──────────────────────────────────────────────
  {
    id: 't-before-class',
    categoryId: 'teacher',
    name: 'Before Class',
    nameZh: '课前准备',
    description: '提前进教室、测试设备、确认学生是否到场',
    icon: '🕘',
  },
  {
    id: 't-trial',
    categoryId: 'teacher',
    name: 'Trial Lesson',
    nameZh: '试课开场与破冰',
    description: '试课流程说明、摸底提问、学生常见回答与鼓励',
    icon: '🤝',
  },
  {
    id: 't-greeting',
    categoryId: 'teacher',
    name: 'Greeting',
    nameZh: '打招呼',
    description: '开场的寒暄与热情欢迎，建立轻松气氛',
    icon: '👋',
  },
  {
    id: 't-introduction',
    categoryId: 'teacher',
    name: 'Introduction',
    nameZh: '自我介绍',
    description: '介绍自己、教学经验、课程安排',
    icon: '🙋',
  },
  {
    id: 't-small-talk',
    categoryId: 'teacher',
    name: 'Small Talk',
    nameZh: '课前闲聊',
    description: '天气、weekend、旅行、心情，暖场必备',
    icon: '💬',
  },
  {
    id: 't-starting',
    categoryId: 'teacher',
    name: 'Starting Class',
    nameZh: '开始上课',
    description: '宣布开始、说明今天的课程目标',
    icon: '▶️',
  },
  {
    id: 't-teaching',
    categoryId: 'teacher',
    name: 'Teaching',
    nameZh: '课堂教学',
    description: '讲解拼音、汉字、语法与例句',
    icon: '📖',
  },
  {
    id: 't-asking',
    categoryId: 'teacher',
    name: 'Asking Questions',
    nameZh: '课堂提问',
    description: '检查理解、追问、让学生举例',
    icon: '❓',
  },
  {
    id: 't-encouragement',
    categoryId: 'teacher',
    name: 'Encouragement',
    nameZh: '鼓励学生',
    description: '表扬、安抚紧张情绪、给出正向反馈',
    icon: '🌟',
  },
  {
    id: 't-communication',
    categoryId: 'teacher',
    name: 'Communication',
    nameZh: '课堂沟通',
    description: '听不懂、说不清、请对方重复或解释',
    icon: '🗣️',
  },
  {
    id: 't-technical',
    categoryId: 'teacher',
    name: 'Technical Issues',
    nameZh: '技术问题',
    description: '网络、麦克风、摄像头、掉线等突发状况',
    icon: '🛠️',
  },
  {
    id: 't-ending',
    categoryId: 'teacher',
    name: 'Ending Class',
    nameZh: '结束课程',
    description: '总结、布置作业、约定下次课',
    icon: '🔚',
  },
  {
    id: 't-after-class',
    categoryId: 'teacher',
    name: 'After Class',
    nameZh: '课后交流',
    description: '课后消息、反馈、作业跟进与复习建议',
    icon: '✉️',
  },

  // ── Daily Life ─────────────────────────────────────────────────────────
  {
    id: 'd-restaurant',
    categoryId: 'daily-life',
    name: 'Restaurant',
    nameZh: '餐厅点餐',
    description: '入座、点菜、加菜、买单与小费',
    icon: '🍽️',
  },
  {
    id: 'd-coffee',
    categoryId: 'daily-life',
    name: 'Coffee Shop',
    nameZh: '咖啡店',
    description: '点单、定制口味、外带与堂食',
    icon: '☕',
  },
  {
    id: 'd-shopping',
    categoryId: 'daily-life',
    name: 'Shopping',
    nameZh: '购物',
    description: '试穿、尺码、退换货、问价格',
    icon: '🛍️',
  },
  {
    id: 'd-supermarket',
    categoryId: 'daily-life',
    name: 'Supermarket',
    nameZh: '超市',
    description: '找货架、称重、结账与会员卡',
    icon: '🛒',
  },
  {
    id: 'd-accommodation',
    categoryId: 'daily-life',
    name: 'Accommodation',
    nameZh: '酒店和租房',
    description: '入住、退房、报修、问押金',
    icon: '🏨',
  },
  {
    id: 'd-transport',
    categoryId: 'daily-life',
    name: 'Transportation',
    nameZh: '交通出行',
    description: '公交、地铁、打车、问路与换乘',
    icon: '🚌',
  },
  {
    id: 'd-healthcare',
    categoryId: 'daily-life',
    name: 'Healthcare',
    nameZh: '医疗沟通',
    description: '挂号、描述症状、买药、预约',
    icon: '🩺',
  },
  {
    id: 'd-daily-problems',
    categoryId: 'daily-life',
    name: 'Daily Problems',
    nameZh: '日常问题与求助',
    description: '丢东西、报修、求助、打电话',
    icon: '🔧',
  },

  // ── Social Life ────────────────────────────────────────────────────────
  {
    id: 's-meeting',
    categoryId: 'social-life',
    name: 'Meeting People',
    nameZh: '初次见面',
    description: '被介绍认识、握手寒暄、交换联系方式',
    icon: '🤝',
  },
  {
    id: 's-self-intro',
    categoryId: 'social-life',
    name: 'Self Introduction',
    nameZh: '自我介绍',
    description: '说清自己是谁、做什么、从哪来',
    icon: '🪪',
  },
  {
    id: 's-friends',
    categoryId: 'social-life',
    name: 'Making Friends',
    nameZh: '交朋友',
    description: '约见面、找共同话题、保持联系',
    icon: '🫶',
  },
  {
    id: 's-daily-chat',
    categoryId: 'social-life',
    name: 'Daily Conversation',
    nameZh: '日常聊天',
    description: '回应、追问、把对话接下去',
    icon: '💭',
  },
  {
    id: 's-opinions',
    categoryId: 'social-life',
    name: 'Expressing Opinions',
    nameZh: '表达观点',
    description: '同意、反对、保留意见，说得客气又清楚',
    icon: '⚖️',
  },
  {
    id: 's-experiences',
    categoryId: 'social-life',
    name: 'Sharing Experiences',
    nameZh: '分享经历',
    description: '讲过去发生的事、讲故事的时间线',
    icon: '📸',
  },
  {
    id: 's-questions',
    categoryId: 'social-life',
    name: 'Asking Questions',
    nameZh: '提问与回应',
    description: '礼貌发问、澄清细节、回应敏感问题',
    icon: '🙋‍♀️',
  },
  {
    id: 's-goodbye',
    categoryId: 'social-life',
    name: 'Saying Goodbye',
    nameZh: '告别',
    description: '结束聊天、道别、约定下次见面',
    icon: '👋',
  },

  // ── Travel & Work ──────────────────────────────────────────────────────
  {
    id: 'w-airport',
    categoryId: 'travel-work',
    name: 'Airport',
    nameZh: '机场',
    description: '值机、托运、安检、登机与转机',
    icon: '🛫',
  },
  {
    id: 'w-immigration',
    categoryId: 'travel-work',
    name: 'Immigration',
    nameZh: '入境交流',
    description: '回答入境官提问、说明行程与住宿',
    icon: '🛂',
  },
  {
    id: 'w-booking',
    categoryId: 'travel-work',
    name: 'Booking',
    nameZh: '住宿与交通预订',
    description: '订房、改期、取消与确认订单',
    icon: '📅',
  },
  {
    id: 'w-remote-work',
    categoryId: 'travel-work',
    name: 'Remote Work',
    nameZh: '远程办公',
    description: '线上会议、同步进度、请假与协调时区',
    icon: '💻',
  },
  {
    id: 'w-interview',
    categoryId: 'travel-work',
    name: 'Job Interview',
    nameZh: '工作面试',
    description: '自我介绍、谈经验、回答优缺点',
    icon: '🧑‍💼',
  },
  {
    id: 'w-work-communication',
    categoryId: 'travel-work',
    name: 'Work Communication',
    nameZh: '工作沟通',
    description: '邮件、消息、开会发言与确认任务',
    icon: '📨',
  },
  {
    id: 'w-work-problems',
    categoryId: 'travel-work',
    name: 'Problem Solving',
    nameZh: '解决工作问题',
    description: '说明问题、提出方案、请求支援',
    icon: '🧩',
  },
  {
    id: 'w-travel-help',
    categoryId: 'travel-work',
    name: 'Travel Assistance',
    nameZh: '旅行求助',
    description: '迷路、丢证件、改签、紧急求助',
    icon: '🆘',
  },
];

export const SCENARIOS: Scenario[] = SEEDS.map((s) => ({ ...s, builtin: true }));

export const SCENARIO_MAP: Record<string, Scenario> = Object.fromEntries(
  SCENARIOS.map((s) => [s.id, s]),
);

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
);

export function categoryRoute(categoryId: string): string {
  const cat = CATEGORY_MAP[categoryId];
  return cat ? cat.route : '/scenarios';
}
