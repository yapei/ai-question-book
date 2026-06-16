import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AddQuestionModal } from "@/components/ui/AddQuestionModal";
import { ResetDemoButton } from "@/components/ui/ResetDemoButton";

const navItems = [
	{ to: "/", label: "今日复习" },
	{ to: "/questions", label: "错题本" },
];

export function AppLayout() {
	const location = useLocation();
	const [showAddModal, setShowAddModal] = useState(false);

	return (
		<div className="min-h-screen bg-slate-50 text-slate-900">
			<header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
				<div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
					<Link to="/" className="text-lg font-bold text-indigo-600">
						📚 AI 错题本
					</Link>
					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={() => setShowAddModal(true)}
							className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
						>
							<span>＋</span>
							新增错题
						</button>
						<ResetDemoButton />
					</div>
				</div>
				<nav className="mx-auto flex max-w-3xl gap-1 px-4 pb-2">
					{navItems.map((item) => {
						const active =
							item.to === "/"
								? location.pathname === "/"
								: location.pathname.startsWith(item.to);
						return (
							<Link
								key={item.to}
								to={item.to}
								className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
									active
										? "bg-indigo-100 text-indigo-700"
										: "text-slate-600 hover:bg-slate-100"
								}`}
							>
								{item.label}
							</Link>
						);
					})}
				</nav>
			</header>

			<main className="mx-auto max-w-3xl px-4 py-6">
				<Outlet />
			</main>

			<AddQuestionModal
				open={showAddModal}
				onClose={() => setShowAddModal(false)}
			/>
		</div>
	);
}
