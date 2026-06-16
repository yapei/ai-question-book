import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	server: {
		port: 3000,
		open: true,
		proxy: {
			"/api/openai": {
				target: "https://api.openai.com",
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/api\/openai/, ""),
			},
		},
	},
});
