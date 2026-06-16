import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { XpToast } from "@/components/ui/XpToast";
import { HomePage } from "@/pages/HomePage";
import { QuestionDetailPage } from "@/pages/QuestionDetailPage";
import { QuestionListPage } from "@/pages/QuestionListPage";

function App() {
	return (
		<BrowserRouter>
			<XpToast />
			<Routes>
				<Route element={<AppLayout />}>
					<Route index element={<HomePage />} />
					<Route path="questions" element={<QuestionListPage />} />
					<Route path="questions/:id" element={<QuestionDetailPage />} />
					<Route path="*" element={<Navigate to="/" replace />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;
