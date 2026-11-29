import { openAICompletionsApi } from "../api/openai-completions.lazy.ts";
import { envApiKeyAuth } from "../auth/helpers.ts";
import { createProvider, type Provider } from "../models.ts";
import { BAIDU_QIANFAN_MODELS } from "./baidu-qianfan.models.ts";

export function baiduQianfanProvider(): Provider<"openai-completions"> {
	return createProvider({
		id: "baidu-qianfan",
		name: "Baidu Qianfan",
		baseUrl: "https://qianfan.baidubce.com/v2",
		auth: { apiKey: envApiKeyAuth("Baidu Qianfan API key", ["BAIDU_QIANFAN_API_KEY"]) },
		models: Object.values(BAIDU_QIANFAN_MODELS),
		api: openAICompletionsApi(),
	});
}
