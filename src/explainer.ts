import * as vscode from 'vscode';
import { AIProvider } from './providers';
import { markdownToHtml, buildHtml, getOrCreatePanel } from './webview';

const EXPLAIN_PROMPT = (lang: string, code: string) =>
  `Explain this ${lang} code simply: what it does, key functions/classes, how it fits in a larger project. Use beginner-friendly language.\n\n\`\`\`${lang}\n${code}\n\`\`\``;

const MERMAID_PROMPT = (lang: string, code: string) =>
  `Generate a Mermaid flowchart (flowchart TD) for this ${lang} code's logic. Return ONLY the mermaid code block, nothing else.\n\n\`\`\`${lang}\n${code}\n\`\`\``;

function parseMermaidBlock(response: string): string {
  const match = response.match(/```(?:mermaid)?\s*\n([\s\S]*?)```/);
  return match ? match[1].trim() : response.trim();
}

export async function explainFileByUri(
  uri: vscode.Uri,
  provider: AIProvider,
  apiKey: string,
  model: string,
  providerName: string
): Promise<void> {
  const doc = await vscode.workspace.openTextDocument(uri);
  const lang = doc.languageId;
  const code = doc.getText();
  const fileName = uri.fsPath.split(/[\\/]/).pop() ?? 'file';
  await runExplain(fileName, lang, code, provider, apiKey, model, providerName);
}

export async function explainFile(
  provider: AIProvider,
  apiKey: string,
  model: string,
  providerName: string
): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('CodeSense: No active file to explain.');
    return;
  }

  const lang = editor.document.languageId;
  const code = editor.document.getText();
  const fileName = editor.document.fileName.split(/[\\/]/).pop() ?? 'file';
  await runExplain(fileName, lang, code, provider, apiKey, model, providerName);
}

async function runExplain(
  fileName: string,
  lang: string,
  code: string,
  provider: AIProvider,
  apiKey: string,
  model: string,
  providerName: string
): Promise<void> {
  await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: `CodeSense: explaining ${fileName}…`, cancellable: false },
    async (progress) => {
      progress.report({ message: 'Generating explanation…' });
      let explanation: string;
      try {
        explanation = await provider.sendPrompt(EXPLAIN_PROMPT(lang, code), apiKey, model);
      } catch (err) {
        vscode.window.showErrorMessage(`CodeSense (${providerName}): ${(err as Error).message}`);
        return;
      }

      const p = getOrCreatePanel(`CodeSense – ${fileName}`);
      p.webview.html = buildHtml(
        'CodeSense', 'Explain File', `${fileName} · ${lang}`,
        [{ title: 'Explanation', bodyHtml: markdownToHtml(explanation) }]
      );

      progress.report({ message: 'Generating flow diagram…' });
      let mermaidDiagram: string | undefined;
      try {
        const raw = await provider.sendPrompt(MERMAID_PROMPT(lang, code), apiKey, model);
        mermaidDiagram = parseMermaidBlock(raw);
      } catch {
        // diagram is best-effort
      }

      p.webview.html = buildHtml(
        'CodeSense', 'Explain File', `${fileName} · ${lang}`,
        [
          { title: 'Explanation', bodyHtml: markdownToHtml(explanation) },
          ...(mermaidDiagram ? [{ title: 'Code Flow Diagram', bodyHtml: '', mermaid: mermaidDiagram }] : []),
        ]
      );
    }
  );
}
