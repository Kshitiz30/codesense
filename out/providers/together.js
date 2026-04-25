"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TogetherProvider = void 0;
class TogetherProvider {
    async sendPrompt(text, apiKey, model) {
        const res = await fetch('https://api.together.xyz/v1/chat/completions', {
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
            throw new Error(`Together AI error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.choices[0].message.content;
    }
}
exports.TogetherProvider = TogetherProvider;
