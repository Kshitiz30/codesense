import * as vscode from 'vscode';

const PROVIDERS = [
  { label: '$(rocket) Groq', description: 'Free tier, very fast — best to start', id: 'groq', defaultModel: 'llama-3.3-70b-versatile', url: 'https://console.groq.com/keys' },
  { label: '$(globe) OpenRouter', description: '100+ models with one API key', id: 'openrouter', defaultModel: 'openai/gpt-4o-mini', url: 'https://openrouter.ai/keys' },
  { label: '$(sparkle) Anthropic', description: 'Claude models', id: 'anthropic', defaultModel: 'claude-haiku-4-5-20251001', url: 'https://console.anthropic.com/settings/keys' },
  { label: '$(hubot) OpenAI', description: 'GPT-4o and friends', id: 'openai', defaultModel: 'gpt-4o-mini', url: 'https://platform.openai.com/api-keys' },
  { label: '$(star) Gemini', description: 'Google Gemini models', id: 'gemini', defaultModel: 'gemini-2.0-flash', url: 'https://aistudio.google.com/app/apikey' },
  { label: '$(flame) Mistral', description: 'Mistral AI models', id: 'mistral', defaultModel: 'mistral-large-latest', url: 'https://console.mistral.ai/api-keys' },
  { label: '$(symbol-misc) Cohere', description: 'Command R+ models', id: 'cohere', defaultModel: 'command-r-plus', url: 'https://dashboard.cohere.com/api-keys' },
  { label: '$(server) Together AI', description: '50+ open-source models', id: 'together', defaultModel: 'meta-llama/Llama-3-8b-chat-hf', url: 'https://api.together.xyz/settings/api-keys' },
  { label: '$(zap) Fireworks AI', description: 'Fast open-source inference', id: 'fireworks', defaultModel: 'accounts/fireworks/models/llama-v3-8b-instruct', url: 'https://fireworks.ai/api-keys' },
];

export async function runSetup(): Promise<void> {
  // Step 1: pick provider
  const picked = await vscode.window.showQuickPick(
    PROVIDERS.map(p => ({
      label: p.label,
      description: p.description,
      detail: `Default model: ${p.defaultModel}`,
      id: p.id,
      defaultModel: p.defaultModel,
      url: p.url,
    })),
    {
      title: 'CodeSense Setup — Step 1 of 3',
      placeHolder: 'Choose an AI provider',
      ignoreFocusOut: true,
    }
  );
  if (!picked) { return; }

  // Step 2: API key
  const openLink = 'Get API Key →';
  const keyPrompt = await vscode.window.showInformationMessage(
    `Get a free API key from ${picked.id} to continue.`,
    { modal: false },
    openLink
  );
  if (keyPrompt === openLink) {
    vscode.env.openExternal(vscode.Uri.parse(picked.url));
  }

  const apiKey = await vscode.window.showInputBox({
    title: 'CodeSense Setup — Step 2 of 3',
    prompt: `Paste your ${picked.id} API key`,
    placeHolder: 'sk-...',
    password: true,
    ignoreFocusOut: true,
    validateInput: v => v.trim() ? undefined : 'API key cannot be empty',
  });
  if (!apiKey) { return; }

  // Step 3: model
  const model = await vscode.window.showInputBox({
    title: 'CodeSense Setup — Step 3 of 3',
    prompt: 'Model name (press Enter to use the default)',
    value: picked.defaultModel,
    ignoreFocusOut: true,
    validateInput: v => v.trim() ? undefined : 'Model name cannot be empty',
  });
  if (!model) { return; }

  // Save to user settings
  const cfg = vscode.workspace.getConfiguration('codesense');
  await cfg.update('provider', picked.id, vscode.ConfigurationTarget.Global);
  await cfg.update('apiKey', apiKey.trim(), vscode.ConfigurationTarget.Global);
  await cfg.update('model', model.trim(), vscode.ConfigurationTarget.Global);

  vscode.window.showInformationMessage(
    `CodeSense is ready! Using ${picked.id} › ${model.trim()}`,
    'Explain a File'
  ).then(action => {
    if (action === 'Explain a File') {
      vscode.commands.executeCommand('codesense.explainFile');
    }
  });
}

export function registerStatusBar(context: vscode.ExtensionContext): void {
  const bar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  bar.command = 'codesense.setup';
  bar.tooltip = 'CodeSense — click to change provider/model';

  function update() {
    const cfg = vscode.workspace.getConfiguration('codesense');
    const provider = cfg.get<string>('provider', '');
    const model = cfg.get<string>('model', '');
    if (provider && model) {
      bar.text = `$(brain) ${provider} › ${model}`;
      bar.backgroundColor = undefined;
    } else {
      bar.text = `$(brain) CodeSense: click to setup`;
      bar.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
    }
    bar.show();
  }

  update();
  context.subscriptions.push(
    bar,
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('codesense')) { update(); }
    })
  );
}
