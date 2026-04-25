"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FireworksProvider = void 0;
class FireworksProvider {
    async sendPrompt(text, apiKey, model) {
        const res = await fetch('https://api.fireworks.ai/inference/v1/chat/completions', {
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
            throw new Error(`Fireworks AI error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.choices[0].message.content;
    }
}
exports.FireworksProvider = FireworksProvider;
