# Changelog

## [0.1.0] - 2025-04-25

### Initial Release

- **Explain File** — generates a beginner-friendly explanation of any open file including what it does, key functions and classes, and how it fits into a larger project
- **Debug Selection** — takes selected code or an error message and returns a plain-English diagnosis plus a step-by-step fix with code examples
- **Mermaid flow diagram** — automatically generated alongside every file explanation, rendered inline in the webview
- **Sidebar file browser** — activity bar panel listing all workspace files with a one-click explain action per file
- **9 AI providers** — Anthropic, OpenAI, Google Gemini, Groq, Mistral, Cohere, Together AI, Fireworks AI, OpenRouter; configured via VS Code settings
- **No SDK dependencies** — all provider calls use `fetch` only, keeping the extension lightweight
- **Dark-themed webview output** — responses render as styled HTML with syntax-highlighted code blocks (highlight.js)
