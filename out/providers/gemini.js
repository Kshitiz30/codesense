"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiProvider = void 0;
class GeminiProvider {
    async sendPrompt(text, apiKey, model) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text }] }],
            }),
        });
        if (!res.ok)
            throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.candidates[0].content.parts[0].text;
    }
}
exports.GeminiProvider = GeminiProvider;
