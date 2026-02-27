import * as vscode from 'vscode';
import { DotnetService } from './services/dotnetService';
import { ProjectService } from './services/projectService';
import { NugetService } from './services/nugetService';
import { FrameworkPicker } from './ui/frameworkPicker';
import { PackageManager } from './ui/packageManager';
import { ErrorHandler } from './services/errorHandling';
import { runSingleFile } from './commands/runDebugSingleFile';
import { exportProject } from './commands/exportProject';

export async function activate(context: vscode.ExtensionContext) {
	console.log('FastCodeExt extension activated');

	// Initialize services
	const dotnetService = new DotnetService();
	const projectService = new ProjectService();
	const nugetService = new NugetService();
	const errorHandler = new ErrorHandler();
	const frameworkPicker = new FrameworkPicker(dotnetService);
	const packageManager = new PackageManager(nugetService, projectService);

	// Register command: Select Framework
	const selectFrameworkCmd = vscode.commands.registerCommand('extension.selectFramework', async () => {
		try {
			await frameworkPicker.pick();
		} catch (error) {
			errorHandler.handle(error, 'Failed to select framework');
		}
	});

	// Register command: Run Single File
	const runCmd = vscode.commands.registerCommand('extension.runSingleFile', async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor || editor.document.languageId !== 'csharp') {
			vscode.window.showErrorMessage('Please open a C# file to run');
			return;
		}
		try {
			await runSingleFile(editor.document, projectService, dotnetService, false);
		} catch (error) {
			errorHandler.handle(error, 'Failed to run file');
		}
	});

	// Register command: Debug Single File
	const debugCmd = vscode.commands.registerCommand('extension.debugSingleFile', async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor || editor.document.languageId !== 'csharp') {
			vscode.window.showErrorMessage('Please open a C# file to debug');
			return;
		}
		try {
			await runSingleFile(editor.document, projectService, dotnetService, true);
		} catch (error) {
			errorHandler.handle(error, 'Failed to debug file');
		}
	});

	// Register command: Manage Packages
	const managePackagesCmd = vscode.commands.registerCommand('extension.managePackages', async () => {
		try {
			await packageManager.show();
		} catch (error) {
			errorHandler.handle(error, 'Failed to manage packages');
		}
	});

	// Register command: Export Project
	const exportCmd = vscode.commands.registerCommand('extension.exportProject', async () => {
		try {
			await exportProject(projectService);
		} catch (error) {
			errorHandler.handle(error, 'Failed to export project');
		}
	});

	context.subscriptions.push(selectFrameworkCmd, runCmd, debugCmd, managePackagesCmd, exportCmd);
}

export function deactivate() {
	console.log('FastCodeExt extension deactivated');
}
