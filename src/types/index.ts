/**
 * 全站共享类型定义。
 * 设计原则：系统内置句子与用户添加的句子共用同一套 Sentence 结构，
 * 差别只在 source 字段；用户对系统句子的修改以 edit 叠加层的形式保存，
 * 永远不覆盖原始内容。
 */

export type Level = 'A1' | 'A2' | 'B1';

export type SentenceSource = 'system' | 'user';

/** 单词学习状态：未标记 / 已标记 / 待复习 / 已掌握 */
export type WordState = 'new' | 'marked' | 'review' | 'mastered';

/** 句子学习状态（用于个人句子库的进度管理） */
export type SentenceState = 'new' | 'learning' | 'review' | 'mastered';

export interface Scenario {
  id: string;
  /** 所属大类 */
  categoryId: CategoryId;
  /** 英文场景名 */
  name: string;
  /** 中文场景名 */
  nameZh: string;
  /** 场景说明 */
  description: string;
  /** 图标（emoji 作为轻量视觉标记） */
  icon: string;
  /** 是否系统预置（用户自建分类为 false，不可被系统逻辑删除） */
  builtin: boolean;
  /** 用户自建分类的创建时间 */
  createdAt?: number;
}

export type CategoryId = 'teacher' | 'daily-life' | 'social-life' | 'travel-work';

export interface Category {
  id: CategoryId;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  route: string;
  /** 首页排序权重 */
  priority: number;
}

/**
 * 句子说话人。
 * teacher：老师要说的话（默认）。
 * student：学生可能会说的话，用于「听得懂对方」而不是「自己会说」。
 */
export type SentenceRole = 'teacher' | 'student';

/** 静态句子数据（data/sentences/*）的紧凑结构 */
export interface RawSentence {
  sceneId: string;
  en: string;
  zh: string;
  level: Level;
  /** 使用说明 / 场景提示 */
  note?: string;
  /** 缺省视为 teacher，兼容旧内容 */
  role?: SentenceRole;
}

/** 运行期完整句子对象 */
export interface Sentence {
  id: string;
  en: string;
  zh: string;
  sceneId: string;
  source: SentenceSource;
  level: Level;
  tags: string[];
  note?: string;
  /** 说话人；缺省为老师 */
  role?: SentenceRole;
  /** 用户标记的来源说明，例如 “Netflix 剧集”“课堂听到” */
  origin?: string;
  createdAt: number;
  updatedAt: number;
  /** 系统句子被用户修改过的标记 */
  edited?: boolean;
}

/** 用户对系统句子的修改叠加层（原始数据永不改写） */
export type SentenceEdit = Partial<
  Pick<Sentence, 'en' | 'zh' | 'sceneId' | 'level' | 'tags' | 'note' | 'origin'>
>;

export interface WordEntry {
  /** lemma 作为主键，保证跨场景、跨词形唯一 */
  id: string;
  lemma: string;
  /** 用户第一次见到的原形写法，用于展示 */
  display: string;
  ipa?: string;
  pos?: string;
  /** 词典默认释义 */
  baseZh?: string;
  /** 用户自定义释义（可覆盖 baseZh） */
  customZh?: string;
  state: WordState;
  favorite: boolean;
  /** 单词出现的场景 id 集合 */
  sceneIds: string[];
  /** 用户补充的备注 */
  note?: string;
  createdAt: number;
  updatedAt: number;
  /** 复习相关 */
  reviewCount: number;
  correctStreak: number;
  lastReviewedAt?: number;
  nextReviewAt?: number;
}

export interface ReviewEvent {
  id: string;
  wordId: string;
  result: 'remembered' | 'forgot';
  at: number;
}

export type HistoryType = 'scene' | 'sentence' | 'word' | 'review' | 'favorite';

export interface HistoryEvent {
  id: string;
  type: HistoryType;
  /** 关联对象 id（场景 / 句子 / 单词） */
  refId: string;
  label: string;
  at: number;
}

export interface Settings {
  /** 语音口音 */
  accent: 'en-US' | 'en-GB';
  /** 语速倍率 */
  rate: number;
  /** 中文翻译是否默认显示 */
  showChinese: boolean;
  /** 单词高亮是否开启 */
  highlightWords: boolean;
  /** 点击单词后是否自动朗读 */
  autoSpeakWord: boolean;
}

export interface AppData {
  version: 1;
  words: Record<string, WordEntry>;
  /** 用户添加的句子 */
  userSentences: Sentence[];
  /** 用户自建分类 */
  userScenes: Scenario[];
  /** 对系统句子的修改 */
  edits: Record<string, SentenceEdit>;
  /** 收藏的句子 id */
  favoriteSentences: string[];
  /** 收藏的常用表达（用户自由填写） */
  expressions: Expression[];
  /** 句子学习状态 */
  sentenceStates: Record<string, SentenceState>;
  /** 复习日志 */
  reviewLog: ReviewEvent[];
  /** 学习历史 */
  history: HistoryEvent[];
  settings: Settings;
}

export interface Expression {
  id: string;
  en: string;
  zh?: string;
  createdAt: number;
}

export interface Token {
  /** 原始文本（含大小写、撇号） */
  raw: string;
  /** 小写形式 */
  lower: string;
  /** 词形还原结果 */
  lemma: string;
  start: number;
  end: number;
  isWord: boolean;
}

export interface DictEntry {
  ipa?: string;
  pos?: string;
  zh: string;
  /** 简短用法提示 */
  hint?: string;
}

export interface SearchHit {
  type: 'sentence' | 'word' | 'scene';
  id: string;
  title: string;
  subtitle: string;
  sceneId?: string;
  source?: SentenceSource;
  score: number;
}
