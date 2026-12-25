import * as path from 'path';
import * as fs from 'fs';
import * as vscode from 'vscode';

const REMOTE_URL = 'https://vulpos.pages.dev/';

export function activate(context: vscode.ExtensionContext) {

	const disposable = vscode.commands.registerCommand('lvos.open', () => {
		openVulpOS(context);
	});

	context.subscriptions.push(disposable);
}

function openVulpOS(context: vscode.ExtensionContext) {
	const windowApi = vscode.window as any;
	if (typeof windowApi.createWebviewPanel === 'function') {
		openWebviewPanel(context);
	} else {
		openPreviewHtml(context);
	}
}

function modernIndexPath(context: vscode.ExtensionContext): string {
	const offline = path.join(context.extensionPath, 'offline', 'modern', 'index.html');
	if (fs.existsSync(offline)) {
		return offline;
	}
	return path.join(context.extensionPath, 'LVOS-dist', 'modern', 'index.html');
}

function previewHtmlPath(context: vscode.ExtensionContext): string {
	return path.join(context.extensionPath, 'preview', 'lvos-preview.html');
}

function toWebviewUri(panel: any, fileUri: vscode.Uri): vscode.Uri {
	if (panel.webview && typeof panel.webview.asWebviewUri === 'function') {
		return panel.webview.asWebviewUri(fileUri);
	}
	return fileUri.with({ scheme: 'vscode-resource' });
}

function openWebviewPanel(context: vscode.ExtensionContext) {
	const localIndex = vscode.Uri.file(modernIndexPath(context));
	const localRoot = vscode.Uri.file(path.dirname(localIndex.fsPath));

	const panel = (vscode.window as any).createWebviewPanel(
		'VulpOSWebView',
		'VulpOS',
		vscode.ViewColumn.One,
		{
			enableScripts: true,
			localResourceRoots: [localRoot]
		}
	);

	const localUrl = toWebviewUri(panel, localIndex).toString();
	panel.webview.html = getWebviewHtml(localUrl);
}

function getWebviewHtml(localUrl: string): string {
	const remote = JSON.stringify(REMOTE_URL);
	const local = JSON.stringify(localUrl);
	return `<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src https: http: vscode-resource: vscode-webview-resource:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src https: http:;">
	<title>VulpOS</title>
	<style>
		html, body { display: flex; }
		html, body, iframe { width: 100%; height: 100%; margin: 0; padding: 0; border: 0; }
	</style>
</head>
<body>
	<iframe id="frame" title="VulpOS"></iframe>
	<script>
		(function () {
			var remote = ${remote};
			var local = ${local};
			var frame = document.getElementById('frame');
			function showRemote() { frame.src = remote; }
			function showLocal() { frame.src = local; }
			if (typeof navigator !== 'undefined' && navigator.onLine === false) { showLocal(); return; }
			var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
			var timer = setTimeout(function () {
				if (ctrl) { try { ctrl.abort(); } catch (e) {} }
				showLocal();
			}, 2500);
			var opts = { mode: 'no-cors', cache: 'no-store' };
			if (ctrl) { opts.signal = ctrl.signal; }
			fetch(remote, opts).then(function () {
				clearTimeout(timer);
				showRemote();
			}).catch(function () {
				clearTimeout(timer);
				showLocal();
			});
		})();
	</script>
</body>
</html>`;
}

function openPreviewHtml(context: vscode.ExtensionContext) {
	const localIndex = modernIndexPath(context);
	if (fs.existsSync(localIndex)) {
		vscode.commands.executeCommand(
			'vscode.previewHtml',
			vscode.Uri.file(previewHtmlPath(context)),
			vscode.ViewColumn.One
		).then(
			undefined,
			() => openExternal()
		);
	} else {
		openExternal();
	}
}

function openExternal() {
	vscode.commands.executeCommand(
		'vscode.open',
		vscode.Uri.parse(REMOTE_URL)
	).then(
		undefined,
		(err) => vscode.window.showErrorMessage(
			`VulpOS: could not open VulpOS (needs VS Code 1.0+). ${err.message || err}`)
	);
}

export function deactivate() {}