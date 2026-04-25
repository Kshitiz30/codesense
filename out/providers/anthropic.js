"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnthropicProvider = void 0;
class AnthropicProvider {
    async sendPrompt(text, apiKey, model) {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                model,
                max_tokens: 4096,
                messages: [{ role: 'user', content: text }],
            }),
        });
        if (!res.ok)
            throw new Error(`Anthropic error ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.content[0].text;
    }
}
exports.AnthropicProvider = AnthropicProvider;
