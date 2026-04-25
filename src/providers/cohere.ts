import { AIProvider } from './index';

export class CohereProvider implements AIProvider {
  async sendPrompt(text: string, apiKey: string, model: string): Promise<string> {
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
    if (!res.ok) throw new Error(`Cohere error ${res.status}: ${await res.text()}`);
    const data = await res.json() as { message: { content: { text: string }[] } };
    return data.message.content[0].text;
  }
}
