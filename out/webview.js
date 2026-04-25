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
exports.escapeHtml = escapeHtml;
exports.markdownToHtml = markdownToHtml;
exports.buildHtml = buildHtml;
exports.getOrCreatePanel = getOrCreatePanel;
const vscode = __importStar(require("vscode"));
function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function markdownToHtml(md) {
    return md
        .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(code.trimEnd())}</code></pre>`)
        .replace(/`([^`]+)`/g, (_, c) => `<code>${escapeHtml(c)}</code>`)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        .replace(/^[-*] (.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`)
        .replace(/(?<!\>)\n\n(?!\s*<)/g, '</p><p>');
}
function buildHtml(badge, subtitle, meta, sections) {
    const sectionsHtml = sections.map((s, i) => {
        const diagram = s.mermaid
            ? `<div class="mermaid">${escapeHtml(s.mermaid)}</div>`
            : '';
        return `${i > 0 ? '<hr class="divider"/>' : ''}
<section>
  ${i > 0 ? `<h2 class="section-title">${escapeHtml(s.title)}</h2>` : ''}
  <div class="content"><p>${s.bodyHtml}</p></div>
  ${diagram}
</section>`;
    }).join('\n');
    return /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https://cdnjs.cloudflare.com; script-src 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; worker-src blob:;">
<title>CodeSense</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css"/>
<script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
<style>
  :root { --bg:#1e1e1e; --surface:#252526; --border:#3c3c3c; --text:#d4d4d4; --accent:#569cd6; --muted:#858585; --radius:6px; }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font:14px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; background:var(--bg); color:var(--text); padding:24px; }
  header { display:flex; align-items:center; gap:10px; margin-bottom:20px; border-bottom:1px solid var(--border); padding-bottom:14px; }
  header .badge { background:var(--accent); color:#fff; font-size:11px; font-weight:600; padding:2px 8px; border-radius:20px; text-transform:uppercase; letter-spacing:.5px; }
  header .meta { color:var(--muted); font-size:12px; font-family:monospace; }
  h1 { font-size:1.3em; color:#fff; margin:1em 0 .4em; }
  h2 { font-size:1.1em; color:#ccc; margin:1em 0 .4em; }
  h3 { font-size:1em; color:#bbb; margin:.8em 0 .3em; }
  p { margin:.6em 0; }
  ul { margin:.5em 0 .5em 1.4em; }
  li { margin:.25em 0; }
  code { font-family:"Fira Code","Cascadia Code",Consolas,monospace; font-size:.88em; background:#2d2d2d; padding:1px 5px; border-radius:3px; }
  pre { background:#1a1a1a; border:1px solid var(--border); border-radius:var(--radius); padding:14px 16px; overflow-x:auto; margin:.8em 0; }
  pre code { background:none; padding:0; font-size:.87em; }
  strong { color:#e0e0e0; }
  .content { max-width:780px; }
  .section-title { font-size:1.1em; color:#ccc; margin-bottom:16px; }
  .divider { border:none; border-top:1px solid var(--border); margin:28px 0; }
  .mermaid { max-width:780px; background:var(--surface); border:1px solid var(--border); border-radius:var(--radius); padding:20px; overflow-x:auto; text-align:center; margin-top:16px; }
  .mermaid svg { max-width:100%; height:auto; }
  .diagram-error { color:#f48771; font-size:12px; font-family:monospace; padding:12px; background:#2d1b1b; border:1px solid #6b2d2d; border-radius:var(--radius); }
</style>
</head>
<body>
<header>
  <span class="badge">${escapeHtml(badge)}</span>
  <span>${escapeHtml(subtitle)}</span>
  <span class="meta">${escapeHtml(meta)}</span>
</header>
${sectionsHtml}
<script>
  hljs.highlightAll();
  mermaid.initialize({ startOnLoad:false, theme:'dark', securityLevel:'loose' });
  document.querySelectorAll('.mermaid').forEach(async (el) => {
    const raw = el.textContent || '';
    try {
      const id = 'mermaid-' + Math.random().toString(36).slice(2);
      const { svg } = await mermaid.render(id, raw);
      el.innerHTML = svg;
    } catch(e) {
      el.innerHTML = '<div class="diagram-error">Failed to render diagram: ' + String(e) + '</div>';
    }
  });
</script>
</body>
</html>`;
}
let panel;
function getOrCreatePanel(title) {
    if (!panel) {
        panel = vscode.window.createWebviewPanel('codesense.panel', title, vscode.ViewColumn.Beside, { enableScripts: true, retainContextWhenHidden: true });
        panel.onDidDispose(() => { panel = undefined; });
    }
    else {
        panel.title = title;
        panel.reveal(vscode.ViewColumn.Beside, true);
    }
    return panel;
}
