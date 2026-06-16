/**
 * AI 知识点自动打标算法
 *
 * 基于预置 K12 知识图谱，对题目文本进行关键词匹配与置信度打分，
 * 提取 1-3 个核心知识点，返回 Tag[] 结构。
 *
 * 实际 Demo 中不调用真实 LLM，
 * 仅用于展示"知识点多级分类展示"的 UI 效果。
 */

import type { Tag } from "@/types";
import { KNOWLEDGE_GRAPH } from "./knowledgeGraph";

// ---------------------------------------------------------------------------
// 内部类型
// ---------------------------------------------------------------------------

interface TaggedPoint {
	name: string;
	level: number;
	confidence: number;
	subject: string; // "中学数学" | "中学英语"
	topic: string; // 二级分类名，如 "方程与不等式"
}

// ---------------------------------------------------------------------------
// 置信度打分
// ---------------------------------------------------------------------------

function scorePoint(text: string, patterns: readonly string[]): number {
	const lower = text.toLowerCase();
	let hits = 0;

	for (const p of patterns) {
		// 关键词本身（大小写不敏感）
		if (lower.includes(p.toLowerCase())) hits++;
		// 额外加成：匹配"解方程"、"方程的解"这类完整词组
		// （已在 patterns 里，但再加一层精确匹配奖励）
		const exact = new RegExp(`\\b${p.toLowerCase()}\\b`).test(lower);
		if (exact) hits += 0.3;
	}

	if (hits === 0) return 0;
	// 基准 0.5，每额外命中 +0.12，上限 1.0
	return Math.min(1.0, 0.5 + hits * 0.12);
}

// ---------------------------------------------------------------------------
// 科目预判（用于优先扫描对应子图）
// ---------------------------------------------------------------------------

const SUBJECT_SIGNALS = {
	中学数学: [
		"数学",
		"方程",
		"不等式",
		"函数",
		"几何",
		"三角形",
		"四边形",
		"圆",
		"勾股定理",
		"线段",
		"角度",
		"面积",
		"体积",
		"坐标",
		"解",
		"运算",
		"通分",
		"约分",
		"根号",
		"平方",
		"立方",
		"平行",
		"垂直",
		"全等",
		"相似",
		"概率",
		"统计",
		"平均数",
		"正比例",
		"反比例",
		"一次函数",
		"二次函数",
	],
	中学英语: [
		"英语",
		"动词",
		"名词",
		"形容词",
		"副词",
		"冠词",
		"代词",
		"介词",
		"连词",
		"词形",
		"时态",
		"语态",
		"从句",
		"宾语从句",
		"状语从句",
		"定语从句",
		"虚拟语气",
		"倒装",
		"非谓语",
		"现在时",
		"过去时",
		"将来时",
		"完成时",
		"进行时",
		"write",
		"read",
		"speak",
		"listen",
		"study",
		"live",
		"填空",
		"句型",
		"句子",
		"短文",
		"完形",
		"阅读",
		"一般现在时",
		"一般过去时",
		"一般将来时",
		"现在完成时",
		"过去完成时",
		"现在进行时",
	],
} as const;

/**
 * 预判题目所属科目
 * 返回分数最高者；两者相近时取两者（题目可能跨学科）
 */
function detectSubject(text: string): Set<string> {
	const lower = text.toLowerCase();
	const scores: Record<string, number> = {
		中学数学: 0,
		中学英语: 0,
	};

	for (const [subject, signals] of Object.entries(SUBJECT_SIGNALS)) {
		for (const sig of signals) {
			if (lower.includes(sig.toLowerCase())) scores[subject] += 1;
		}
	}

	const detected = new Set<string>();
	const top = Math.max(...Object.values(scores));
	if (top === 0) return detected;

	for (const [subject, score] of Object.entries(scores)) {
		if (score >= top * 0.6) detected.add(subject);
	}

	return detected;
}

// ---------------------------------------------------------------------------
// 核心打标函数
// ---------------------------------------------------------------------------

/**
 * 对一道题目进行知识点自动打标
 *
 * @param questionText 题目文本（题干）
 * @param maxTags 最多返回多少个标签，默认 3
 * @param minConfidence 最低置信度阈值，默认 0.30
 * @returns 按 confidence 降序排列的 Tag[]
 */
export function autoTagQuestion(
	questionText: string,
	maxTags = 3,
	minConfidence = 0.3,
	subjectHint?: string,
): Tag[] {
	// 1. 预判科目（用户选择的科目作为 fallback）
	const subjects = detectSubject(questionText);
	if (subjects.size === 0 && subjectHint) {
		subjects.add(subjectHint);
	}
	if (subjects.size === 0) return [];

	// 2. 扫描匹配
	const candidates: TaggedPoint[] = [];

	for (const subject of KNOWLEDGE_GRAPH.subjects) {
		if (!subjects.has(subject.category)) continue;

		for (const topic of subject.topics) {
			for (const point of topic.points) {
				const confidence = scorePoint(questionText, point.patterns);
				if (confidence >= minConfidence) {
					candidates.push({
						name: point.name,
						level: point.level,
						confidence: Math.round(confidence * 100) / 100,
						subject: subject.category,
						topic: topic.name,
					});
				}
			}
		}
	}

	// 3. 排序取前 N
	candidates.sort((a, b) => b.confidence - a.confidence);
	const top = candidates.slice(0, maxTags);

	// 4. 降序排列后返回 Tag[]，携带 subject + topic 供前端多级展示
	return top.map((c) => ({
		name: c.name,
		level: c.level,
		confidence: c.confidence,
		subject: c.subject,
		topic: c.topic,
	}));
}

/**
 * 重新生成某道题的全部元信息（tags + errorType）
 * Demo 环境专用：对预置题目运行 autoTag，补全缺失标签
 *
 * @param existingTags 现有静态标签（用于 fallback）
 * @param errorType 用户当前的错因（用于 fallback）
 */
export function enrichQuestionMeta(
	questionText: string,
	existingTags: Tag[],
	errorType: string,
): {
	tags: Tag[];
	errorType: "CONCEPT" | "CALCULATION" | "CARELESS";
} {
	const newTags = autoTagQuestion(questionText, 3, 0.25);

	// 如果 autoTag 命中不足 1 个，降级使用静态预置标签
	const tags = newTags.length > 0 ? newTags : existingTags;

	// errorType 暂用静态预置（未来可由 LLM 推断）
	const validErrorTypes = ["CONCEPT", "CALCULATION", "CARELESS"] as const;
	const inferred = validErrorTypes.includes(
		errorType as (typeof validErrorTypes)[number],
	)
		? (errorType as (typeof validErrorTypes)[number])
		: "CONCEPT";

	return { tags, errorType: inferred };
}
