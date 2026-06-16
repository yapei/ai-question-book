import { useEffect } from "react";
import { useUiStore } from "@/store/useUiStore";

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#3b82f6"];

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
	id: `confetti-${i}`,
	left: `${(i * 4.2) % 100}%`,
	color: COLORS[i % COLORS.length],
	delay: `${(i % 8) * 0.1}s`,
}));

export function XpToast() {
	const xpToast = useUiStore((s) => s.xpToast);
	const hideXp = useUiStore((s) => s.hideXp);

	useEffect(() => {
		if (!xpToast?.visible) return;
		const timer = setTimeout(hideXp, 2500);
		return () => clearTimeout(timer);
	}, [xpToast, hideXp]);

	if (!xpToast?.visible) return null;

	return (
		<>
			<div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
				{CONFETTI_PIECES.map((piece) => (
					<span
						key={piece.id}
						className="animate-confetti absolute h-2 w-2 rounded-sm"
						style={{
							left: piece.left,
							top: "-10px",
							backgroundColor: piece.color,
							animationDelay: piece.delay,
						}}
					/>
				))}
			</div>

			<div className="animate-xp-pop fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-amber-400 px-6 py-3 text-center font-bold text-amber-950 shadow-lg">
				+{xpToast.amount} XP 🎉
			</div>
		</>
	);
}
