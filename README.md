# CodeSense 🧠

CodeSense is a VS Code extension that helps you understand and debug code using AI — no copy-pasting into ChatGPT, no switching tabs. Just open a file, hit a command, and get a plain-English explanation right inside your editor.

Whether you're reading someone else's code, onboarding to a new project, or just stuck on a bug at 2am, CodeSense has your back.

---

## Features

- **Explain File** — select any open file and get a beginner-friendly breakdown: what it does, what the key functions/classes are, and how it fits into the bigger picture. Comes with a Mermaid flowchart of the code's logic.
- **Debug Selection** — highlight an error message or a broken snippet, and get a clear explanation of what's wrong, why it happens, and a step-by-step fix with code examples.
- **Sidebar file browser** — a built-in file tree lets you click any file and explain it without even opening it first.
- **Your choice of AI** — bring your own API key from any of 9 supported providers. No vendor lock-in.
- **Clean webview output** — responses render as styled HTML with syntax-highlighted code snippets, not raw markdown dumped into a text file.

---

## Supported AI Providers

You can use any of these — just pick one, grab an API key, and go:

| Provider | Models you can use |
|---|---|
| **Anthropic** | Claude 3.5 Sonnet, Claude 3 Opus, and more |
| **OpenAI** | GPT-4o, GPT-4 Turbo, GPT-3.5, and more |
| **Google Gemini** | Gemini 2.0 Flash, Gemini 1.5 Pro, and more |
| **Groq** | Llama 3, Mixtral (blazing fast inference) |
| **Mistral AI** | Mistral Large, Codestral, and more |
| **Cohere** | Command R+, Command R |
| **Together AI** | 50+ open-source models |
| **Fireworks AI** | Fast open-source model inference |
| **OpenRouter** | 100+ models from one API key |

> Not sure which to pick? **Groq** is free to start and very fast. **OpenRouter** gives you the most flexibility.

---

## Setup

### 1. Install the extension

Install CodeSense from the VS Code Extension Marketplace, or press `Ctrl+Shift+X`, search "CodeSense", and click Install.

### 2. Get an API key

Sign up with any provider above and copy your API key.

### 3. Configure CodeSense

Open VS Code settings (`Ctrl+,`), search for `codesense`, and fill in:

| Setting | What it does |
|---|---|
| `codesense.provider` | Which AI service to use (dropdown) |
| `codesense.apiKey` | Your API key for that provider |
| `codesense.model` | The model name to use (e.g. `claude-sonnet-4-6`, `gpt-4o`, `gemini-2.0-flash`) |

Or add them directly to your `settings.json`:

```json
{
  "codesense.provider": "groq",
  "codesense.apiKey": "your-api-key-here",
  "codesense.model": "llama3-8b-8192"
}
```

> Your API key stays local in VS Code settings and is never sent anywhere except the provider's API.

### 4. Use it

- **Explain a file**: Open any file → open the Command Palette (`Ctrl+Shift+P`) → run `CodeSense: Explain File`
- **Debug code**: Select some code or an error message → `CodeSense: Debug Selection`
- **Sidebar**: Click the 🧠 icon in the activity bar to browse and explain workspace files

---

## Screenshots

> _Screenshots coming soon — the extension is actively being built!_

<!-- Explain File webview -->
<!-- Debug Selection output -->
<!-- Sidebar file browser -->

---

## Contributing

Contributions are very welcome! Here's how to get started:

```bash
git clone https://github.com/your-username/codesense
cd codesense
npm install
npm run watch
```

Then press `F5` in VS Code to launch the extension in a new window.

If you want to add a new AI provider, add a file in `src/providers/` that implements the `AIProvider` interface (just one method: `sendPrompt`), export it from `src/providers/index.ts`, and add it to the `PROVIDERS` map in `src/extension.ts`.

Feel free to open an issue if something is broken, confusing, or missing.

---

## License

MIT — do whatever you want with it. See [LICENSE](LICENSE) for the boring details.
