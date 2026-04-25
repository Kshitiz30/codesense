"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIProvider = void 0;
class OpenAIProvider {
    async sendPrompt(text, apiKey, model) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                model,
                messages: [{ role: 'user', content: text }],
            }),
        });
        if (!res.ok)
            throw new Error(`OpenAI error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.choices[0].message.content;
    }
}
exports.OpenAIProvider = OpenAIProvider;
