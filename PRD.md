# AI 错题本 React 工程化需求文档 (PRD)

---

## 1. 项目概述

### 1.1 项目背景与目标

我们是一款 AI 教育产品，学生在长期的学习过程中积累了大量的错题。当前发现三个核心问题：

- **分类维度单一**：现有错题本仅能按科目、时间简单堆叠，缺乏对「错因」（粗心计算、概念模糊、审题不清）和「知识点关联」的深度分析，导致复习效率极低。
- **留存极低**：错题本的 7 日留存率低于 10%，用户反馈「记了也不看，看了也记不住」。
- **二次练习率低**：学生对错题的「二次练习率」仅为 5%。

本项目旨在利用 React 工程化体系，结合 AI 技术处理错题数据，通过「多维归纳」帮助学生构建知识体系，通过「智能推送」实现个性化复习，提升学习效率。

**Demo 阶段验证目标**：

- 验证错题「错因归纳」自动化能力（预置数据 + 手动新增均可触发）
- 验证完整复习闭环：今日必刷 → 重做 → 变式训练 → 掌握度流转 → 游戏化反馈
- 「错因归纳覆盖率 90%」「复练率 5%→15%」为产品长期目标，Demo 阶段以**交互闭环可演示**为验收标准

### 1.2 核心技术策略

- **前端框架**：React 19 + TypeScript 6 + Vite 8，保障复杂数据结构的类型安全
- **路由**：React Router v7，单页应用三页导航（首页 / 错题本 / 详情）
- **状态管理**：Zustand（UI 状态）+ TanStack Query v5（服务端数据缓存）
- **数据模拟**：MSW 2.x 作为 Demo 内置模拟数据库，持久化至浏览器 `localStorage`
- **AI 能力分层**：
  - **新增错题分析**：前端直接调用 OpenAI API（默认 `gpt-4o-mini`），失败或未配置 Key 时降级至本地知识图谱关键词算法（`autoTagger`）
  - **预置题动态打标**：MSW 每次 GET 返回前调用 `retagQuestion`，用 `autoTagger` 重算标签（算法未命中时保留 seed 原标签）
  - **变式题生成**：MSW 静态模板 + 通用占位，模拟 ~800ms 延迟，**非 LLM 实时生成**
  - **复习算法**：艾宾浩斯间隔 `[1, 3, 7, 14, 30]` 天 + 掌握度评分，实现在 `src/lib/mastery.ts`
- **答题判定**：重做与变式训练均通过**字符串规范化比对**（trim、小写、去空格），非 AI 批改

### 1.3 Demo 环境假设与数据说明

> **重要前提**：本 Demo 旨在验证 AI 错题本的「多维归纳」与「智能推送」核心业务逻辑及前端工程化架构，属于**可交互演示环境**。

1. **预置数据 + 手动录入**：内置 Golden Dataset（5 条精编样本），开箱即可体验完整闭环；同时支持通过顶部「＋ 新增错题」弹窗手动录入，经 AI 分析后写入复习队列。
2. **数据层降级**：题目数据的读、增、复习状态更新、重置由 MSW 拦截（无单题编辑/删除接口），持久化在 `localStorage`（键名 `aqb-questions`），刷新页面不丢失。
3. **单用户 Demo**：所有题目硬编码 `userId: "demo-user"`，无登录、无多租户。
4. **MSW 环境隔离**：仅在 `import.meta.env.DEV` 时启动（`src/main.tsx`）；**生产构建不加载 MSW**，当前 `pnpm build` 产物无法独立运行完整 Demo，需后续接入真实后端或启用 MSW 生产模式。
5. **内容领域限定**：科目枚举为「**中学数学**」与「**中学英语**」；预置题干示例使用「初中数学 / 初中英语」前缀。覆盖一元一次方程、现在完成时、勾股定理、被动语态等典型易错点。
6. **高级功能裁剪（Demo 范围外）**：考前冲刺模式、相似题聚类（Embedding）、精讲笔记推送、手动标记已掌握、编辑预置题标签、AI 流式打字机效果。
7. **CI/CD 裁剪**：未配置 GitHub Actions、Vercel Preview 等流水线。
8. **测试裁剪**：未引入 Vitest、Playwright、Storybook；代码质量由 Biome 负责 Lint 与格式化。

### 1.4 核心产品策略：破解「只存不练」痛点

> **目标**：将错题本从「静态的错题展览馆」升级为「动态的 AI 陪练场」。

- **首页即复习场**：首页 C 位留给「今日必刷」与「薄弱点预警」；「错题本」列表作为次级 Tab 导航入口。
- **强制「遮挡」与「重做」**：详情页默认隐藏正确答案和 AI 解析，须点击「开始重做」进入答题板，打破「看懂答案就以为懂了」的错觉。
- **用「掌握度」替代「已读」状态**：仅当用户重做答对或完成变式训练后，掌握度才提升，`nextReviewAt` 才向后推移；浏览详情不触发掌握度变化。
- **游戏化正向反馈**：答对时触发 CSS 撒花动效与 XP Toast（如「+10 XP 🎉」），由 Zustand `useUiStore` 驱动，2.5 秒自动消失。

---

## 2. 核心功能需求

### 2.1 预置数据与错题展示

> **目标**：直观展示结构化存储、列表浏览与详情阅读能力。

**预置题库加载**

- 启动时 MSW 调用 `loadQuestions()`：优先读 `localStorage`，无数据则注入 `src/mock/seedData.ts` 的 5 条 Golden Dataset。
- 每次 GET 类接口返回前经 `retagQuestion` 动态重打标。

**错题本列表**（`/questions`）

- 调用 `GET /api/questions/demo?page=1`（接口支持分页，`pageSize=10`；**当前 UI 固定请求第 1 页，无翻页控件**）
- 展示题干摘要、错因标签、知识点标签、掌握度进度条
- `errorStreak >= 3` 的题目在列表中高亮，并显示「连续错误 N 次 · 建议专项突破」提示
- 支持 Skeleton 加载态与空状态

**错题详情**（`/questions/:id`）

- 展示题干、用户错误答案、错因、多级知识点标签、掌握度条、`reviewCount`、`errorStreak`
- `Question.images` 字段存在于数据模型，**当前 UI 不渲染图片**
- `mastery = 100` 时展示「长期记忆库」标识，且**不展示变式训练面板**
- 正确答案与 AI 诊断默认遮挡，完成重做后解锁（答对/答错均解锁）

**当前不支持的操作**

- 不支持手动「标记已掌握」
- 不支持在详情页修改预置题标签

### 2.2 新增错题

> **目标**：允许用户在 Demo 中录入真实错题，体验 AI 归纳全流程。

**入口**：`AppLayout` 顶栏「＋ 新增错题」→ `AddQuestionModal`

**流程**：

1. **填写题目**：粘贴题干（必填），可选填写错误答案与科目（中学数学 / 中学英语）
2. **AI 自动分析**：点击「🤖 AI 自动分析知识点与错因」，状态机：`idle` → `analyzing` → `done` / `error`
3. **人工校对**：可编辑错因分类、增删改知识点标签（含 L1/L2 难度、置信度 0~1）；**AI 诊断报告（`aiAnalysis`）为只读展示，不可编辑**；分析完成后科目以 AI 结果为准展示，不可在结果区修改
4. **保存并开始复习**：`POST /api/questions`，`mastery = 0`，`nextReviewAt = 当前时间`，立即进入今日必刷

**AI 分析三级策略**（`src/lib/llm.ts`）：

| 优先级 | 模式 | 触发条件 |
|--------|------|----------|
| 1 | OpenAI LLM | 已配置 `VITE_OPENAI_API_KEY` |
| 2 | 本地 Fallback | 未配置 Key，或 OpenAI 调用失败 |
| 3 | 兜底标签 | 本地算法未命中时，生成「综合练习」标签 |

- 分析请求在**前端直接发起**，不经过 MSW
- 开发环境经 Vite 代理 `/api/openai` → `api.openai.com`，规避 CORS
- 支持 `AbortController` 取消进行中的分析

**已知局限**：

- 新增题目保存时 `answer` 设为占位「（待补充）」，**重做原题的自动判题对新录入题无效**（用户仍可自填答案提交，但无法与正确答案比对）
- OpenAI API Key 暴露在前端环境变量，Demo 已知安全风险

### 2.3 AI 多维归纳（核心）

> **目标**：将孤立的错题转化为结构化的知识节点。

**知识点自动打标**

- **新增错题**：OpenAI 或 `autoTagger`（`src/lib/knowledgeGraph.ts` 关键词匹配）
- **预置/已存题目**：API 返回时 `retagQuestion` 动态重打标；**若 `autoTagger` 命中，可能覆盖用户保存的自定义标签**（未命中时保留原标签）
- 支持 1~3 个标签，多级展示：`subject`（中学数学/中学英语）> `topic`（二级模块）> `name`（知识点名）
- `TagList` 组件按科目分组，展示 L1/L2 与置信度百分比

**错因智能分析**

- 枚举：`CONCEPT`（概念模糊）、`CALCULATION`（计算失误）、`CARELESS`（审题不清）
- 生成 AI 诊断报告文案（`aiAnalysis` 字段）
- 本地 fallback 时错因固定为 `CONCEPT`，文案为模板句

**相似题聚类**：**Demo 范围外**

### 2.4 AI 智能推送（核心）

> **目标**：在合适的时间，推合适的题。

**动态复习计划 —「今日必刷」**

- 筛选条件（`isDueForReview`）：`nextReviewAt <= now` 且 `mastery < 100`
- 首页 `TodayReviewCard` 展示待复习数量、首题摘要、掌握度条、「开始复习」入口
- 多题时下方展示「更多待复习」列表（`QuestionCard`）
- API：`GET /api/questions/today`（模拟 300ms 延迟）

**薄弱点预警**

- 触发条件（`needsWeakPointAlert`）：单题 `errorStreak >= 3`
- **实现范围**：仅对「今日必刷」列表中的题目筛选展示（`WeakPointAlert` 接收 `todayQuestions`）
- UI 标题为「薄弱点预警」，描述文案写「以下知识点连续错误超过 3 次」，**实际按单题 `errorStreak` 计数，非知识点维度聚合**
- 列表项展示 `tags[0]?.name` 作为跳转摘要，引导进入详情页专项突破

**考前冲刺模式**：**Demo 范围外**

### 2.5 重做与变式训练

**重做原题**（`RedoPanel`）

- 面板标题「尝试重做」，入口按钮文案为「**开始重做**」
- 三态流转：`hidden`（遮挡）→ `answering`（答题板）→ `revealed`（展示对错与解析）
- 判题逻辑：用户输入与 `question.answer` 规范化字符串比对
- 提交：`POST /api/questions/:id/review`，`actionType: "REDO"`

**变式训练**（`VariantPanel`）

- 仅当 `mastery < 100` 时在详情页展示（已掌握题目隐藏该面板）
- 点击「生成变式题」→ `POST /api/questions/:id/variants`（~800ms 延迟，UI 显示「AI 正在生成变式题...」）
- q1、q2 有专用模板；其余题目生成通用占位变式
- 若题目已有 `variants` 数组则直接返回（q4 含 2 道预置变式）
- 选题 → 作答 → 字符串比对判题 → 提交 `VARIANT_TRAINING` + `variantId`
- 答对/错后更新变式题 `isPassed`、`completedAt`

**游戏化反馈**（`XpToast`）

- 挂载于 `App.tsx` 根级（全局浮层，非 `AppLayout` 内）
- 答对时 `xpEarned = question.xpReward ?? 10`
- 全局撒花 CSS 动画 + 「+N XP 🎉」Toast

### 2.6 重置演示

- 顶栏 `ResetDemoButton`：确认后调用 `POST /api/env/reset`
- 清除 `localStorage` 中**全部题目**（含演示期间新增的错题），重新 clone Seed Data，恢复初始 5 条预置题库

---

## 3. 工程化架构设计

### 3.1 技术选型

| 模块 | 技术栈 | 版本（package.json） |
|------|--------|---------------------|
| 框架 | React + Vite | React 19.2 / Vite 8.0 |
| 语言 | TypeScript | 6.0 |
| 路由 | React Router | 7.17 |
| 状态管理 | Zustand | 5.0 |
| 数据请求 | TanStack Query | 5.101 |
| Mock 服务 | MSW | 2.14 |
| 样式 | Tailwind CSS | 4.3 |
| 代码质量 | Biome | 2.5 |
| 包管理 | pnpm | 11.5+ |


### 3.2 MSW 模拟数据库架构

```
页面 fetch 请求
    ↓
MSW Service Worker 拦截（仅 DEV）
    ↓
handlers.ts 读写内存 questions[]
    ↓
persist() → localStorage（aqb-questions）
    ↓
GET 返回前 retagQuestion() 动态打标
```

1. **数据持久化**：`localStorage`，键名 `aqb-questions`
2. **动态 Handler**：`src/mock/handlers.ts` 实现读、增、复习状态更新与演示重置（**无单题 UPDATE / DELETE**）
3. **环境隔离**：`main.tsx` 中 `import.meta.env.DEV` 判断
4. **类型安全**：`src/types/index.ts` 与 Handler 共享接口
5. **延迟模拟**：今日必刷 300ms、变式题 800ms、复习提交 500ms

### 3.3 视觉交互设计（已实现）

| 页面/组件 | UI 状态 | 实现 |
|-----------|---------|------|
| 错题列表页 | 空状态、Skeleton、首屏列表（接口可分页，UI 无翻页） | `QuestionListPage` |
| 新增错题弹窗 | 空闲、分析中、成功、失败 | `AddQuestionModal` + `useAddQuestion` |
| 错题重做面板 | 遮挡、答题板、对错反馈 | `RedoPanel` |
| 变式训练面板 | 加载、选题、作答、反馈 | `VariantPanel` |
| 今日必刷卡片 | 掌握度条、首题摘要 | `TodayReviewCard` + `MasteryBar` |
| 薄弱点预警 | 今日必刷内 `errorStreak>=3` 的题目（文案写「知识点」实为按题计数） | `WeakPointAlert` |
| 游戏化反馈 | 撒花 + XP Toast（`App.tsx` 全局挂载） | `XpToast` + Zustand |
| 掌握度文案 | 薄弱/需巩固/基本掌握/已掌握 | `MasteryBar` 四档 |

### 3.4 工程化规范

- **架构**：pnpm 单应用，类型内聚于 `src/types`
- **路径别名**：`@/` → `src/`
- **开发服务器**：端口 3000，自动打开浏览器
- **脚本**：`pnpm dev` / `build` / `preview` / `lint` / `format`
- **OpenAI 代理**：`/api/openai` → `https://api.openai.com`
- **TanStack Query 默认配置**（`main.tsx`）：`staleTime: 30_000`，`retry: 1`

**后续迭代（未实现）**：

- Vitest 单元测试（`applyReviewResult`、`calculateNextReviewAt`）
- Playwright E2E（复习闭环）
- Storybook 组件隔离
- Husky + lint-staged
- GitHub Actions + Vercel Preview

### 3.5 项目目录与模块规范

```
src/
├── App.tsx                # 路由入口；全局挂载 XpToast
├── main.tsx               # MSW 启动、QueryClientProvider
├── index.css              # 撒花 / XP 弹窗等 CSS 动画
├── components/
│   ├── home/           # TodayReviewCard, WeakPointAlert
│   ├── layout/         # AppLayout（导航、Tab、新增错题入口）
│   ├── question/       # QuestionCard, RedoPanel, VariantPanel, TagList, MasteryBar
│   └── ui/             # AddQuestionModal, XpToast, ResetDemoButton
├── hooks/
│   ├── useQuestions.ts    # TanStack Query 数据钩子
│   └── useAddQuestion.ts  # 新增错题表单与 AI 分析状态
├── lib/
│   ├── api.ts             # API 请求封装
│   ├── llm.ts             # OpenAI 分析 + 本地 fallback
│   ├── autoTagger.ts      # 知识图谱关键词打标
│   ├── knowledgeGraph.ts  # K12 预置知识图谱
│   ├── mastery.ts         # 掌握度与艾宾浩斯算法
│   ├── storage.ts         # localStorage 持久化
│   └── labels.ts          # 错因等文案映射
├── mock/
│   ├── handlers.ts        # MSW 拦截器
│   ├── seedData.ts        # Golden Dataset
│   └── browser.ts         # MSW Worker 启动
├── pages/                 # HomePage, QuestionListPage, QuestionDetailPage
├── store/                 # useUiStore（Zustand）
└── types/                 # 全局 TypeScript 类型定义
```

**路由结构**：

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | HomePage | 今日必刷 + 薄弱点预警 + 更多待复习 |
| `/questions` | QuestionListPage | 错题本列表 |
| `/questions/:id` | QuestionDetailPage | 详情、重做、变式训练 |
| `*` | 重定向至 `/` | — |

---

## 4. 数据模型设计

> 类型定义：`src/types/index.ts`

```typescript
export interface Tag {
  name: string;
  level: number;           // 1=基础, 2=进阶
  confidence: number;      // 0.0 ~ 1.0
  subject?: string;        // 一级：中学数学 / 中学英语
  topic?: string;          // 二级：方程与不等式 / 词法 等
}

export type ErrorReason = "CONCEPT" | "CALCULATION" | "CARELESS";

export interface Variant {
  id: string;
  originalQuestionId: string;
  content: string;
  answer: string;
  isPassed: boolean;
  completedAt?: string;
}

export interface Question {
  id: string;
  userId: string;
  content: string;
  images?: string[];
  answer: string;
  userAnswer: string;
  tags: Tag[];
  errorType: ErrorReason;
  aiAnalysis: string;
  mastery: number;         // 0-100
  nextReviewAt: string;    // ISO Date
  reviewCount: number;
  errorStreak: number;     // 连续错误次数，>= 3 触发薄弱点预警
  variants?: Variant[];
  xpReward?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyzeResult {
  subject: "中学数学" | "中学英语";
  errorType: ErrorReason;
  tags: Tag[];
  aiAnalysis: string;
}

export interface AddQuestionRequest {
  content: string;
  userAnswer: string;
  analyzeResult: AnalyzeResult;
}
```

**实现说明**：

- `ReviewLog` 未独立建模；复习行为通过 `reviewCount`、`errorStreak`、`mastery`、`nextReviewAt` 内嵌追踪
- 新增错题保存时 `answer` 为「（待补充）」占位，重做自动判题对新录入题无效
- `images` 字段已定义但当前 UI 不展示
- 题目难度系数未建模，未参与复习算法

---

## 5. 开发路线图（MVP 阶段）

| 阶段 | 状态 | 关键交付物 |
|------|------|-----------|
| P0: 基础架构与预置数据 | ✅ 已完成 | MSW + Seed Data（5 条）+ localStorage；列表页与详情页；Biome |
| P1: 重做闭环与变式训练 | ✅ 已完成 | RedoPanel 答案遮挡；MSW 模板变式题；`mastery.ts` 流转 |
| P2: 智能推送与游戏化 | ✅ 已完成 | 今日必刷；薄弱点预警；CSS XP 撒花 |
| P2.5: 新增错题 + AI 集成 | ✅ 已完成 | AddQuestionModal；OpenAI + autoTagger；`POST /api/questions` |
| P3: 工程化加固 | ⏸ 未启动 | Vitest / Playwright / Storybook；CI/CD |
| 后续迭代 | 📋 规划中 | 相似题聚类、考前冲刺、ReviewLog、变式题 LLM、后端 AI 代理、生产数据层 |

---

## 6. 风险与应对

1. **预置数据样本量有限（5 条）**
   - 风险：列表展示不够丰富。
   - 应对：Golden Dataset 精编覆盖全部 UI 状态；支持手动新增扩充；后续可扩展至 50+ 条。

2. **MSW localStorage 容量与性能**
   - 风险：大体积 Base64 图片导致存储溢出。
   - 应对：预置数据无大图片；列表分页；新增题仅文本。

3. **Demo 状态污染**
   - 风险：演示中掌握度、新增题目改变初始状态。
   - 应对：「重置演示」清除全部 localStorage 数据（含新增题），重新注入 Seed Data。

4. **OpenAI API Key 暴露与 CORS**
   - 风险：前端持有 Key 有泄露风险；生产直连 OpenAI 有 CORS 限制。
   - 应对：开发环境 Vite 代理；正式环境需后端代理。

5. **生产构建数据层断裂**
   - 风险：`pnpm build` 产物不启动 MSW，API 全部失效。
   - 应对：Demo 仅通过 `pnpm dev` 演示；部署需真实后端或 MSW 生产模式。

6. **核心状态流转逻辑脆弱性**
   - 风险：非答题行为误触发掌握度变化。
   - 应对：掌握度变更仅发生在 `POST /api/questions/:id/review`；P3 以 Vitest 覆盖 `applyReviewResult`。

7. **新增题重做闭环不完整**
   - 风险：`answer` 为占位，自动判题失效。
   - 应对：后续迭代要求录入正确答案或接入 AI 批改。

8. **变式题非 LLM 生成的演示局限**
   - 风险：静态模板缺乏「AI 实时生成」真实感。
   - 应对：当前聚焦复习闭环验证；变式题 LLM 生成列入后续迭代。

9. **动态重打标覆盖已存标签**
   - 风险：`retagQuestion` 在 `autoTagger` 命中时会覆盖 seed 或用户保存的自定义标签。
   - 应对：算法未命中时 fallback 到原标签；演示前可「重置演示」；后续可对新增题跳过动态重打标。

---

## 7. 附录

### 7.1 掌握度 (Mastery) 流转规则

实现于 `src/lib/mastery.ts`：

| 操作 | 答对 | 答错 |
|------|------|------|
| 重做原题 (`REDO`) | `mastery += 20`（上限 100） | `mastery = 0`，`errorStreak += 1` |
| 变式训练 (`VARIANT_TRAINING`) | `mastery += 30`（上限 100） | `mastery -= 10`（最低 0），`errorStreak += 1` |

**通用规则**：

- 每次复习操作 `reviewCount += 1`，更新 `updatedAt`
- 单次操作后 `mastery >= 60` 时，按艾宾浩斯间隔 `[1, 3, 7, 14, 30]` 天更新 `nextReviewAt`（基于 `reviewCount` 选间隔索引）
- 当次操作后 `mastery < 60` 时（如变式答错导致下降），**不更新** `nextReviewAt`，保留上次复习时间
- `mastery = 100` 时从「今日必刷」移除，详情页展示「长期记忆库」
- 新增错题入库：`mastery = 0`，`nextReviewAt = 当前时间`

### 7.2 核心接口契约 (API Contract)

| 接口路径 | Method | 描述 | 预期行为 |
|----------|--------|------|----------|
| `/api/questions/today` | GET | 今日必刷 | `isDueForReview` 为 true 的列表；~300ms 延迟 |
| `/api/questions/demo` | GET | 错题列表（分页） | `{ data, total, page, pageSize }`；`userId=demo-user` |
| `/api/questions` | POST | 新增错题 | `AddQuestionRequest` → `201` + 新 `Question` |
| `/api/questions/:id` | GET | 单题详情 | `Question`；不存在 `404` |
| `/api/questions/:id/variants` | POST | 获取/生成变式题 | `Variant[]`；~800ms 延迟 |
| `/api/questions/:id/review` | POST | 提交复习结果 | `{ actionType, isCorrect, variantId? }` → 更新后 `Question` + `xpEarned` |
| `/api/env/reset` | POST | 重置演示环境 | 清空 localStorage，重新注入 Seed Data |

**`/api/questions/:id/review` 请求体示例**：

```json
{
  "actionType": "VARIANT_TRAINING",
  "isCorrect": true,
  "variantId": "v4-1"
}
```

### 7.3 预置数据集 (Golden Dataset)

位于 `src/mock/seedData.ts`，共 **5 条**：

| ID | 覆盖状态 | 关键字段 | 学科/知识点 |
|----|----------|----------|-------------|
| q1 | 即将复习 | `mastery=40`，`nextReviewAt` 已过期，`xpReward=10` | 一元一次方程 |
| q2 | 连续错误 / 薄弱点预警 | `errorStreak=3`，`mastery=0`，`xpReward=15` | 现在完成时 |
| q3 | 完全掌握 | `mastery=100`，不出现在今日必刷 | 勾股定理 |
| q4 | 变式训练样本 | `mastery=20`，`errorStreak=2`，含 2 道预置变式题，`xpReward=20` | 一元一次不等式 |
| q5 | 常规复习 | `mastery=50`，`xpReward=12` | 被动语态 |

### 7.4 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|------|------|--------|------|
| `VITE_OPENAI_API_KEY` | 否 | — | OpenAI API Key |
| `VITE_OPENAI_BASE_URL` | 否 | DEV: `/api/openai/v1`；PROD: `https://api.openai.com/v1` | API 基础地址 |
| `VITE_OPENAI_MODEL` | 否 | `gpt-4o-mini` | 模型名称 |

### 7.5 术语与定义 (Glossary)

- **Seed Data**：Demo 内置结构化错题，替代真实录入流程
- **Golden Dataset**：刻意覆盖各 UI 状态的 5 条精编测试集
- **Variant**：同知识点衍生题，Demo 由 MSW 模板生成
- **Mastery**：0-100 掌握度，驱动复习算法
- **autoTagger**：基于 K12 知识图谱的关键词匹配打标
- **retagQuestion**：MSW GET 返回前的动态重打标逻辑
- **MSW**：浏览器 Service Worker 层拦截网络请求
- **isDueForReview**：`mastery < 100` 且 `nextReviewAt <= now`

### 7.6 Demo 范围外功能清单

| 功能 | 描述 | 当前状态 |
|------|------|----------|
| 相似题聚类 | Embedding 语义关联 | 未实现 |
| 考前冲刺模式 | 按考试时间生成模拟卷 | 未实现 |
| 手动标记已掌握 | 详情页一键掌握 | 未实现 |
| 编辑预置题标签 | 详情页修改已有题目标签 | 未实现 |
| 精讲笔记推送 | 薄弱点专项内容 | 未实现 |
| 变式题 LLM 实时生成 | 流式生成变式题 | 未实现（MSW 静态模板） |
| AI 流式打字机效果 | SSE 流式展示分析 | 未实现 |
| AI 答题批改 | 语义判题 | 未实现（字符串匹配） |
| 题目难度系数 | 复习算法加权因子 | 未实现 |
| 错题列表翻页 UI | 多页浏览 | 未实现（接口支持，UI 固定第 1 页） |
| 题目图片展示 | `images` 字段渲染 | 未实现 |
| Storybook / Vitest / Playwright | 工程化测试 | 未引入 |
| CI/CD 流水线 | GitHub Actions + Vercel | 未配置 |
| ReviewLog 独立模型 | 复习行为日志表 | 未实现 |
| 用户认证 / 多租户 | 登录与隔离 | 未实现 |
| IndexedDB 持久化 | 替代 localStorage | 未实现 |
| 生产环境完整 Demo | 静态部署可用 | MSW 未启用，数据层不可用 |

---

## 8. 许可证

ISC
