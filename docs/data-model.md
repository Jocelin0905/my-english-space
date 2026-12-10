# 数据结构说明

所有类型定义在 `src/types/index.ts`。这里是给接手的开发者看的「为什么这样设计」。

## 1. 三层数据

```
静态数据（打包进 JS，只读）        本地数据（IndexedDB，可写）        派生数据（运行时计算）
├─ SCENARIOS  37 个场景            ├─ words         个人词汇库          ├─ sentences     系统句子 + 编辑叠加 + 用户句子
├─ SYSTEM_SENTENCES 497 条句子     ├─ userSentences 用户添加的句子      ├─ wordByLemma   lemma → WordEntry 索引
└─ DICTIONARY  732 个词条          ├─ userScenes    自定义分类           ├─ sentenceById
                                   ├─ edits         对系统句子的修改      └─ sentenceCountByScene
                                   ├─ favoriteSentences
                                   ├─ sentenceStates
                                   ├─ reviewLog / history
                                   └─ settings
```

静态数据永远不被改写。用户对**内置句子**的任何修改都写进 `edits`（叠加层），
读取时合并，所以原文随时可回溯。

## 2. 场景 Scenario

```ts
interface Scenario {
  id: string;                 // 't-greeting' / 'scene-xxx'
  categoryId: 'teacher' | 'daily-life' | 'social-life' | 'travel-work';
  name: string;               // 英文名 Greeting
  nameZh: string;             // 中文名 打招呼
  description: string;
  icon: string;               // emoji
  builtin: boolean;           // 系统预置分类不可删除
  createdAt?: number;
}
```

内置 id 统一用 `t-` / `d-` / `s-` / `w-` 前缀 + 语义名，用户新建的用 `scene-<时间戳>-<随机>`。
句子数据靠 `sceneId` 关联，没有嵌套结构，所以「移动句子到别的分类」只是改一个字段。

## 3. 句子 Sentence

```ts
interface Sentence {
  id: string;                        // 内置：sys-<英文哈希>；用户：usr-...
  en: string;
  zh: string;
  sceneId: string;
  source: 'system' | 'user';         // 唯一的来源区分
  level: 'A1' | 'A2' | 'B1';
  tags: string[];
  note?: string;                     // 使用备注
  origin?: string;                   // 来源说明（课上听到 / Netflix）
  createdAt: number;
  updatedAt: number;
  edited?: boolean;                  // 内置句子被改过
  role?: 'teacher' | 'student';         // 说话人；缺省 teacher
}
```

**内置句子 id 用英文原文的 FNV-1a 哈希**，不是数组下标。
这样以后往内容文件里插入新句子时，用户已有的收藏、学习状态不会错位。
也因此**全库不允许出现两条英文完全相同的内置句子**（会撞 id），`scripts/check-teacher.ts` 会查这一点。

`role: 'student'` 表示「学生可能会这样说」，用于试课与闲聊场景里听懂对方；
渲染上只加一个虚线标签，不改变任何交互（照样可点词、可播放、可收藏）。

## 4. 单词 WordEntry

```ts
interface WordEntry {
  id: string;            // = lemma，天然去重
  lemma: string;         // 还原后的原形，如 practice
  display: string;       // 用户第一次见到的写法，如 practiced
  ipa?: string;
  pos?: string;
  baseZh?: string;       // 词典释义（复制一份，避免词典更新后用户词义突变）
  customZh?: string;     // 用户自定义释义，优先展示
  state: 'new' | 'marked' | 'review' | 'mastered';
  favorite: boolean;
  sceneIds: string[];    // 出现过这个词的场景
  reviewCount: number;
  correctStreak: number;
  lastReviewedAt?: number;
  nextReviewAt?: number; // 到期时间，null 视为立即到期
  createdAt: number;
  updatedAt: number;
}
```

以 `lemma` 作为主键是「全局高亮」和「词形合并」的关键：
`repeat / repeats / repeated / repeating` 在库里只有一条记录。

## 5. 派生逻辑

```ts
sentences = [...userSentences, ...SYSTEM_SENTENCES.map(s => edits[s.id] ? {...s, ...edits[s.id], edited:true} : s)]
```

- 排序上用户句子优先（新建的在前面）。
- `favoriteSentences` 只存 id，避免句子内容被改后收藏态对不上。
- `sentenceStates` 只存 id → 状态，内置句子也适用，不改静态数据。

## 6. 持久化与备份格式

IndexedDB：库 `my-english-space`，store `kv`，key `app-state`，值就是整个 `AppData`。
LocalStorage：`mes.settings.v1`（设置）、`mes.backup.v1`（快照兜底）。

导出文件：

```json
{
  "app": "my-english-space",
  "schema": 1,
  "exportedAt": "2026-12-07T08:00:00.000Z",
  "counts": { "words": 12, "userSentences": 3, "userScenes": 1, "favoriteSentences": 4 },
  "data": { "version": 1, "words": {}, "userSentences": [], "...": "..." }
}
```

导入时 `parseImport` 会校验：`app` 标识、`words` 必须是对象、`userSentences`/`userScenes` 必须是数组，
并逐条过滤掉缺少 `en`/`zh`/`sceneId` 的脏句子、缺少 `lemma` 的脏单词。
合并策略：按 id 取 `updatedAt` 较新的一方；单词的场景列表取并集；历史记录合并后按时间倒序截断。

## 7. 复习状态机

```
marked ──记住了──> marked(streak=1) ──记住了──> mastered(14 天后到期)
   │                     │
   └──还没记住──> review ┴──> nextReviewAt = now（立刻可再练）
```

`nextReviewAt <= now && state !== 'mastered'` 即「今日待复习」。
`state === 'review' || (reviewCount > 0 && correctStreak === 0)` 即「薄弱词汇」。
