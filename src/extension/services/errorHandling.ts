import * as vscode from 'vscode';

export class ErrorHandler {
	/**
	 * Handle and display errors
	 */
	handle(error: any, context: string = 'An error occurred'): void {
		let message = context;

		if (error instanceof Error) {
			message = `${context}: ${error.message}`;
		} else if (typeof error === 'string') {
			message = `${context}: ${error}`;
		}

		console.error(message, error);
		vscode.window.showErrorMessage(message);
	}

	/**
	 * Handle NuGet-specific errors
	 */
	handleNugetError(error: any): void {
		if (error.message && error.message.includes('network')) {
			vscode.window.showErrorMessage(
				'Network error while accessing NuGet. Please check your internet connection.',
				'Retry'
			);
		} else if (error.message && error.message.includes('package')) {
			vscode.window.showErrorMessage(
				'Package error. The package may not exist or be incompatible with your framework.'
			);
		} else {
			this.handle(error, 'NuGet operation failed');
		}
	}

	/**
	 * Handle framework errors
	 */
	handleFrameworkError(error: any): void {
		if (error.message && error.message.includes('No .NET')) {
			vscode.window.showErrorMessage(
				'No .NET frameworks found. Please install .NET SDK.',
				'Install .NET'
			).then(selection => {
				if (selection === 'Install .NET') {
					vscode.env.openExternal(vscode.Uri.parse('https://dotnet.microsoft.com/download'));
				}
			});
		} else {
			this.handle(error, 'Framework detection failed');
		}
	}

	/**
	 * Handle file operation errors
	 */
	handleFileError(error: any): void {
		if (error.code === 'ENOENT') {
			this.handle(error, 'File not found');
		} else if (error.code === 'EACCES') {
			this.handle(error, 'Permission denied. Check file permissions');
		} else if (error.code === 'EEXIST') {
			this.handle(error, 'File or directory already exists');
		} else {
			this.handle(error, 'File operation failed');
		}
	}

	/**
	 * Handle export errors
	 */
	handleExportError(error: any): void {
		if (error.message && error.message.includes('Directory already exists')) {
			vscode.window.showErrorMessage('Export destination already exists. Please choose another location.');
		} else if (error.code === 'EACCES') {
			vscode.window.showErrorMessage('Export failed: Permission denied. Check directory permissions.');
		} else {
			this.handle(error, 'Export failed');
		}
	}

	/**
	 * Handle terminal run/cancel errors
	 */
	handleTerminalError(error: any): void {
		this.handle(error, 'Terminal run operation failed');
	}
}
