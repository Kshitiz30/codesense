"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.explainFileByUri = explainFileByUri;
exports.explainFile = explainFile;
const vscode = __importStar(require("vscode"));
const webview_1 = require("./webview");
const EXPLAIN_PROMPT = (lang, code) => `Explain this ${lang} code simply: what it does, key functions/classes, how it fits in a larger project. Use beginner-friendly language.\n\n\`\`\`${lang}\n${code}\n\`\`\``;
const MERMAID_PROMPT = (lang, code) => `Generate a Mermaid flowchart (flowchart TD) for this ${lang} code's logic. Return ONLY the mermaid code block, nothing else.\n\n\`\`\`${lang}\n${code}\n\`\`\``;
function parseMermaidBlock(response) {
    const match = response.match(/```(?:mermaid)?\s*\n([\s\S]*?)```/);
    return match ? match[1].trim() : response.trim();
}
async function explainFileByUri(uri, provider, apiKey, model, providerName) {
    const doc = await vscode.workspace.openTextDocument(uri);
    const lang = doc.languageId;
    const code = doc.getText();
    const fileName = uri.fsPath.split(/[\\/]/).pop() ?? 'file';
    await runExplain(fileName, lang, code, provider, apiKey, model, providerName);
}
async function explainFile(provider, apiKey, model, providerName) {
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
async function runExplain(fileName, lang, code, provider, apiKey, model, providerName) {
    await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: `CodeSense: explaining ${fileName}…`, cancellable: false }, async (progress) => {
        progress.report({ message: 'Generating explanation…' });
        let explanation;
        try {
            explanation = await provider.sendPrompt(EXPLAIN_PROMPT(lang, code), apiKey, model);
        }
        catch (err) {
            vscode.window.showErrorMessage(`CodeSense (${providerName}): ${err.message}`);
            return;
        }
        const p = (0, webview_1.getOrCreatePanel)(`CodeSense – ${fileName}`);
        p.webview.html = (0, webview_1.buildHtml)('CodeSense', 'Explain File', `${fileName} · ${lang}`, [{ title: 'Explanation', bodyHtml: (0, webview_1.markdownToHtml)(explanation) }]);
        progress.report({ message: 'Generating flow diagram…' });
        let mermaidDiagram;
        try {
            const raw = await provider.sendPrompt(MERMAID_PROMPT(lang, code), apiKey, model);
            mermaidDiagram = parseMermaidBlock(raw);
        }
        catch {
            // diagram is best-effort
        }
        p.webview.html = (0, webview_1.buildHtml)('CodeSense', 'Explain File', `${fileName} · ${lang}`, [
            { title: 'Explanation', bodyHtml: (0, webview_1.markdownToHtml)(explanation) },
            ...(mermaidDiagram ? [{ title: 'Code Flow Diagram', bodyHtml: '', mermaid: mermaidDiagram }] : []),
        ]);
    });
}
