import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 30_000,
			retry: 1,
		},
	},
});

async function enableMocking() {
	if (!import.meta.env.DEV) {
		return;
	}

	const { worker } = await import("./mock/browser");

	return worker.start({
		onUnhandledRequest: "bypass",
	});
}

enableMocking().then(() => {
	const root = document.getElementById("root");
	if (!root) {
		throw new Error("Root element #root not found");
	}

	ReactDOM.createRoot(root).render(
		<React.StrictMode>
			<QueryClientProvider client={queryClient}>
				<App />
			</QueryClientProvider>
		</React.StrictMode>,
	);
});
