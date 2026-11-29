import type { Model, OpenAICompletionsCompat, ThinkingLevelMap } from "../../src/types.ts";
import { defineProvider, mergeThinking } from "../define.ts";

const BAIKU_BASE_URL = "https://qianfan.baidubce.com/v2";

const COMPAT: OpenAICompletionsCompat = {
	supportsStrictMode: true,
	supportsStore: false,
	supportsReasoningEffort: false,
	maxTokensField: "max_tokens",
	supportsLongCacheRetention: false,
};

const THINKING_LEVELS: ThinkingLevelMap = {
	off: null,
	minimal: null,
	low: null,
	medium: null,
	high: "high",
	xhigh: null,
	max: null,
};

interface BaiduQianfanModelOptions {
	id: string;
	name: string;
	contextWindow: number;
	maxTokens: number;
	reasoning: boolean;
	input: readonly ("text" | "image")[];
	cost: Model<"openai-completions">["cost"];
}

function baiduQianfanModel(options: BaiduQianfanModelOptions): Model<"openai-completions"> {
	const { id, name, contextWindow, maxTokens, reasoning, input, cost } = options;
	const model: Model<"openai-completions"> = {
		id,
		name,
		api: "openai-completions",
		baseUrl: BAIKU_BASE_URL,
		provider: "baidu-qianfan",
		reasoning,
		input: [...input],
		cost,
		contextWindow,
		maxTokens,
		compat: reasoning ? { ...COMPAT, thinkingFormat: "openai" } : COMPAT,
	};
	if (reasoning) mergeThinking(model, THINKING_LEVELS);
	return model;
}

export default defineProvider({
	id: "baidu-qianfan",
	models: () => [
		baiduQianfanModel({
			id: "deepseek-v3.2-intl",
			name: "DeepSeek V3.2",
			contextWindow: 131072,
			maxTokens: 65536,
			reasoning: true,
			input: ["text"],
			cost: { input: 0.28, output: 0.42, cacheRead: 0.028, cacheWrite: 0.028 },
		}),
		baiduQianfanModel({
			id: "glm-5",
			name: "GLM 5",
			contextWindow: 202752,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 0.7, output: 2.24, cacheRead: 0.14, cacheWrite: 0.14 },
		}),
		baiduQianfanModel({
			id: "deepseek-v4-pro",
			name: "DeepSeek V4 Pro",
			contextWindow: 1048576,
			maxTokens: 393216,
			reasoning: true,
			input: ["text"],
			cost: { input: 1.69, output: 3.38, cacheRead: 0.14, cacheWrite: 0.14 },
		}),
		baiduQianfanModel({
			id: "deepseek-v4-flash",
			name: "DeepSeek V4 Flash",
			contextWindow: 1048576,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 0.14, output: 0.28, cacheRead: 0.014, cacheWrite: 0.014 },
		}),
		baiduQianfanModel({
			id: "glm-5.1",
			name: "GLM 5.1",
			contextWindow: 202752,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 1.4, output: 4.4, cacheRead: 0.26, cacheWrite: 0.26 },
		}),
		baiduQianfanModel({
			id: "kimi-k2.6",
			name: "Kimi K2.6",
			contextWindow: 262144,
			maxTokens: 262144,
			reasoning: true,
			input: ["text", "image"],
			cost: { input: 0.95, output: 4.0, cacheRead: 0.16, cacheWrite: 0.16 },
		}),
		baiduQianfanModel({
			id: "glm-5.2",
			name: "GLM 5.2",
			contextWindow: 1048576,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 2.24, output: 4.4, cacheRead: 0.26, cacheWrite: 0.26 },
		}),
		baiduQianfanModel({
			id: "deepseek-v4-flash-0731",
			name: "DeepSeek V4 Flash 0731",
			contextWindow: 1048576,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 0.44, output: 1.32, cacheRead: 0.014, cacheWrite: 0.014 },
		}),
		baiduQianfanModel({
			id: "deepseek-v4-pro-0813-intl",
			name: "DeepSeek V4 Pro 0813",
			contextWindow: 1048576,
			maxTokens: 393216,
			reasoning: true,
			input: ["text"],
			cost: { input: 1.32, output: 3.96, cacheRead: 0.042, cacheWrite: 0.042 },
		}),
		baiduQianfanModel({
			id: "glm-5.2-fast-intl",
			name: "GLM 5.2 Fast",
			contextWindow: 1048576,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 2.25, output: 7.88, cacheRead: 0.56, cacheWrite: 0.56 },
		}),
		baiduQianfanModel({
			id: "glm-5.3-intl",
			name: "GLM 5.3",
			contextWindow: 1048576,
			maxTokens: 131072,
			reasoning: true,
			input: ["text"],
			cost: { input: 4.4, output: 4.4, cacheRead: 0.26, cacheWrite: 0.26 },
		}),
		baiduQianfanModel({
			id: "glm-5.3-flash-intl",
			name: "GLM 5.3 Flash",
			contextWindow: 1048576,
			maxTokens: 131072,
			reasoning: true,
			input: ["text", "image"],
			cost: { input: 1.5, output: 0.5, cacheRead: 0.03, cacheWrite: 0.03 },
		}),
		baiduQianfanModel({
			id: "deepseek-v4.1-flash-intl",
			name: "DeepSeek V4.1 Flash",
			contextWindow: 1048576,
			maxTokens: 393216,
			reasoning: true,
			input: ["text", "image"],
			cost: { input: 1.2, output: 1.2, cacheRead: 0.006, cacheWrite: 0.006 },
		}),
		baiduQianfanModel({
			id: "deepseek-v4.1-flash-1017-intl",
			name: "DeepSeek V4.1 Flash 1017",
			contextWindow: 1048576,
			maxTokens: 393216,
			reasoning: true,
			input: ["text", "image"],
			cost: { input: 1.13, output: 1.13, cacheRead: 0.006, cacheWrite: 0.006 },
		}),
		baiduQianfanModel({
			id: "ernie-light-dt-1.0-intl",
			name: "ERNIE Light DT 1.0",
			contextWindow: 1024000,
			maxTokens: 131072,
			reasoning: false,
			input: ["text"],
			cost: { input: 1.13, output: 3.94, cacheRead: 0.113, cacheWrite: 0.113 },
		}),
		baiduQianfanModel({
			id: "ernie-5.5-flash-preview-intl",
			name: "ERNIE 5.5 Flash Preview",
			contextWindow: 1024000,
			maxTokens: 1024000,
			reasoning: true,
			input: ["text"],
			cost: { input: 0.28, output: 1.13, cacheRead: 0.028, cacheWrite: 0.028 },
		}),
		baiduQianfanModel({
			id: "ernie-5.5-flash-preview",
			name: "ERNIE 5.5 Flash Preview",
			contextWindow: 1024000,
			maxTokens: 1024000,
			reasoning: true,
			input: ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		}),
	],
	compat: { "openai-completions": { supportsStrictMode: true } },
});
