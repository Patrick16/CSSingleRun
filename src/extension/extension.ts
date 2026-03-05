import * as vscode from 'vscode';
import * as path from 'path';
import { DotnetService } from './services/dotnetService';
import { ProjectService } from './services/projectService';
import { NugetService } from './services/nugetService';
import { FrameworkPicker } from './ui/frameworkPicker';
import { PackageManager } from './ui/packageManager';
import { ErrorHandler } from './services/errorHandling';
import { disposeAllRunTerminals, disposeRunTerminalForFile, runSingleFile, unregisterRunTerminal } from './commands/runDebugSingleFile';
import { exportProject } from './commands/exportProject';

let activeProjectService: ProjectService | null = null;
const CONFIG_SECTION = 'cssinglerun';
const ASK_BEFORE_CLOSE_SETTING = 'askBeforeClosingFile';

async function setAskBeforeClosingFile(enabled: boolean): Promise<void> {
	await vscode.workspace.getConfiguration(CONFIG_SECTION).update(
		ASK_BEFORE_CLOSE_SETTING,
		enabled,
		vscode.ConfigurationTarget.Global
	);
}

function shouldAskBeforeClosingFile(): boolean {
	return vscode.workspace.getConfiguration(CONFIG_SECTION).get<boolean>(ASK_BEFORE_CLOSE_SETTING, true);
}

async function askCloseBehaviorAndPreference(): Promise<'cleanup' | 'export'> {
	const choice = await vscode.window.showWarningMessage(
		'Close this file session?',
		{
			modal: true,
			detail: 'Yes: clean up temp project now. No: export project first, then clean up.'
		},
		'Yes',
		'No',
		"Don't show again"
	);

	if (choice === "Don't show again") {
		await setAskBeforeClosingFile(false);
		return 'cleanup';
	}

	const showAgainSelection = await vscode.window.showQuickPick(
		[
			{
				label: 'Show again before closing file',
				picked: true
			}
		],
		{
			canPickMany: true,
			title: 'Close File Preference',
			placeHolder: 'Uncheck to stop showing this prompt (can be re-enabled from context menu)'
		}
	);

	if (showAgainSelection !== undefined) {
		const showAgain = showAgainSelection.length > 0;
		await setAskBeforeClosingFile(showAgain);
	}

	if (choice === 'No') {
		return 'export';
	}

	return 'cleanup';
}

export async function activate(context: vscode.ExtensionContext) {
	console.log('CSSingleRun extension activated');

	// Initialize services
	const dotnetService = new DotnetService();
	const projectService = new ProjectService();
	activeProjectService = projectService;
	const nugetService = new NugetService();
	const errorHandler = new ErrorHandler();
	const frameworkPicker = new FrameworkPicker(dotnetService);
	const packageManager = new PackageManager(nugetService, projectService);

	await projectService.cleanupStaleSessions(0);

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
			const editor = vscode.window.activeTextEditor;
			if (!editor || editor.document.languageId !== 'csharp') {
				vscode.window.showErrorMessage('Open a C# file first to initialize package management');
				return;
			}

			const filePath = editor.document.uri.fsPath;
			let config = projectService.getConfig(filePath);
			if (!config) {
				const framework = await dotnetService.getDefaultFramework();
				if (!framework) {
					vscode.window.showErrorMessage('No .NET SDK detected. Install .NET SDK to manage packages');
					return;
				}

				await projectService.initializeSession(filePath, framework);
			}

			await packageManager.show(filePath);
		} catch (error) {
			errorHandler.handle(error, 'Failed to manage packages');
		}
	});

	const removePackageCmd = vscode.commands.registerCommand('extension.removePackage', async () => {
		try {
			const editor = vscode.window.activeTextEditor;
			if (!editor || editor.document.languageId !== 'csharp') {
				vscode.window.showErrorMessage('Open a C# file first to remove packages');
				return;
			}

			const filePath = editor.document.uri.fsPath;
			if (!projectService.getConfig(filePath)) {
				vscode.window.showErrorMessage('No active session. Run or manage packages for a C# file first.');
				return;
			}

			await packageManager.removeFromSession(filePath);
		} catch (error) {
			errorHandler.handle(error, 'Failed to remove package');
		}
	});

	const showSessionInfoCmd = vscode.commands.registerCommand('extension.showSessionInfo', async () => {
		try {
			const editor = vscode.window.activeTextEditor;
			const filePath = editor && editor.document.languageId === 'csharp' ? editor.document.uri.fsPath : undefined;
			const info = projectService.getSessionInfo(filePath);
			if (!info) {
				vscode.window.showInformationMessage('No active session. Run a C# file to create one.');
				return;
			}

			const packageText = info.packages.length > 0
				? info.packages.map(pkg => `${pkg.id}@${pkg.version}`).join(', ')
				: 'None';

			vscode.window.showInformationMessage(
				`Session: ${info.framework} | Packages (${info.packageCount}): ${packageText}`
			);
		} catch (error) {
			errorHandler.handle(error, 'Failed to show session info');
		}
	});

	// Register command: Export Project
	const exportCmd = vscode.commands.registerCommand('extension.exportProject', async () => {
		try {
			const editor = vscode.window.activeTextEditor;
			const filePath = editor && editor.document.languageId === 'csharp' ? editor.document.uri.fsPath : undefined;
			await exportProject(projectService, filePath);
		} catch (error) {
			errorHandler.handle(error, 'Failed to export project');
		}
	});

	const toggleAskBeforeCloseCmd = vscode.commands.registerCommand('extension.toggleAskBeforeClosingFile', async () => {
		const nextValue = !shouldAskBeforeClosingFile();
		await setAskBeforeClosingFile(nextValue);
		vscode.window.showInformationMessage(
			nextValue
				? 'Ask-before-closing prompt enabled.'
				: 'Ask-before-closing prompt disabled. File close now uses default cleanup.'
		);
	});

	const closeTerminalCleanup = vscode.window.onDidCloseTerminal((terminal) => {
		unregisterRunTerminal(terminal);
	});

	const closeDocCleanup = vscode.workspace.onDidCloseTextDocument(async (document) => {
		try {
			if (document.languageId !== 'csharp') {
				return;
			}

			const stillOpen = vscode.workspace.textDocuments.some(doc =>
				doc.languageId === 'csharp' && doc.uri.fsPath === document.uri.fsPath
			);

			if (!stillOpen) {
				const filePath = document.uri.fsPath;
				disposeRunTerminalForFile(filePath);

				const hasSession = !!projectService.getConfig(filePath);
				if (hasSession && shouldAskBeforeClosingFile()) {
					const behavior = await askCloseBehaviorAndPreference();
					if (behavior === 'export') {
						await exportProject(projectService, filePath);
					}
				}

				try {
					await projectService.cleanupSessionForFile(filePath);
				} catch (cleanupError) {
					vscode.window.showWarningMessage(
						`Failed to remove temp project for ${path.basename(filePath)}. Ensure terminal/process is closed, then run the file again or close VS Code.`
					);
					console.error('CSSingleRun cleanup-on-close error:', cleanupError);
				}
			}
		} catch (error) {
			console.error('CSSingleRun close-file handler error:', error);
		}
	});

	context.subscriptions.push(
		selectFrameworkCmd,
		runCmd,
		debugCmd,
		managePackagesCmd,
		removePackageCmd,
		showSessionInfoCmd,
		exportCmd,
		toggleAskBeforeCloseCmd,
		closeTerminalCleanup,
		closeDocCleanup
	);
}

export function deactivate() {
	disposeAllRunTerminals();
	if (activeProjectService) {
		void activeProjectService.cleanupSession();
		activeProjectService = null;
	}
	console.log('CSSingleRun extension deactivated');
}
