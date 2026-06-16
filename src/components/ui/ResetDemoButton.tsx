import { useResetDemo } from "@/hooks/useQuestions";

export function ResetDemoButton() {
	const reset = useResetDemo();

	return (
		<button
			type="button"
			onClick={() => {
				if (window.confirm("确定重置演示环境？所有掌握度将恢复初始状态。")) {
					reset.mutate();
				}
			}}
			disabled={reset.isPending}
			className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
		>
			{reset.isPending ? "重置中..." : "重置演示"}
		</button>
	);
}
