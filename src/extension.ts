import * as vscode from 'vscode';
import {
  AIProvider,
  AnthropicProvider,
  OpenAIProvider,
  GeminiProvider,
  GroqProvider,
  MistralProvider,
  CohereProvider,
  TogetherProvider,
  FireworksProvider,
  OpenRouterProvider,
} from './providers';
import { explainFile } from './explainer';
import { debugSelection } from './debugger';
import { registerSidebar } from './sidebar';
import { runSetup, registerStatusBar } from './setup';

const PROVIDERS: Record<string, AIProvider> = {
  anthropic: new AnthropicProvider(),
  openai: new OpenAIProvider(),
  gemini: new GeminiProvider(),
  groq: new GroqProvider(),
  mistral: new MistralProvider(),
  cohere: new CohereProvider(),
  together: new TogetherProvider(),
  fireworks: new FireworksProvider(),
  openrouter: new OpenRouterProvider(),
};

function getConfig() {
  const cfg = vscode.workspace.getConfiguration('codesense');
  return {
    provider: cfg.get<string>('provider', 'anthropic'),
    apiKey: cfg.get<string>('apiKey', ''),
    model: cfg.get<string>('model', ''),
  };
}

async function runPrompt(prompt: string): Promise<void> {
  const { provider, apiKey, model } = getConfig();

  if (!apiKey) {
    vscode.window.showErrorMessage('CodeSense: Set codesense.apiKey in settings.');
    return;
  }
  if (!model) {
    vscode.window.showErrorMessage('CodeSense: Set codesense.model in settings.');
    return;
  }

  const providerImpl = PROVIDERS[provider];
  if (!providerImpl) {
    vscode.window.showErrorMessage(`CodeSense: Unknown provider "${provider}".`);
    return;
  }

  await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: 'CodeSense', cancellable: false },
    async (progress) => {
      progress.report({ message: `Querying ${provider}…` });
      try {
        const result = await providerImpl.sendPrompt(prompt, apiKey, model);
        const doc = await vscode.workspace.openTextDocument({ content: result, language: 'markdown' });
        await vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside });
      } catch (err) {
        vscode.window.showErrorMessage(`CodeSense error: ${(err as Error).message}`);
      }
    }
  );
}

export function activate(context: vscode.ExtensionContext) {
  registerStatusBar(context);
  context.subscriptions.push(
    vscode.commands.registerCommand('codesense.setup', runSetup)
  );

  // Prompt setup on first install if not configured
  const cfg = vscode.workspace.getConfiguration('codesense');
  if (!cfg.get<string>('apiKey')) {
    vscode.window.showInformationMessage(
      'Welcome to CodeSense! Set up your AI provider to get started.',
      'Run Setup'
    ).then(a => { if (a === 'Run Setup') { runSetup(); } });
  }

  registerSidebar(context, () => {
    const { provider, apiKey, model } = getConfig();
    if (!apiKey) { vscode.window.showErrorMessage('CodeSense: Set codesense.apiKey in settings.'); return null; }
    if (!model)  { vscode.window.showErrorMessage('CodeSense: Set codesense.model in settings.'); return null; }
    const providerImpl = PROVIDERS[provider];
    if (!providerImpl) { vscode.window.showErrorMessage(`CodeSense: Unknown provider "${provider}".`); return null; }
    return { provider: providerImpl, apiKey, model, providerName: provider };
  });

  context.subscriptions.push(
    vscode.commands.registerCommand('codesense.explainFile', async () => {
      const { provider, apiKey, model } = getConfig();
      if (!apiKey) { vscode.window.showErrorMessage('CodeSense: Set codesense.apiKey in settings.'); return; }
      if (!model)  { vscode.window.showErrorMessage('CodeSense: Set codesense.model in settings.'); return; }
      const providerImpl = PROVIDERS[provider];
      if (!providerImpl) { vscode.window.showErrorMessage(`CodeSense: Unknown provider "${provider}".`); return; }
      await explainFile(providerImpl, apiKey, model, provider);
    }),

    vscode.commands.registerCommand('codesense.debugSelection', async () => {
      const { provider, apiKey, model } = getConfig();
      if (!apiKey) { vscode.window.showErrorMessage('CodeSense: Set codesense.apiKey in settings.'); return; }
      if (!model)  { vscode.window.showErrorMessage('CodeSense: Set codesense.model in settings.'); return; }
      const providerImpl = PROVIDERS[provider];
      if (!providerImpl) { vscode.window.showErrorMessage(`CodeSense: Unknown provider "${provider}".`); return; }
      await debugSelection(providerImpl, apiKey, model, provider);
    })
  );
}

export function deactivate() {}
