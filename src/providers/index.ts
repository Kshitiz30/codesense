export interface AIProvider {
  sendPrompt(text: string, apiKey: string, model: string): Promise<string>;
}

export { AnthropicProvider } from './anthropic';
export { OpenAIProvider } from './openai';
export { GeminiProvider } from './gemini';
export { GroqProvider } from './groq';
export { MistralProvider } from './mistral';
export { CohereProvider } from './cohere';
export { TogetherProvider } from './together';
export { FireworksProvider } from './fireworks';
export { OpenRouterProvider } from './openrouter';
