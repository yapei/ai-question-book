/**
 * AI 知识点自动打标 — LLM 层
 *
 * 优先调用 OpenAI API（gpt-4o-mini），
 * 若未配置 API Key 或调用失败则 fallback 到本地关键词算法（knowledgeGraph）。
 */

import type { AnalyzeResult, ErrorReason, Tag } from "@/types";
import { autoTagQuestion } from "./autoTagger";

// ---------------------------------------------------------------------------
// 环境变量
// ---------------------------------------------------------------------------

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
const BASE_URL =
	(import.meta.env.VITE_OPENAI_BASE_URL as string | undefined) ??
	(import.meta.env.DEV ? "/api/openai/v1" : "https://api.openai.com/v1");
const MODEL =
	(import.meta.env.VITE_OPENAI_MODEL as string | undefined) ?? "gpt-4o-mini";

export const isLLMConfigured = Boolean(API_KEY?.trim());

type Subject = AnalyzeResult["subject"];

export interface AnalyzeOptions {
	signal?: AbortSignal;
	subjectHint?: Subject;
}

// ---------------------------------------------------------------------------
// Prompt 模板
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `你是一位专业的中学数学/英语教师，擅长分析学生的错题并归纳知识点。
请根据学生提交的错题内容，进行以下分析并返回 JSON：

1. **subject**：判断科目，只能是 "中学数学" 或 "中学英语"
2. **errorType**：判断错因，只能是 "CONCEPT"（概念模糊）、"CALCULATION"（计算失误）、"CARELESS"（审题不清）三者之一
3. **tags**：识别涉及的知识点，返回 1~3 个标签，每个标签包含：
   - name：知识点名称（如"一元一次方程"、"现在完成时"）
   - level：难度等级（1=基础，2=进阶），根据学段和题目难度判断
   - subject：所属科目
   - topic：二级分类（如"方程与不等式"、"词法"、"函数"等）
   - confidence：对本次判断的确信程度，0.0~1.0，估算给出
4. **aiAnalysis**：一段简短的中文诊断报告（50~100字），说明错误原因和改进建议

请直接返回 JSON 对象，不要包含 markdown 代码块，不要解释。`;

const USER_PROMPT = (content: string, subjectHint?: Subject) => {
	const hint = subjectHint ? `\n用户选择的科目：${subjectHint}` : "";
	return `请分析以下错题：\n${content}${hint}`;
};

// ---------------------------------------------------------------------------
// 结果规范化
// ---------------------------------------------------------------------------

const VALID_ERROR_TYPES: ErrorReason[] = ["CONCEPT", "CALCULATION", "CARELESS"];
const VALID_SUBJECTS: Subject[] = ["中学数学", "中学英语"];

function normalizeTags(raw: unknown, defaultSubject: Subject): Tag[] {
	if (!Array.isArray(raw)) return [];
	return raw
		.map((t) => ({
			name: String(t?.name ?? "").trim(),
			level: Number(t?.level ?? 1),
			confidence: Math.max(0, Math.min(1, Number(t?.confidence ?? 0.5))),
			subject: VALID_SUBJECTS.includes(String(t?.subject ?? "") as Subject)
				? (String(t?.subject) as Subject)
				: defaultSubject,
			topic: String(t?.topic ?? ""),
		}))
		.filter((t) => t.name.length > 0);
}

function ensureTags(content: string, tags: Tag[], subject: Subject): Tag[] {
	if (tags.length > 0) return tags;

	const local = autoTagQuestion(content, 3, 0.2, subject);
	if (local.length > 0) return local;

	return [
		{
			name: "综合练习",
			level: 1,
			confidence: 0.3,
			subject,
			topic: "其他",
		},
	];
}

function buildLocalAnalyzeResult(
	content: string,
	subjectHint?: Subject,
): AnalyzeResult {
	const subject = subjectHint ?? detectSubjectFromTags(content) ?? "中学数学";
	const tags = ensureTags(
		content,
		autoTagQuestion(content, 3, 0.2, subject),
		subject,
	);

	return {
		subject,
		errorType: "CONCEPT",
		tags,
		aiAnalysis:
			"（本地算法分析）在本地知识图谱中检索到相关知识点，建议结合教材系统复习。",
	};
}

function detectSubjectFromTags(content: string): Subject | undefined {
	const tags = autoTagQuestion(content, 1, 0.2);
	const subject = tags[0]?.subject;
	return VALID_SUBJECTS.includes(subject as Subject)
		? (subject as Subject)
		: undefined;
}

function normalizeAnalyzeResult(
	parsed: Partial<AnalyzeResult>,
	content: string,
	subjectHint?: Subject,
): AnalyzeResult {
	const subject = VALID_SUBJECTS.includes(
		String(parsed.subject ?? "") as Subject,
	)
		? (parsed.subject as Subject)
		: (subjectHint ?? "中学数学");

	const errorType = VALID_ERROR_TYPES.includes(
		String(parsed.errorType ?? "") as ErrorReason,
	)
		? (parsed.errorType as ErrorReason)
		: "CONCEPT";

	const tags = ensureTags(
		content,
		normalizeTags(parsed.tags, subject),
		subject,
	);

	return {
		subject,
		errorType,
		tags,
		aiAnalysis: String(
			parsed.aiAnalysis ?? "AI 分析完成，建议查看解析并复习相关知识点。",
		),
	};
}

// ---------------------------------------------------------------------------
// OpenAI 调用
// ---------------------------------------------------------------------------

async function callOpenAI(
	content: string,
	signal: AbortSignal,
	subjectHint?: Subject,
): Promise<AnalyzeResult> {
	const response = await fetch(`${BASE_URL}/chat/completions`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${API_KEY}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			model: MODEL,
			messages: [
				{ role: "system", content: SYSTEM_PROMPT },
				{ role: "user", content: USER_PROMPT(content, subjectHint) },
			],
			temperature: 0.3,
			max_tokens: 1024,
			response_format: { type: "json_object" },
		}),
		signal,
	});

	if (!response.ok) {
		const text = await response.text().catch(() => "unknown error");
		throw new Error(`OpenAI API 错误: ${response.status} — ${text}`);
	}

	const json = (await response.json()) as {
		choices: Array<{ message: { content: string } }>;
	};

	const raw = json.choices[0]?.message?.content?.trim() ?? "{}";
	const cleaned = raw
		.replace(/^```(?:json)?\n?/, "")
		.replace(/\n?```$/, "")
		.trim();

	let parsed: Partial<AnalyzeResult>;
	try {
		parsed = JSON.parse(cleaned);
	} catch {
		throw new Error(
			`LLM 返回格式错误，无法解析 JSON：${cleaned.slice(0, 100)}`,
		);
	}

	return normalizeAnalyzeResult(parsed, content, subjectHint);
}

// ---------------------------------------------------------------------------
// 主入口：AI 知识点自动打标
// ---------------------------------------------------------------------------

export async function analyzeQuestion(
	content: string,
	options?: AnalyzeOptions,
): Promise<AnalyzeResult> {
	const signal = options?.signal ?? new AbortController().signal;
	const subjectHint = options?.subjectHint;

	if (!isLLMConfigured) {
		console.info(
			"[AI Tagging] 未配置 VITE_OPENAI_API_KEY，使用本地关键词算法 fallback",
		);
		return buildLocalAnalyzeResult(content, subjectHint);
	}

	try {
		return await callOpenAI(content, signal, subjectHint);
	} catch (err) {
		if ((err as Error).name === "AbortError") throw err;
		console.warn("[AI Tagging] OpenAI 调用失败，降级为本地算法", err);
		return buildLocalAnalyzeResult(content, subjectHint);
	}
}
