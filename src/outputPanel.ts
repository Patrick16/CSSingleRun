import * as vscode from 'vscode';

/**
 * Manages the output panel for displaying code execution results.
 */
export class OutputPanel {
  private outputChannel: vscode.OutputChannel;

  constructor() {
    this.outputChannel = vscode.window.createOutputChannel('FastCode Output');
  }

  /**
   * Show the output panel and display execution result.
   */
  show(
    stdout: string,
    stderr: string,
    exitCode: number | null,
    duration: number
  ): void {
    this.outputChannel.clear();
    this.outputChannel.show(true);

    this.outputChannel.appendLine('━━━ FastCode Output ━━━');
    this.outputChannel.appendLine('');

    if (stdout) {
      this.outputChannel.appendLine(stdout);
    }

    if (stderr) {
      this.outputChannel.appendLine('');
      this.outputChannel.appendLine('━━━ Errors ━━━');
      this.outputChannel.appendLine(stderr);
    }

    this.outputChannel.appendLine('');
    this.outputChannel.appendLine(
      `━━━ Exit code: ${exitCode ?? 'N/A'} | Duration: ${duration}ms ━━━`
    );
  }

  /**
   * Show a simple message in the output panel.
   */
  showMessage(message: string): void {
    this.outputChannel.clear();
    this.outputChannel.show(true);
    this.outputChannel.appendLine(message);
  }

  /**
   * Dispose the output channel.
   */
  dispose(): void {
    this.outputChannel.dispose();
  }
}
