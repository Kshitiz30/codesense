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
exports.WorkspaceFilesProvider = exports.FileItem = void 0;
exports.registerSidebar = registerSidebar;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const explainer_1 = require("./explainer");
class NoFolderItem extends vscode.TreeItem {
    constructor() {
        super('Open a folder to see files', vscode.TreeItemCollapsibleState.None);
        this.iconPath = new vscode.ThemeIcon('folder-opened');
        this.command = {
            command: 'vscode.openFolder',
            title: 'Open Folder',
        };
    }
}
class FileItem extends vscode.TreeItem {
    constructor(uri, isDirectory) {
        const label = path.basename(uri.fsPath);
        super(label, isDirectory
            ? vscode.TreeItemCollapsibleState.Collapsed
            : vscode.TreeItemCollapsibleState.None);
        this.uri = uri;
        this.isDirectory = isDirectory;
        this.resourceUri = uri;
        this.tooltip = uri.fsPath;
        if (!isDirectory) {
            this.contextValue = 'codesenseFile';
            this.command = {
                command: 'codesense.openAndExplain',
                title: 'Open File',
                arguments: [uri],
            };
            this.iconPath = vscode.ThemeIcon.File;
        }
        else {
            this.iconPath = vscode.ThemeIcon.Folder;
        }
    }
}
exports.FileItem = FileItem;
class WorkspaceFilesProvider {
    constructor() {
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
    }
    refresh() {
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(element) {
        return element;
    }
    async getChildren(element) {
        const root = element instanceof FileItem ? element.uri : this.workspaceRoot();
        if (!root) {
            return [new NoFolderItem()];
        }
        const EXCLUDED = new Set(['node_modules', '.git', 'out', 'dist']);
        const entries = await vscode.workspace.fs.readDirectory(root);
        return entries
            .filter(([name]) => !name.startsWith('.') && !EXCLUDED.has(name))
            .sort(([a, aType], [b, bType]) => {
            if (aType !== bType) {
                return aType === vscode.FileType.Directory ? -1 : 1;
            }
            return a.localeCompare(b);
        })
            .map(([name, type]) => new FileItem(vscode.Uri.joinPath(root, name), type === vscode.FileType.Directory));
    }
    workspaceRoot() {
        return vscode.workspace.workspaceFolders?.[0]?.uri;
    }
}
exports.WorkspaceFilesProvider = WorkspaceFilesProvider;
function registerSidebar(context, getProviderArgs) {
    const treeProvider = new WorkspaceFilesProvider();
    const treeView = vscode.window.createTreeView('codesenseFiles', {
        treeDataProvider: treeProvider,
        showCollapseAll: true,
    });
    const watcher = vscode.workspace.createFileSystemWatcher('**/*');
    watcher.onDidCreate(() => treeProvider.refresh());
    watcher.onDidDelete(() => treeProvider.refresh());
    context.subscriptions.push(treeView, watcher, vscode.commands.registerCommand('codesense.refreshFiles', () => treeProvider.refresh()), vscode.commands.registerCommand('codesense.openAndExplain', async (uri) => {
        const doc = await vscode.workspace.openTextDocument(uri);
        await vscode.window.showTextDocument(doc, { preview: false, preserveFocus: false });
        const args = getProviderArgs();
        if (!args) {
            return;
        }
        await (0, explainer_1.explainFileByUri)(uri, args.provider, args.apiKey, args.model, args.providerName);
    }), vscode.commands.registerCommand('codesense.explainFileFromTree', async (item) => {
        if (!(item instanceof FileItem)) {
            return;
        }
        const doc = await vscode.workspace.openTextDocument(item.uri);
        await vscode.window.showTextDocument(doc, { preview: false, preserveFocus: false });
        const args = getProviderArgs();
        if (!args) {
            return;
        }
        await (0, explainer_1.explainFileByUri)(item.uri, args.provider, args.apiKey, args.model, args.providerName);
    }));
}
