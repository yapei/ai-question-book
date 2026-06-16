import type { Tag } from "@/types";

interface TagListProps {
	tags: Tag[];
}

const SUBJECT_ICON: Record<string, string> = {
	中学数学: "🧮",
	中学英语: "📝",
};

/**
 * 多级分类展示
 *
 * 结构示例：
 *   🧮 中学数学
 *     方程与不等式 · 一元一次方程   L1  92%
 *     方程与不等式 · 移项运算       L1  85%
 *   📝 中学英语
 *     语法 · 现在完成时             L2  95%
 */
export function TagList({ tags }: TagListProps) {
	if (tags.length === 0) return null;

	// 按 subject 分组，保持原顺序
	const groups = new Map<string, Tag[]>();
	for (const tag of tags) {
		const key = tag.subject ?? "其他";
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key)?.push(tag);
	}

	return (
		<div className="space-y-2">
			{Array.from(groups.entries()).map(([subject, groupTags]) => (
				<div key={subject}>
					{/* 科目标题 */}
					<div className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-500">
						<span>{SUBJECT_ICON[subject] ?? "📖"}</span>
						<span>{subject}</span>
					</div>

					{/* 知识点标签行 */}
					<div className="flex flex-wrap gap-2">
						{groupTags.map((tag) => (
							<span
								key={tag.name}
								className="inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs text-indigo-700"
								title={`置信度 ${Math.round(tag.confidence * 100)}%`}
							>
								{/* 二级分类 · 三级知识节点 */}
								<span className="font-medium">
									{tag.topic && (
										<span className="text-indigo-400">{tag.topic} · </span>
									)}
									{tag.name}
								</span>

								{/* 分隔 */}
								<span className="text-indigo-200">|</span>

								{/* 级别 */}
								<span className="rounded bg-indigo-100 px-1 text-[10px] font-semibold text-indigo-600">
									L{tag.level}
								</span>

								{/* 置信度 */}
								<span className="text-indigo-400">
									{Math.round(tag.confidence * 100)}%
								</span>
							</span>
						))}
					</div>
				</div>
			))}
		</div>
	);
}
