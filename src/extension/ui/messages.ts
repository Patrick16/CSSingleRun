import * as vscode from 'vscode';

export class Messages {
	// Framework messages
	static showFrameworkSelectionHelp(): void {
		const message = `
Select a .NET framework version to use for running/debugging your C# file.
Your choice will be saved for the session.
		`;
		vscode.window.showInformationMessage(message.trim());
	}

	static showNoFrameworksDetected(): void {
		vscode.window.showErrorMessage(
			'No .NET frameworks found. Please install .NET SDK from https://dotnet.microsoft.com/download',
			'Install .NET'
		).then(selection => {
			if (selection === 'Install .NET') {
				vscode.env.openExternal(vscode.Uri.parse('https://dotnet.microsoft.com/download'));
			}
		});
	}

	// Package management messages
	static showPackageSearchHelp(): void {
		vscode.window.showInformationMessage(
			'Search for NuGet packages and add them to your project. Installed packages will appear at the top.'
		);
	}

	static showPackageInstalled(packageId: string, version: string): void {
		vscode.window.showInformationMessage(`Package installed: ${packageId}@${version}`);
	}

	static showPackageRemoved(packageId: string): void {
		vscode.window.showInformationMessage(`Package removed: ${packageId}`);
	}

	// Run/Debug messages
	static showFileNotCs(): void {
		vscode.window.showErrorMessage('Please open a C# file (.cs) to run/debug');
	}

	static showNoDotnet(): void {
		vscode.window.showErrorMessage(
			'dotnet CLI is not installed or not in PATH. Please install .NET SDK.',
			'Install .NET'
		).then(selection => {
			if (selection === 'Install .NET') {
				vscode.env.openExternal(vscode.Uri.parse('https://dotnet.microsoft.com/download'));
			}
		});
	}

	static showBuildStarted(): void {
		vscode.window.showInformationMessage('Building project...');
	}

	static showBuildFailed(error: string): void {
		vscode.window.showErrorMessage(`Build failed: ${error}`);
	}

	static showRunStarted(): void {
		vscode.window.showInformationMessage('Running project...');
	}

	static showTerminalRunStarted(): void {
		vscode.window.showInformationMessage('Program started in terminal. Use Ctrl+C in the terminal to stop execution.');
	}

	static showDidebugStarted(): void {
		vscode.window.showInformationMessage('Debug session started. Set breakpoints and continue.');
	}

	static showExecutionCompleted(): void {
		vscode.window.showInformationMessage('Program execution completed');
	}

	// Export messages
	static showNoActiveSession(): void {
		vscode.window.showErrorMessage('No active project session. Run or debug a file first.');
	}

	static showExportStarted(): void {
		vscode.window.showInformationMessage('Exporting project...');
	}

	static showExportCompleted(path: string): void {
		vscode.window.showInformationMessage(
			`Project exported successfully to: ${path}`,
			'Open Folder'
		).then(selection => {
			if (selection === 'Open Folder') {
				vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.file(path));
			}
		});
	}

	static showExportFailed(error: string): void {
		if (error.includes('already exists')) {
			vscode.window.showErrorMessage('Export destination already exists. Choose another location.');
		} else if (error.includes('Permission')) {
			vscode.window.showErrorMessage('Export failed: Permission denied. Check directory permissions.');
		} else {
			vscode.window.showErrorMessage(`Export failed: ${error}`);
		}
	}
}
