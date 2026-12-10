# My English Space

个人定制化英语场景学习 Web App（V1）。

以**真实场景**为入口、以**句子**为学习单位、以**个人词汇库**为核心：
点句子听发音、点单词看释义、标记单词后**全站自动高亮**，
再把生活里遇到的句子加进来，形成属于自己的英语表达知识库。

纯前端、无登录、无后端、无付费 API，数据全部保存在本机浏览器。

**在线使用：https://jocelin0905.github.io/my-english-space/**

---

## 快速开始

```bash
npm install
npm run dev        # http://127.0.0.1:5178
npm run build      # 类型检查 + 生产构建到 dist/
npm run preview    # 本地预览生产包
```

需要 Node 18+。

其它脚本：

```bash
npm run typecheck  # 只做 TS 类型检查
npm run audit      # 内容体检：统计缺失词典的单词、空场景、句子总数
npm run e2e        # 核心链路自动验收（需先 npm run dev，并使用本机 Chrome）
```

---

## 一、功能实现情况（对照 PRD）

### P0 必须完成 —— 全部已实现

| 需求 | 实现说明 |
| --- | --- |
| 首页与导航 | `/` 首页；桌面左侧导航 + 移动端底部 5 项导航（含「更多」抽屉） |
| 四大场景分类 | 4 大类、37 个子场景，含线上中文教师 13 个子场景 |
| 场景详情 | `/scenarios/:categoryId/:sceneId`，支持「全部 / 我添加的 / 含我的单词」筛选 |
| 句子展示 + 中英翻译 | 句子卡片组件，译文可全局默认显示或单卡临时展开 |
| 点击句子播放语音 | Web Speech API，整句 / 单词均可播放，带播放状态 |
| 单词点击释义 | 底部弹层（移动端）/ 浮层（桌面端），含音标、词性、释义、例句语境 |
| 单词单独发音 | 弹层内喇叭按钮，口音与语速跟随设置 |
| 单词标记 | 加入个人词汇库，含「已标记 / 待复习 / 已掌握」三态 |
| 全局单词高亮 | 基于 **lemma** 的词形归并，跨场景、跨词形自动高亮（绿/橙/蓝） |
| 手动添加句子 | `/sentences/add`，带逐词实时预览、未收录词提示 |
| 编辑 / 删除个人句子 | 用户句子可编辑删除；**系统句子被修改时写入叠加层，原文保留** |
| 自定义分类 | 新建分类、归入大类、删除分类时句子自动迁移不丢失 |
| 句子收藏 | 任意句子可收藏，进入收藏夹 |
| 本地数据持久化 | IndexedDB 快照 + LocalStorage 兜底 + 设置写 LocalStorage |
| 移动端适配 | 移动优先布局，底部导航、安全区处理、无横向溢出 |

### P1 基础完善 —— 全部已实现

全站搜索（英文 / 中文 / 场景 / 个人内容）、复习中心（今日 / 场景 / 薄弱三模式）、
学习进度（真实统计 + 7 天复习柱状图 + 场景进度）、句子学习状态、JSON 导入导出、
语速调整、美式 / 英式切换、数据清空（二次确认）。

### P2 未来升级 —— 按 PRD 不在 V1 范围

云端同步、账号、AI 翻译 / 解析 / 纠错、高质量 TTS、自适应算法、跟读评分。

---

## 二、核心链路是怎么实现的

PRD 里最关键的链路是：

> 添加一句新英语 → 自动拆分单词 → 查看翻译 → 播放发音 → 标记单词 → 在其他场景自动高亮 → 加入复习

对应实现：

1. **拆分单词**：`services/dictionary/tokenize.ts`
   用正则分词而不是 `split(' ')`，保留标点与空白（否则句子渲染会变形），
   缩写（`don't` / `I'm` / `let's`）作为整体 token，点击时展示整体含义。

2. **词形还原**：`services/dictionary/lemmatize.ts`
   不规则表（went→go、children→child 等）+ 规则后缀剥离（-s / -es / -ies / -ing / -ed / -er / -est / -ly）
   \+ **词典命中校验**——只有候选原形真的存在于词典里才采纳，
   所以不会出现 `repeat → repea` 这类错误匹配，也不会把 `notes` 误还原成 `not`。

3. **全站高亮**：`components/sentence/TokenText.tsx`
   任何英文句子都由同一个组件渲染，它把每个 token 的 lemma 拿去查 `words[lemma]`，
   命中就上色。因此「首页 / 场景 / 句子库 / 收藏 / 复习」的高亮天然一致，
   不存在多套逻辑不同步的问题。

4. **统一数据结构**：`types/index.ts`
   内置句子与用户句子共用 `Sentence`；差别只有 `source: 'system' | 'user'`。
   用户修改系统句子时不覆盖原数据，而是写入 `edits[id]` 叠加层，
   详情页会同时展示「原始内置句子」，满足 PRD 的数据保留要求。

5. **语音降级**：`services/speech/speech.ts`
   封装成可替换接口（换付费 TTS 只改这一个文件）。
   已处理 Chrome `getVoices()` 异步返回、连点排队（播放前 `cancel()`）、
   无英语语音包时给出明确文案而不是静默失败。

6. **持久化**：`services/storage/db.ts`
   整个 `AppData` 以版本化快照写入 IndexedDB（多表操作不会半写），
   同时写一份 LocalStorage 兜底；IndexedDB 不可用时自动降级。
   导入前用 `parseImport` 做结构校验，再让用户选择「合并」或「覆盖」，
   合并按 `updatedAt` 取新版本。

7. **复习**：`pages/Review.tsx`
   给每个到期单词配一句真实语境，挖空后让用户回忆，自评「记住了 / 还没记住」。
   连续两次记住 → 已掌握（14 天后到期）；忘记 → 待复习（立即可再练）。

---

## 三、目录结构

```
src/
├─ components/
│  ├─ layout/        AppShell（侧边栏 + 底部导航）、PageHeader
│  ├─ sentence/      SentenceCard、TokenText（逐词交互）
│  ├─ vocabulary/    WordSheetProvider（全局单词弹层）
│  ├─ ui/            Sheet、ConfirmDialog、Toast、EmptyState
│  └─ ...
├─ pages/            Home / Scenarios / Category / SceneDetail / Vocabulary /
│                    Sentences / AddSentence / SentenceDetail / Favorites /
│                    Review / Progress / Settings / Search / NotFound
├─ data/
│  ├─ scenarios.ts   4 大类 + 37 个子场景
│  ├─ sentences/     teacher / daily / social / travel 四个内容文件 + 汇总索引
│  ├─ dictionary.ts  732 条内置词条（lemma|音标|词性|释义）
│  └─ defaults.ts    默认设置与空数据
├─ services/
│  ├─ dictionary/    tokenize、lemmatize、lookup
│  ├─ speech/        Web Speech 封装
│  ├─ storage/       IndexedDB、导入导出
│  └─ search/        全站搜索
├─ store/            AppStore（全局状态 + 所有写操作）
├─ hooks/            useSpeak、useConfirm
├─ styles/           base.css（设计变量 + 布局）、components.css、pages.css
├─ types/            全部类型定义
└─ utils/            id / 哈希
scripts/
├─ audit-vocab.ts    内容体检
└─ e2e-check.mjs     核心链路自动验收（Puppeteer）
docs/
├─ data-model.md     数据结构说明
└─ test-report.md    验收记录
```

---

## 四、内容规模与扩充方式

| 分类 | 场景数 | 句子数 |
| --- | --- | --- |
| Online Chinese Teacher | 13 | 303 |
| Daily Life | 8 | 66 |
| Social Life | 8 | 64 |
| Travel & Work | 8 | 64 |
| 合计 | 37 | **497 条**（+ 用户添加的） |

教师模块原 12 个子场景各 **20 条**，2026-12 追加两块真实需求：

- **试课开场与破冰**（`t-trial`，46 条）：流程说明 →「别怕犯错，大胆说」→ 摸底提问 →
  学生常见自我介绍 / 目标 / 求助 → 老师救场与鼓励 → 收尾过渡到订课。
- **课前 small talk 补充**（`t-small-talk` 现 37 条）：周末、时差（「你那边几点」）、
  学中文的动机（生意 / 男朋友是中国人 / 爱吃中餐 / 觉得好听 / 考 HSK）。

其中标注 `role: student` 的句子（卡片上是虚线的「学生可能说」标签）是**听懂对方**用的台词，
不是老师自己要说的话——试课里对方会怎么回答，先在这里过一遍。

内置词典 732 个词条，**当前 497 条句子里出现的每一个词都能查到释义**（`npm run audit` 会验证这一点）。

扩充方式：直接在 `src/data/sentences/*.ts` 里按
`S('场景id', "英文", '中文', 'A1')` 追加，然后跑：

```bash
npm run audit
```

它会列出所有「词典未收录」的词形，按缺失次数排序，照着补进 `dictionary.ts` 即可。
新增句子不需要改任何 UI 代码。

---

## 五、验收

```bash
npm run dev     # 终端 A
npm run e2e     # 终端 B
```

当前结果：**19 / 19 通过，控制台无报错**，覆盖
首页渲染、逐词可点、点词弹层、标记、跨场景高亮、添加句子、词汇库、
复习、导入合并、刷新持久化、进度统计、移动端导航与横向溢出检查。

截图输出在 `.shots/`，详细记录见 `docs/test-report.md`。

---

## 六、部署

### 在线地址（已上线）

**https://jocelin0905.github.io/my-english-space/**

由 GitHub Actions 自动构建部署（`.github/workflows/deploy-pages.yml`）：推送到 `main` 即自动发布。

### GitHub Pages（当前方案）

页面部署在 `/<repo>/` 子路径下，因此需要两步适配（已内置，无需再改）：

1. 构建时注入 `VITE_BASE=/my-english-space/`，让 Vite 把资源路径改成子路径；
2. `main.tsx` 用 `import.meta.env.BASE_URL` 作为 `BrowserRouter` 的 `basename`；
3. GitHub Pages 没有 rewrite，工作流会把 `index.html` 复制成 `404.html` 兜住深链刷新。

本地复现 Pages 构建（Git Bash 下要禁掉 MSYS 路径转换）：

```bash
MSYS_NO_PATHCONV=1 VITE_BASE=/my-english-space/ npm run build
```

### Vercel（可选，与你其他项目一致）

Vercel 部署在根域，**不需要** `VITE_BASE`（默认 `/` 即正确）：

1. https://vercel.com/new → 选 `my-english-space` 仓库；
2. Framework 选 **Vite**（Build: `npm run build`，Output: `dist`）；
3. Deploy。

`vercel.json` 已包含 SPA 回退：

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

> ⚠️ 两个地址是两个独立的存储源（IndexedDB 按 origin 隔离）。**选定一个作为主用**，否则学习记录不会互通；迁移时用「设置 → 导出/导入 JSON」。

### 其它静态托管

`npm run build` 后把 `dist/` 丢到任意静态服务器（Netlify / Cloudflare Pages），
根域部署不需要 `VITE_BASE`，同样需要「所有路径回退到 index.html」。子路径部署则要设 `VITE_BASE`。

---

## 七、已知限制与实现说明（诚实清单）

1. **内容量**：PRD 的内容目标是 560 条，当前落地 497 条高质量句子（37 个场景全覆盖，教师模块 303 条）。
   其余三类场景各 64–66 条，结构、类型、UI 均已支持继续追加，缺的是内容体量而不是功能。
2. **语境释义**：PRD 提到「当前句子中的语境含义」。V1 展示的是词典常用释义 + 该词所在的真实例句，
   没有为每句话做人工语境标注（那是内容工程，不是功能缺失）。多义词在词典里用「；」列出多个义项。
3. **语音**：完全依赖设备语音包，不同系统音质差异明显；无语音包时给明确提示。这是 PRD 允许的 V1 方案。
4. **搜索**：千级数据用线性扫描 + 加权评分，没有引入索引库；数据量上万时需要换方案（已在代码注释标注）。
5. **存储**：整个状态作为一份快照写入 IndexedDB，牺牲了「按表增量写」的性能，换来多表操作的一致性；
   单用户场景下这个取舍是划算的。
6. **删除自定义分类**：句子会自动迁移到同大类的其它自定义分类，没有则标记为「未分类」，绝不连带删除句子。

---

## 八、技术选型说明

- **React 18 + TypeScript + Vite + React Router 6**：与 PRD 一致。
- **样式**：没有用 Tailwind，而是 CSS 变量 + 三个手写样式文件。
  好处是设计令牌（颜色、圆角、阴影）集中可改，单词三态配色只在一处定义；
  缺点是写起来比 utility class 慢。
- **状态**：单 Context + 不可变更新，没有引 Redux / Zustand。
  全局只有一份 `AppData`，所有写操作集中在 `store/AppStore.tsx`，便于审计数据流向。
- **零运行时依赖**：除 React / React Router 外没有第三方运行时库，打包后 103 KB（gzip）。
