export interface Tag {
	name: string;
	level: number;
	confidence: number;
	/** 一级分类：中学数学 / 中学英语 */
	subject?: string;
	/** 二级分类：方程与不等式 / 词法 / 函数 等 */
	topic?: string;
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
	mastery: number;
	nextReviewAt: string;
	reviewCount: number;
	errorStreak: number;
	variants?: Variant[];
	xpReward?: number;
	createdAt: string;
	updatedAt: string;
}

// ---------------------------------------------------------------------------
// AI 分析结果（新增错题流程）
// ---------------------------------------------------------------------------

export interface AnalyzeResult {
	subject: "中学数学" | "中学英语";
	errorType: ErrorReason;
	tags: Tag[];
	aiAnalysis: string;
}

// ---------------------------------------------------------------------------
// 新增错题请求体
// ---------------------------------------------------------------------------

export interface AddQuestionRequest {
	/** 题目内容（题干文本） */
	content: string;
	/** 用户填写的错误答案 */
	userAnswer: string;
	/** AI 分析结果 */
	analyzeResult: AnalyzeResult;
}
