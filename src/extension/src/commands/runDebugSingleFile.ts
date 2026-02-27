import * as vscode from 'vscode';
import * as path from 'path';
import { ProjectService } from '../services/projectService';
import { DotnetService, FrameworkVersion } from '../services/dotnetService';
import { ErrorHandler } from '../services/errorHandling';
import { FrameworkPicker } from '../ui/frameworkPicker';

/**
 * Run or debug a single C# file
 */
export async function runSingleFile(
	document: vscode.TextDocument,
	projectService: ProjectService,
	dotnetService: DotnetService,
	isDebug: boolean
): Promise<void> {
	const errorHandler = new ErrorHandler();

	try {
		// Check if .cs file
		if (document.languageId !== 'csharp') {
			throw new Error('File must be a C# file (.cs)');
		}

		// Save the document if unsaved
		if (document.isDirty) {
			await document.save();
		}

		// Check if dotnet is available
		const isDotnetAvailable = await dotnetService.isDotnetAvailable();
		if (!isDotnetAvailable) {
			throw new Error('dotnet CLI is not installed or not in PATH');
		}

		// Get or create project session
		let config = projectService.getConfig();
		if (!config) {
			// Initialize session with first framework or let user pick
			let framework = await dotnetService.getDefaultFramework();
			if (!framework) {
				const picker = new FrameworkPicker(dotnetService);
				framework = await picker.pick();
				if (!framework) {
					throw new Error('No framework selected');
				}
			}

			config = await projectService.initializeSession(document.uri.fsPath, framework);
			vscode.window.showInformationMessage(
				`Session initialized with framework: ${framework.name}`
			);
		}

		// Update the .cs file in the session
		const fs = require('fs');
		const sessionCsPath = path.join(config.projectPath, config.csFileName);
		fs.copyFileSync(document.uri.fsPath, sessionCsPath);

		// Run dotnet build
		vscode.window.showInformationMessage('Building project...');
		const buildOutput = await dotnetService.executeDotnetCommand(
			'build',
			config.projectPath
		);

		if (isDebug) {
			// Run with debugger (requires omnisharp or netcoredbg)
			vscode.window.showInformationMessage('Starting debug session...');
			const debugOutput = await dotnetService.executeDotnetCommand(
				`run`,
				config.projectPath
			);
			vscode.window.showInformationMessage('Program execution completed');
		} else {
			// Run without debugger
			vscode.window.showInformationMessage('Running project...');
			const runOutput = await dotnetService.executeDotnetCommand(
				`run`,
				config.projectPath
			);

			// Show output in terminal or output panel
			const terminal = vscode.window.createTerminal('FastCodeExt Output');
			terminal.sendText(runOutput);
			terminal.show();

			vscode.window.showInformationMessage('Program execution completed');
		}
	} catch (error) {
		errorHandler.handle(error, isDebug ? 'Failed to debug file' : 'Failed to run file');
	}
}
