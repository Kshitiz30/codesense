"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenRouterProvider = void 0;
class OpenRouterProvider {
    async sendPrompt(text, apiKey, model) {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'content-type': 'application/json',
                'HTTP-Referer': 'vscode-codesense',
            },
            body: JSON.stringify({
                model,
                messages: [{ role: 'user', content: text }],
            }),
        });
        if (!res.ok)
            throw new Error(`OpenRouter error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.choices[0].message.content;
    }
}
exports.OpenRouterProvider = OpenRouterProvider;
