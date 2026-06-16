import { delay, HttpResponse, http } from "msw";
import { autoTagQuestion } from "@/lib/autoTagger";
import { applyReviewResult, isDueForReview } from "@/lib/mastery";
import { loadQuestions, resetQuestions, saveQuestions } from "@/lib/storage";
import type { AddQuestionRequest, Question, Tag, Variant } from "@/types";

/**
 * 对单道题目重新运行知识点自动打标
 * 每次 MSW 返回题目数据时调用，保证标签始终来自知识图谱算法
 */
function retagQuestion(q: Question): Question {
	const freshTags = autoTagQuestion(q.content, 3, 0.25);
	// 至少保留 1 个标签；算法未命中时 fallback 到预置标签
	const tags: Tag[] = freshTags.length > 0 ? freshTags : q.tags;
	return { ...q, tags };
}

/** 对题目列表批量重新打标 */
function retagQuestions(list: Question[]): Question[] {
	return list.map(retagQuestion);
}

let questions = loadQuestions();

function persist() {
	saveQuestions(questions);
}

function findQuestion(id: string) {
	return questions.find((q) => q.id === id);
}

const variantTemplates: Record<string, Variant[]> = {
	q1: [
		{
			id: "v1-1",
			originalQuestionId: "q1",
			content: "解方程 3x - 4 = 8，求 x 的值。",
			answer: "4",
			isPassed: false,
		},
		{
			id: "v1-2",
			originalQuestionId: "q1",
			content: "解方程 5x + 2 = 17，求 x 的值。",
			answer: "3",
			isPassed: false,
		},
	],
	q2: [
		{
			id: "v2-1",
			originalQuestionId: "q2",
			content: "She ____ (study) English for three years. 填入正确形式。",
			answer: "has studied",
			isPassed: false,
		},
	],
};

export const handlers = [
	// Demo 用户错题列表（Golden Dataset）
	http.get("/api/questions/demo", ({ request }) => {
		const url = new URL(request.url);
		const page = Number(url.searchParams.get("page")) || 1;
		const pageSize = 10;
		const userQuestions = questions.filter((q) => q.userId === "demo-user");
		const start = (page - 1) * pageSize;

		return HttpResponse.json({
			data: retagQuestions(userQuestions.slice(start, start + pageSize)),
			total: userQuestions.length,
			page,
			pageSize,
		});
	}),

	// PRD 7.2: 获取今日必刷列表（须在 :id 路由之前）
	http.get("/api/questions/today", async () => {
		const todayList = questions.filter((q) => isDueForReview(q));
		await delay(300);
		return HttpResponse.json(retagQuestions(todayList));
	}),

	http.get("/api/questions/:id", ({ params }) => {
		const question = findQuestion(params.id as string);
		if (!question) {
			return new HttpResponse(null, { status: 404 });
		}
		return HttpResponse.json(retagQuestion(question));
	}),

	// PRD 7.2: 获取/生成变式题
	http.post("/api/questions/:id/variants", async ({ params }) => {
		const question = findQuestion(params.id as string);
		if (!question) {
			return new HttpResponse(null, { status: 404 });
		}

		await delay(800);

		if (question.variants && question.variants.length > 0) {
			return HttpResponse.json(question.variants);
		}

		const generated = variantTemplates[question.id] ?? [
			{
				id: `v-${question.id}-1`,
				originalQuestionId: question.id,
				content: `【变式训练】${question.content}`,
				answer: question.answer,
				isPassed: false,
			},
		];

		question.variants = generated;
		persist();

		return HttpResponse.json(generated);
	}),

	// PRD 7.2: 提交重做/变式训练结果
	http.post("/api/questions/:id/review", async ({ params, request }) => {
		const id = params.id as string;
		const body = (await request.json()) as {
			actionType: "REDO" | "VARIANT_TRAINING";
			isCorrect: boolean;
			variantId?: string;
		};
		const { actionType, isCorrect, variantId } = body;

		const index = questions.findIndex((q) => q.id === id);
		if (index === -1) {
			return new HttpResponse(null, { status: 404 });
		}

		const question = questions[index];
		const updated = applyReviewResult(question, actionType, isCorrect);

		if (actionType === "VARIANT_TRAINING" && variantId && updated.variants) {
			updated.variants = updated.variants.map((v) =>
				v.id === variantId
					? { ...v, isPassed: isCorrect, completedAt: new Date().toISOString() }
					: v,
			);
		}

		const xpEarned = isCorrect ? (updated.xpReward ?? 10) : 0;
		questions[index] = updated;
		persist();

		await delay(500);
		return HttpResponse.json({ ...updated, xpEarned });
	}),

	// PRD 7.2: 重置演示环境
	http.post("/api/env/reset", () => {
		questions = resetQuestions();
		return HttpResponse.json({ success: true });
	}),

	// 新增错题（来自 AI 分析结果）
	http.post("/api/questions", async ({ request }) => {
		const body = (await request.json()) as AddQuestionRequest;
		const { content, userAnswer, analyzeResult } = body;

		if (!content?.trim()) {
			return new HttpResponse(JSON.stringify({ error: "题目内容不能为空" }), {
				status: 400,
				headers: { "Content-Type": "application/json" },
			});
		}

		const now = new Date().toISOString();
		const newQuestion: Question = {
			id: crypto.randomUUID(),
			userId: "demo-user",
			content: content.trim(),
			userAnswer: userAnswer.trim() || "（未填写）",
			answer: "（待补充）", // 用户上传时尚未填正确答案，设为占位
			tags: analyzeResult.tags,
			errorType: analyzeResult.errorType,
			aiAnalysis: analyzeResult.aiAnalysis,
			mastery: 0,
			nextReviewAt: now,
			reviewCount: 0,
			errorStreak: 0,
			variants: [],
			xpReward: 10,
			createdAt: now,
			updatedAt: now,
		};

		questions.unshift(newQuestion);
		persist();

		return HttpResponse.json(newQuestion, { status: 201 });
	}),
];
