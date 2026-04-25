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
exports.debugSelection = debugSelection;
const vscode = __importStar(require("vscode"));
const webview_1 = require("./webview");
const DEBUG_PROMPT = (lang, selection) => `Debug this ${lang} error/code: explain what's wrong in simple terms, why it happens, and give a step-by-step fix with code examples.\n\n\`\`\`${lang}\n${selection}\n\`\`\``;
async function debugSelection(provider, apiKey, model, providerName) {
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
    await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: 'CodeSense: debugging…', cancellable: false }, async () => {
        let response;
        try {
            response = await provider.sendPrompt(DEBUG_PROMPT(lang, selection), apiKey, model);
        }
        catch (err) {
            vscode.window.showErrorMessage(`CodeSense (${providerName}): ${err.message}`);
            return;
        }
        const p = (0, webview_1.getOrCreatePanel)(`CodeSense – Debug`);
        p.webview.html = (0, webview_1.buildHtml)('CodeSense', 'Debug Selection', `${(0, webview_1.escapeHtml)(lang)} · ${(0, webview_1.escapeHtml)(preview)}`, [{ title: 'Debug', bodyHtml: (0, webview_1.markdownToHtml)(response) }]);
    });
}
