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
const CLOSE_CLEANUP_MAX_RETRIES = 8;
const CLOSE_CLEANUP_BASE_DELAY_MS = 400;
const pendingCleanupTimers = new Map<string, NodeJS.Timeout>();
let isPromptingRemainingSessions = false;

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

function isTransientCleanupLockError(error: unknown): boolean {
	const maybeError = error as { code?: string; message?: string };
	const code = maybeError?.code || '';
	const message = maybeError?.message || '';
	return code === 'EBUSY' || code === 'EPERM' || code === 'ENOTEMPTY'
		|| message.includes('EBUSY')
		|| message.includes('EPERM')
		|| message.includes('ENOTEMPTY');
}

async function cleanupSessionWithBackoff(projectService: ProjectService, filePath: string, attempt: number = 1): Promise<void> {
	try {
		await projectService.cleanupSessionForFile(filePath);
		const existingTimer = pendingCleanupTimers.get(filePath);
		if (existingTimer) {
			clearTimeout(existingTimer);
			pendingCleanupTimers.delete(filePath);
		}
		return;
	} catch (cleanupError) {
		if (isTransientCleanupLockError(cleanupError) && attempt < CLOSE_CLEANUP_MAX_RETRIES) {
			const delayMs = CLOSE_CLEANUP_BASE_DELAY_MS * attempt;
			const existingTimer = pendingCleanupTimers.get(filePath);
			if (existingTimer) {
				clearTimeout(existingTimer);
			}

			const timer = setTimeout(() => {
				void cleanupSessionWithBackoff(projectService, filePath, attempt + 1);
			}, delayMs);
			pendingCleanupTimers.set(filePath, timer);
			return;
		}

		pendingCleanupTimers.delete(filePath);
		vscode.window.showWarningMessage(
			`Failed to remove temp project for ${path.basename(filePath)} after retries. Ensure the process is stopped, then close the file again.`
		);
		console.error('CSSingleRun cleanup-on-close error:', cleanupError);
	}
}

async function askCloseBehaviorAndPreference(): Promise<'cleanup' | 'export' | 'cancel'> {
	const choice = await vscode.window.showWarningMessage(
		'Do you want to export file as project?',
		{
			modal: true,
		},
		'Yes',
		'No'
	);

	if (choice === 'Yes') {
		return 'export';
	}
	if (choice === undefined) {
		return 'cancel';
	}

	return 'cleanup';
}

async function resolveCloseBehavior(
	projectService: ProjectService,
	filePath: string,
	uriToReopenOnCancel?: vscode.Uri
): Promise<'proceed' | 'cancel'> {
	if (!shouldAskBeforeClosingFile()) {
		return 'proceed';
	}

	const hasSession = !!projectService.getConfig(filePath);
	if (!hasSession) {
		return 'proceed';
	}

	const behavior = await askCloseBehaviorAndPreference();
	if (behavior === 'export') {
		await exportProject(projectService, filePath);
	}

	if (behavior === 'cancel') {
		if (uriToReopenOnCancel) {
			try {
				await vscode.window.showTextDocument(uriToReopenOnCancel, {
					preview: false,
					preserveFocus: false,
				});
			} catch {
				// Ignore reopen failures
			}
		}

		return 'cancel';
	}

	return 'proceed';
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

				const closeDecision = await resolveCloseBehavior(projectService, filePath, document.uri);
				if (closeDecision === 'cancel') {
					return;
				}

				await cleanupSessionWithBackoff(projectService, filePath);
			}
		} catch (error) {
			console.error('CSSingleRun close-file handler error:', error);
		}
	});

	const visibleEditorsWatcher = vscode.window.onDidChangeVisibleTextEditors(async (editors) => {
		if (editors.length > 0 || !shouldAskBeforeClosingFile() || isPromptingRemainingSessions) {
			return;
		}

		isPromptingRemainingSessions = true;
		try {
			for (const filePath of projectService.getSessionFilePaths()) {
				const closeDecision = await resolveCloseBehavior(projectService, filePath);
				if (closeDecision === 'cancel') {
					continue;
				}

				await cleanupSessionWithBackoff(projectService, filePath);
			}
		} catch (error) {
			console.error('CSSingleRun shutdown close-flow error:', error);
		} finally {
			isPromptingRemainingSessions = false;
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
		closeDocCleanup,
		visibleEditorsWatcher
	);
}

export async function deactivate(): Promise<void> {
	for (const timer of pendingCleanupTimers.values()) {
		clearTimeout(timer);
	}
	pendingCleanupTimers.clear();

	disposeAllRunTerminals();
	if (activeProjectService) {
		await activeProjectService.cleanupSession();
		activeProjectService = null;
	}
	console.log('CSSingleRun extension deactivated');
}
