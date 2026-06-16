// src/mock/browser.ts
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

// 创建 MSW Worker 实例，并传入所有的请求处理器
export const worker = setupWorker(...handlers);
