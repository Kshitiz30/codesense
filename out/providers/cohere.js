"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CohereProvider = void 0;
class CohereProvider {
    async sendPrompt(text, apiKey, model) {
        const res = await fetch('https://api.cohere.com/v2/chat', {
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
            throw new Error(`Cohere error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.message.content[0].text;
    }
}
exports.CohereProvider = CohereProvider;
