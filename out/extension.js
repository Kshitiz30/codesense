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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const providers_1 = require("./providers");
const explainer_1 = require("./explainer");
const debugger_1 = require("./debugger");
const sidebar_1 = require("./sidebar");
const setup_1 = require("./setup");
const PROVIDERS = {
    anthropic: new providers_1.AnthropicProvider(),
    openai: new providers_1.OpenAIProvider(),
    gemini: new providers_1.GeminiProvider(),
    groq: new providers_1.GroqProvider(),
    mistral: new providers_1.MistralProvider(),
    cohere: new providers_1.CohereProvider(),
    together: new providers_1.TogetherProvider(),
    fireworks: new providers_1.FireworksProvider(),
    openrouter: new providers_1.OpenRouterProvider(),
};
function getConfig() {
    const cfg = vscode.workspace.getConfiguration('codesense');
    return {
        provider: cfg.get('provider', 'anthropic'),
        apiKey: cfg.get('apiKey', ''),
        model: cfg.get('model', ''),
    };
}
async function runPrompt(prompt) {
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
    await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: 'CodeSense', cancellable: false }, async (progress) => {
        progress.report({ message: `Querying ${provider}…` });
        try {
            const result = await providerImpl.sendPrompt(prompt, apiKey, model);
            const doc = await vscode.workspace.openTextDocument({ content: result, language: 'markdown' });
            await vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside });
        }
        catch (err) {
            vscode.window.showErrorMessage(`CodeSense error: ${err.message}`);
        }
    });
}
function activate(context) {
    (0, setup_1.registerStatusBar)(context);
    context.subscriptions.push(vscode.commands.registerCommand('codesense.setup', setup_1.runSetup));
    // Prompt setup on first install if not configured
    const cfg = vscode.workspace.getConfiguration('codesense');
    if (!cfg.get('apiKey')) {
        vscode.window.showInformationMessage('Welcome to CodeSense! Set up your AI provider to get started.', 'Run Setup').then(a => { if (a === 'Run Setup') {
            (0, setup_1.runSetup)();
        } });
    }
    (0, sidebar_1.registerSidebar)(context, () => {
        const { provider, apiKey, model } = getConfig();
        if (!apiKey) {
            vscode.window.showErrorMessage('CodeSense: Set codesense.apiKey in settings.');
            return null;
        }
        if (!model) {
            vscode.window.showErrorMessage('CodeSense: Set codesense.model in settings.');
            return null;
        }
        const providerImpl = PROVIDERS[provider];
        if (!providerImpl) {
            vscode.window.showErrorMessage(`CodeSense: Unknown provider "${provider}".`);
            return null;
        }
        return { provider: providerImpl, apiKey, model, providerName: provider };
    });
    context.subscriptions.push(vscode.commands.registerCommand('codesense.explainFile', async () => {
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
        await (0, explainer_1.explainFile)(providerImpl, apiKey, model, provider);
    }), vscode.commands.registerCommand('codesense.debugSelection', async () => {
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
        await (0, debugger_1.debugSelection)(providerImpl, apiKey, model, provider);
    }));
}
function deactivate() { }
