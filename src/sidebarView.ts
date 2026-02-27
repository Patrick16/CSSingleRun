import * as vscode from 'vscode';

/**
 * Legacy sidebar stub - no longer used in C# context menu architecture.
 * Kept for backward compatibility only.
 */
export class LanguageSelectorPanel implements vscode.WebviewViewProvider {
  public static readonly viewId = 'fastcode.selector';

  resolveWebviewView(
    _webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    // No longer used - context menu handles C# run/debug
  }
}
