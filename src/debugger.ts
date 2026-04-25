import * as vscode from 'vscode';
import { AIProvider } from './providers';
import { escapeHtml, markdownToHtml, buildHtml, getOrCreatePanel } from './webview';

const DEBUG_PROMPT = (lang: string, selection: string) =>
  `Debug this ${lang} error/code: explain what's wrong in simple terms, why it happens, and give a step-by-step fix with code examples.\n\n\`\`\`${lang}\n${selection}\n\`\`\``;

export async function debugSelection(
  provider: AIProvider,
  apiKey: string,
  model: string,
  providerName: string
): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showErrorMessage('CodeSense: No active editor.');
    return;
  }

  const selection = editor.document.getText(editor.selection);
  if (!selection.trim()) {
    vscode.window.showErrorMessage('CodeSense: Select an error or code first.');
    return;
  }

  const lang = editor.document.languageId;
  const preview = selection.length > 40 ? selection.slice(0, 40).replace(/\n/g, ' ') + '…' : selection.replace(/\n/g, ' ');

  await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: 'CodeSense: debugging…', cancellable: false },
    async () => {
      let response: string;
      try {
        response = await provider.sendPrompt(DEBUG_PROMPT(lang, selection), apiKey, model);
      } catch (err) {
        vscode.window.showErrorMessage(`CodeSense (${providerName}): ${(err as Error).message}`);
        return;
      }

      const p = getOrCreatePanel(`CodeSense – Debug`);
      p.webview.html = buildHtml(
        'CodeSense',
        'Debug Selection',
        `${escapeHtml(lang)} · ${escapeHtml(preview)}`,
        [{ title: 'Debug', bodyHtml: markdownToHtml(response) }]
      );
    }
  );
}
