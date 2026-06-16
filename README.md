# AI 错题本

面向 K12 场景的 AI 错题本 Demo，聚焦「多维归纳」与「智能推送」。学生在长期学习中积累的错题，通过 AI 打标、错因分析与个性化复习计划，从「只存不练」升级为「主动陪练」。

本项目为**演示环境**：内置 Golden Dataset 预置题库，同时支持**手动新增错题**；复习进度与新增题目均持久化在浏览器 `localStorage` 中，开箱即可体验完整复习闭环。

## 核心功能

- **今日必刷**：首页展示到期复习题目，基于掌握度与艾宾浩斯复习时间筛选
- **错题本列表**：结构化展示初中数学 / 初中英语错题，含知识点标签与掌握度进度
- **新增错题**：粘贴题干与错误答案，AI 自动分析知识点、错因与诊断报告，确认后写入复习队列
- **错题详情**：默认遮挡正确答案与 AI 解析，支持「尝试重做」
- **变式训练**：同知识点举一反三，验证是否真正掌握
- **薄弱点预警**：连续错误 ≥ 3 次时触发专项突破提示
- **掌握度流转**：重做答对 +20、变式答对 +30、答错重置或 -10
- **游戏化反馈**：答对时触发 XP 动效与撒花效果
- **重置演示**：一键恢复预置数据，清除本地复习进度与新增题目

## 新增错题

顶部导航栏点击「**＋ 新增错题**」，打开录入弹窗，流程如下：

1. **填写题目**：粘贴题干（必填），可选填写你的错误答案与科目（中学数学 / 中学英语）
2. **AI 自动分析**：点击「🤖 AI 自动分析知识点与错因」，返回科目、错因分类、知识点标签与诊断报告
3. **人工校对**：分析结果均可编辑——调整错因（概念模糊 / 计算失误 / 审题不清）、增删改知识点标签（含难度 L1/L2、置信度）
4. **保存并开始复习**：确认后调用 `POST /api/questions` 写入题库，`mastery` 初始为 0、`nextReviewAt` 设为当前时间，立即进入今日必刷队列

### AI 分析引擎

分析逻辑位于 `src/lib/llm.ts`，按以下优先级执行：

| 优先级 | 模式 | 触发条件 | 说明 |
|--------|------|----------|------|
| 1 | **OpenAI LLM** | 已配置 `VITE_OPENAI_API_KEY` | 调用 `gpt-4o-mini`，`response_format: json_object`，返回结构化 JSON |
| 2 | **本地 Fallback** | 未配置 Key，或 OpenAI 调用失败 | 使用 `autoTagger` 基于 K12 知识图谱关键词匹配打标 |
| 3 | **兜底标签** | LLM 与本地算法均未命中 | 自动生成「综合练习」标签，保证界面始终有可编辑的知识点 |

**补充说明：**

- 新增错题的 AI 分析在**前端直接发起**（`src/lib/llm.ts`），不经过 MSW
- 保存题目由 MSW Mock API 持久化到 `localStorage`
- 分析时会传入用户选择的科目作为 `subjectHint`，提升本地打标准确率
- 开发环境下 OpenAI 请求通过 Vite 代理 `/api/openai` 转发，避免浏览器 CORS 限制

```
用户输入题干
    ↓
OpenAI gpt-4o-mini（已配置 Key）
    ↓ 失败 / 未配置
本地 autoTagger（知识图谱关键词匹配）
    ↓ 仍无标签
兜底「综合练习」标签
    ↓
用户校对 → POST /api/questions → localStorage
```

## 技术栈

| 模块 | 技术 |
|------|------|
| 框架 | React 19 + TypeScript + Vite |
| 路由 | React Router |
| 状态管理 | Zustand（UI 状态）+ TanStack Query（服务端数据） |
| Mock 数据层 | MSW (Mock Service Worker) |
| AI 打标 | OpenAI API（gpt-4o-mini）+ 本地知识图谱关键词算法 |
| 样式 | Tailwind CSS v4 |
| 代码质量 | Biome |

## 环境要求

- Node.js 18+
- pnpm 11+

## 快速开始

```bash
# 安装依赖
pnpm install

# （可选）配置 OpenAI API Key
cp .env.example .env
# 编辑 .env，填入 VITE_OPENAI_API_KEY（见下方「环境变量」）

# 启动开发服务器（默认 http://localhost:3000）
pnpm dev
```

首次克隆仓库后，MSW Service Worker 已包含在 `public/mockServiceWorker.js` 中，无需额外初始化。

未配置 API Key 时，新增错题仍可正常使用，AI 分析将自动降级为本地关键词算法。

## 环境变量

在项目根目录创建 `.env` 文件（参考 `.env.example`）：

| 变量 | 必填 | 默认值 | 说明 |
|------|------|--------|------|
| `VITE_OPENAI_API_KEY` | 否 | — | OpenAI API Key，[控制台获取](https://platform.openai.com/api-keys) |
| `VITE_OPENAI_BASE_URL` | 否 | 开发环境 `/api/openai/v1` | API 基础地址；开发环境走 Vite 代理，生产环境直连 `https://api.openai.com/v1` |
| `VITE_OPENAI_MODEL` | 否 | `gpt-4o-mini` | 使用的模型 |

> Vite 要求前端可读的环境变量必须以 `VITE_` 前缀命名。

### 开发代理

`vite.config.ts` 已配置 OpenAI 代理，开发时无需额外设置：

```
浏览器  →  /api/openai/v1/chat/completions
         →  Vite Dev Server 代理
         →  https://api.openai.com/v1/chat/completions
```

## 常用命令

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 构建生产产物至 `dist/` |
| `pnpm preview` | 预览生产构建 |
| `pnpm lint` | 代码检查（Biome） |
| `pnpm format` | 代码格式化（Biome） |

## 演示流程

1. 打开首页，查看「今日必刷」卡片与薄弱点预警
2. 点击顶部「＋ 新增错题」，粘贴一道错题并体验 AI 分析与保存
3. 在「错题本」列表中查看新增题目及知识点标签
4. 点击「开始复习」进入错题详情
5. 点击「开始重做」，独立思考后提交答案
6. 答对后查看解析，掌握度提升并触发 XP 动效
7. 尝试「变式训练」完成举一反三
8. 需要恢复初始状态时，点击右上角「重置演示」

> 复习进度与新增题目保存在浏览器 `localStorage`（键名 `aqb-questions`）中。若看到旧数据，请点击「重置演示」加载最新预置题库。

## 项目结构

```
src/
├── components/
│   ├── home/              # 首页卡片（今日必刷、薄弱点预警）
│   ├── layout/            # 应用布局（导航、新增错题入口）
│   ├── question/          # 错题相关组件（卡片、重做面板、变式训练等）
│   └── ui/                # 通用 UI（AddQuestionModal、XpToast、ResetDemoButton）
├── hooks/
│   ├── useQuestions.ts    # TanStack Query 数据钩子
│   └── useAddQuestion.ts  # 新增错题表单、AI 分析状态与保存逻辑
├── lib/
│   ├── api.ts             # API 请求封装
│   ├── llm.ts             # AI 分析（OpenAI 优先 + 本地 fallback + 标签兜底）
│   ├── autoTagger.ts      # 知识图谱关键词打标算法
│   ├── knowledgeGraph.ts  # K12 预置知识图谱数据
│   ├── mastery.ts         # 掌握度与艾宾浩斯算法
│   └── storage.ts         # localStorage 持久化
├── mock/                  # MSW 拦截器与预置数据
├── pages/                 # 页面（首页、错题列表、错题详情）
├── store/                 # Zustand 全局状态
└── types/                 # TypeScript 类型定义
```

## Mock API

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/questions/today` | GET | 获取今日必刷列表 |
| `/api/questions/demo` | GET | 获取 Demo 用户错题（分页） |
| `/api/questions` | POST | 新增错题（写入 AI 分析结果） |
| `/api/questions/:id` | GET | 获取单道错题详情 |
| `/api/questions/:id/variants` | POST | 获取 / 生成变式题 |
| `/api/questions/:id/review` | POST | 提交重做 / 变式训练结果 |
| `/api/env/reset` | POST | 重置演示环境 |

### 新增错题请求体

```json
{
  "content": "解方程 2x + 5 = 13，求 x 的值。",
  "userAnswer": "9",
  "analyzeResult": {
    "subject": "中学数学",
    "errorType": "CALCULATION",
    "tags": [
      {
        "name": "一元一次方程",
        "level": 1,
        "confidence": 0.85,
        "subject": "中学数学",
        "topic": "方程与不等式"
      }
    ],
    "aiAnalysis": "学生在移项或系数化简时出现计算失误，建议逐步验算并养成代入检验的习惯。"
  }
}
```

保存成功后返回 `201`，新题目 `mastery: 0`、`nextReviewAt` 为当前时间，立即出现在今日必刷列表。

## 预置数据说明

Golden Dataset（`src/mock/seedData.ts`）刻意覆盖多种演示状态：

- 即将复习（`mastery < 60`，`nextReviewAt` 已过期）
- 连续错误（`errorStreak >= 3`，触发薄弱点预警）
- 完全掌握（`mastery = 100`，不出现在今日必刷）
- 变式训练样本（含预置变式题）

内容领域限定为**初中数学**与**初中英语**典型易错点。预置题目在每次 API 返回时经 `autoTagger` 重新打标，保证标签与知识图谱算法一致。

## 掌握度流转规则

| 操作 | 答对 | 答错 |
|------|------|------|
| 重做原题 | mastery + 20 | mastery 归零，errorStreak + 1 |
| 变式训练 | mastery + 30 | mastery - 10（最低 0） |

当 mastery ≥ 60 时，根据艾宾浩斯曲线更新 `nextReviewAt`；mastery 达到 100 后从今日必刷列表移除。

## 许可证

ISC
