import * as vscode from 'vscode';
import * as path from 'path';
import { AIProvider } from './providers';
import { explainFileByUri } from './explainer';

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

export class FileItem extends vscode.TreeItem {
  constructor(
    public readonly uri: vscode.Uri,
    public readonly isDirectory: boolean
  ) {
    const label = path.basename(uri.fsPath);
    super(
      label,
      isDirectory
        ? vscode.TreeItemCollapsibleState.Collapsed
        : vscode.TreeItemCollapsibleState.None
    );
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
    } else {
      this.iconPath = vscode.ThemeIcon.Folder;
    }
  }
}

type AnyItem = FileItem | NoFolderItem;

export class WorkspaceFilesProvider implements vscode.TreeDataProvider<AnyItem> {
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<AnyItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: AnyItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: AnyItem): Promise<AnyItem[]> {
    const root = element instanceof FileItem ? element.uri : this.workspaceRoot();
    if (!root) {
      return [new NoFolderItem()];
    }

    const EXCLUDED = new Set(['node_modules', '.git', 'out', 'dist']);
    const entries = await vscode.workspace.fs.readDirectory(root);
    return entries
      .filter(([name]) => !name.startsWith('.') && !EXCLUDED.has(name))
      .sort(([a, aType], [b, bType]) => {
        if (aType !== bType) { return aType === vscode.FileType.Directory ? -1 : 1; }
        return a.localeCompare(b);
      })
      .map(([name, type]) =>
        new FileItem(
          vscode.Uri.joinPath(root, name),
          type === vscode.FileType.Directory
        )
      ) as AnyItem[];
  }

  private workspaceRoot(): vscode.Uri | undefined {
    return vscode.workspace.workspaceFolders?.[0]?.uri;
  }
}

export function registerSidebar(
  context: vscode.ExtensionContext,
  getProviderArgs: () => { provider: AIProvider; apiKey: string; model: string; providerName: string } | null
): void {
  const treeProvider = new WorkspaceFilesProvider();

  const treeView = vscode.window.createTreeView<AnyItem>('codesenseFiles', {
    treeDataProvider: treeProvider,
    showCollapseAll: true,
  });

  const watcher = vscode.workspace.createFileSystemWatcher('**/*');
  watcher.onDidCreate(() => treeProvider.refresh());
  watcher.onDidDelete(() => treeProvider.refresh());

  context.subscriptions.push(
    treeView,
    watcher,

    vscode.commands.registerCommand('codesense.refreshFiles', () => treeProvider.refresh()),

    vscode.commands.registerCommand('codesense.openAndExplain', async (uri: vscode.Uri) => {
      const doc = await vscode.workspace.openTextDocument(uri);
      await vscode.window.showTextDocument(doc, { preview: false, preserveFocus: false });
      const args = getProviderArgs();
      if (!args) { return; }
      await explainFileByUri(uri, args.provider, args.apiKey, args.model, args.providerName);
    }),

    vscode.commands.registerCommand('codesense.explainFileFromTree', async (item: AnyItem) => {
      if (!(item instanceof FileItem)) { return; }
      const doc = await vscode.workspace.openTextDocument(item.uri);
      await vscode.window.showTextDocument(doc, { preview: false, preserveFocus: false });
      const args = getProviderArgs();
      if (!args) { return; }
      await explainFileByUri(item.uri, args.provider, args.apiKey, args.model, args.providerName);
    })
  );
}
