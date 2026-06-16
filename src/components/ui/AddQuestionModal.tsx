import { useEffect, useRef } from "react";
import { useAddQuestion } from "@/hooks/useAddQuestion";
import type { ErrorReason, Tag } from "@/types";

interface AddQuestionModalProps {
	open: boolean;
	onClose: () => void;
}

const ERROR_TYPE_OPTIONS: { value: ErrorReason; label: string }[] = [
	{ value: "CONCEPT", label: "概念模糊" },
	{ value: "CALCULATION", label: "计算失误" },
	{ value: "CARELESS", label: "审题不清" },
];

function TagEditor({
	tags,
	onChange,
}: {
	tags: Tag[];
	onChange: (tags: Tag[]) => void;
}) {
	const updateTag = (
		index: number,
		field: keyof Tag,
		value: string | number,
	) => {
		const next = tags.map((t, i) =>
			i === index ? { ...t, [field]: value } : t,
		);
		onChange(next);
	};

	const removeTag = (index: number) => {
		onChange(tags.filter((_, i) => i !== index));
	};

	return (
		<div className="space-y-3">
			<div className="flex items-center justify-between">
				<span className="text-sm font-medium text-slate-700">知识点标签</span>
				<button
					type="button"
					onClick={() =>
						onChange([
							...tags,
							{
								name: "",
								level: 1,
								confidence: 0.8,
								subject: "中学数学",
								topic: "",
							},
						])
					}
					className="text-xs text-indigo-600 hover:text-indigo-800"
				>
					+ 添加标签
				</button>
			</div>

			{tags.length === 0 && (
				<p className="text-sm text-slate-400">
					当前暂无标签（AI 分析后可自动填充）
				</p>
			)}

			{tags.map((tag, i) => (
				<div
					key={i}
					className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
				>
					{/* 科目 */}
					<select
						value={tag.subject ?? "中学数学"}
						onChange={(e) => updateTag(i, "subject", e.target.value)}
						className="rounded border border-slate-200 px-2 py-1 text-xs"
					>
						<option>中学数学</option>
						<option>中学英语</option>
					</select>

					{/* 二级分类 */}
					<input
						value={tag.topic ?? ""}
						onChange={(e) => updateTag(i, "topic", e.target.value)}
						placeholder="二级分类（可选）"
						className="w-28 rounded border border-slate-200 px-2 py-1 text-xs"
					/>

					{/* 知识点名 */}
					<input
						value={tag.name}
						onChange={(e) => updateTag(i, "name", e.target.value)}
						placeholder="知识点名称"
						className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs"
					/>

					{/* 难度 */}
					<select
						value={tag.level}
						onChange={(e) => updateTag(i, "level", Number(e.target.value))}
						className="rounded border border-slate-200 px-2 py-1 text-xs"
					>
						<option value={1}>L1 基础</option>
						<option value={2}>L2 进阶</option>
					</select>

					{/* 置信度 */}
					<input
						type="number"
						min={0}
						max={100}
						value={Math.round((tag.confidence ?? 0) * 100)}
						onChange={(e) =>
							updateTag(
								i,
								"confidence",
								Math.max(0, Math.min(100, Number(e.target.value))) / 100,
							)
						}
						className="w-16 rounded border border-slate-200 px-2 py-1 text-xs"
					/>
					<span className="text-xs text-slate-400">%</span>

					{/* 删除 */}
					<button
						type="button"
						onClick={() => removeTag(i)}
						className="text-rose-400 hover:text-rose-600"
						title="删除标签"
					>
						✕
					</button>
				</div>
			))}
		</div>
	);
}

export function AddQuestionModal({ open, onClose }: AddQuestionModalProps) {
	const hook = useAddQuestion();
	const wasOpenRef = useRef(false);

	// ESC 关闭
	useEffect(() => {
		if (!open) return;
		const handler = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
		};
		document.addEventListener("keydown", handler);
		return () => document.removeEventListener("keydown", handler);
	}, [open, onClose]);

	// 仅在弹窗从打开变为关闭时重置，避免分析完成后状态被意外清空
	useEffect(() => {
		if (wasOpenRef.current && !open) {
			hook.reset();
		}
		wasOpenRef.current = open;
	}, [open, hook.reset]);

	if (!open) return null;

	const canAnalyze =
		hook.content.trim().length > 0 && hook.analyzeState !== "analyzing";

	const handleClose = () => {
		if (hook.analyzeState === "analyzing") {
			hook.reset();
		}
		onClose();
	};

	const handleSave = async () => {
		try {
			await hook.confirmAndSave();
			hook.reset();
			onClose();
		} catch {
			// saveError 已在 hook 中展示
		}
	};

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center p-4"
			style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
			onClick={(e) => {
				if (e.target === e.currentTarget) handleClose();
			}}
		>
			<div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl">
				{/* Header */}
				<div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
					<div>
						<h2 className="text-lg font-bold text-slate-900">新增错题</h2>
						<p className="mt-0.5 text-xs text-slate-400">
							AI 自动分析知识点与错因 · 保存后进入复习队列
						</p>
					</div>
					<button
						type="button"
						onClick={handleClose}
						className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
					>
						✕
					</button>
				</div>

				{/* Body */}
				<div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
					{/* 题目内容 */}
					<div>
						<label className="mb-1.5 block text-sm font-medium text-slate-700">
							题目内容
							<span className="ml-1 text-rose-500">*</span>
						</label>
						<textarea
							value={hook.content}
							onChange={(e) => hook.setContent(e.target.value)}
							placeholder="粘贴错题内容，如：解方程 2x + 5 = 13，求 x 的值。"
							rows={4}
							disabled={hook.analyzeState === "analyzing"}
							className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
						/>
					</div>

					{/* 错误答案 + 科目 */}
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="mb-1.5 block text-sm font-medium text-slate-700">
								你的错误答案
							</label>
							<input
								type="text"
								value={hook.userAnswer}
								onChange={(e) => hook.setUserAnswer(e.target.value)}
								placeholder="如：9"
								disabled={hook.analyzeState === "analyzing"}
								className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
							/>
						</div>
						<div>
							<label className="mb-1.5 block text-sm font-medium text-slate-700">
								科目
							</label>
							<select
								value={hook.selectedSubject}
								onChange={(e) =>
									hook.setSelectedSubject(
										e.target.value as "中学数学" | "中学英语",
									)
								}
								disabled={hook.analyzeState === "analyzing"}
								className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
							>
								<option>中学数学</option>
								<option>中学英语</option>
							</select>
						</div>
					</div>

					{/* AI 分析区域 */}
					{hook.analyzeState === "idle" && (
						<button
							type="button"
							onClick={hook.runAnalyze}
							disabled={!canAnalyze}
							className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
						>
							🤖 AI 自动分析知识点与错因
						</button>
					)}

					{hook.analyzeState === "analyzing" && (
						<div className="flex flex-col items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 py-6">
							<div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
							<p className="text-sm text-indigo-700">
								AI 正在分析题目知识点与错因...
							</p>
							<button
								type="button"
								onClick={hook.reset}
								className="text-xs text-indigo-400 underline hover:text-indigo-600"
							>
								取消
							</button>
						</div>
					)}

					{hook.analyzeState === "error" && (
						<div className="space-y-3">
							<div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4">
								<span className="mt-0.5 shrink-0 text-rose-500">⚠️</span>
								<div>
									<p className="text-sm font-medium text-rose-800">分析失败</p>
									<p className="mt-1 text-xs text-rose-600">
										{hook.analyzeError}
									</p>
								</div>
							</div>
							<button
								type="button"
								onClick={hook.runAnalyze}
								className="w-full rounded-xl border border-indigo-300 bg-indigo-50 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
							>
								重试
							</button>
						</div>
					)}

					{hook.analyzeState === "done" && hook.analyzeResult && (
						<div className="space-y-5">
							{/* 分隔线 */}
							<div className="flex items-center gap-3">
								<div className="h-px flex-1 bg-slate-200" />
								<span className="text-xs font-medium text-slate-400">
									AI 分析结果 · 可编辑
								</span>
								<div className="h-px flex-1 bg-slate-200" />
							</div>

							{/* 科目 + 错因 */}
							<div className="grid grid-cols-2 gap-4">
								<div>
									<span className="mb-1.5 block text-xs text-slate-500">
										科目
									</span>
									<div className="flex items-center gap-2">
										<span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
											{hook.selectedSubject}
										</span>
									</div>
								</div>
								<div>
									<label className="mb-1.5 block text-xs text-slate-500">
										错因分类
									</label>
									<select
										value={hook.editedErrorType}
										onChange={(e) =>
											hook.setEditedErrorType(e.target.value as ErrorReason)
										}
										className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
									>
										{ERROR_TYPE_OPTIONS.map((opt) => (
											<option key={opt.value} value={opt.value}>
												{opt.label}
											</option>
										))}
									</select>
								</div>
							</div>

							{/* 知识点标签编辑器 */}
							<TagEditor tags={hook.editedTags} onChange={hook.setEditedTags} />

							{/* AI 诊断报告 */}
							<div>
								<label className="mb-1.5 block text-sm font-medium text-slate-700">
									AI 诊断报告
								</label>
								<div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-800">
									{hook.analyzeResult.aiAnalysis}
								</div>
							</div>

							{/* 保存失败提示 */}
							{hook.saveError && (
								<div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
									保存失败：{hook.saveError}
								</div>
							)}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
					<button
						type="button"
						onClick={handleClose}
						className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
					>
						取消
					</button>
					{hook.analyzeState === "done" && (
						<button
							type="button"
							onClick={handleSave}
							disabled={hook.isSaving}
							className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
						>
							{hook.isSaving ? (
								<>
									<div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
									保存中...
								</>
							) : (
								<>💾 保存并开始复习</>
							)}
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
