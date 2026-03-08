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
let extensionContext: vscode.ExtensionContext | null = null;
const CONFIG_SECTION = 'cssinglerun';
const ASK_BEFORE_CLOSE_SETTING = 'askBeforeClosingFile';
const ASK_BEFORE_CLOSE_CONTEXT_KEY = 'cssinglerun.askBeforeClosingFileEnabled';
const CLOSE_CLEANUP_MAX_RETRIES = 8;
const CLOSE_CLEANUP_BASE_DELAY_MS = 400;
const SHUTDOWN_CLEANUP_MAX_ATTEMPTS = 3;
const SHUTDOWN_CLEANUP_BASE_DELAY_MS = 500;
const pendingCleanupTimers = new Map<string, NodeJS.Timeout>();
let isDeactivating = false;

function delay(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms));
}

async function setAskBeforeClosingFile(enabled: boolean): Promise<void> {
	const strictBoolean = enabled === true;
	await vscode.workspace.getConfiguration(CONFIG_SECTION).update(
		ASK_BEFORE_CLOSE_SETTING,
		strictBoolean,
		vscode.ConfigurationTarget.Global
	);
	console.log(`[CSSingleRun] Updated setting "${ASK_BEFORE_CLOSE_SETTING}" to ${strictBoolean}`);
	await vscode.commands.executeCommand('setContext', ASK_BEFORE_CLOSE_CONTEXT_KEY, strictBoolean);
	console.log(`[CSSingleRun] Set context key "${ASK_BEFORE_CLOSE_CONTEXT_KEY}" to ${strictBoolean}`);
}

async function syncAskBeforeClosingFileContext(): Promise<void> {
	const enabled = shouldAskBeforeClosingFile();
	console.log(`[CSSingleRun] Setting context key "${ASK_BEFORE_CLOSE_CONTEXT_KEY}" to ${enabled}`);
	await vscode.commands.executeCommand('setContext', ASK_BEFORE_CLOSE_CONTEXT_KEY, enabled);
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


export async function activate(context: vscode.ExtensionContext) {
	console.log('CSSingleRun extension activated');

	extensionContext = context;

	// Initialize services
	const dotnetService = new DotnetService();
	const projectService = new ProjectService();
	activeProjectService = projectService;
	const nugetService = new NugetService();
	const errorHandler = new ErrorHandler();
	const frameworkPicker = new FrameworkPicker(dotnetService);
	const packageManager = new PackageManager(nugetService, projectService);

	// Sync context key for menu checkmark on startup
	await syncAskBeforeClosingFileContext();

	// Watch for configuration changes to keep context key in sync
	const configChangeListener = vscode.workspace.onDidChangeConfiguration(async e => {
		if (e.affectsConfiguration(`${CONFIG_SECTION}.${ASK_BEFORE_CLOSE_SETTING}`)) {
			await syncAskBeforeClosingFileContext();
		}
	});

	// Remove any orphan temp sessions left from prior shutdown/crash.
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
		console.log(`[CSSingleRun] Toggle command: changing setting to ${nextValue}`);
		await setAskBeforeClosingFile(nextValue);
		console.log(`[CSSingleRun] Toggle command: context key updated, value is now ${shouldAskBeforeClosingFile()}`);
		vscode.window.showInformationMessage(
			nextValue
				? 'Ask-before-closing prompt enabled.'
				: 'Ask-before-closing prompt disabled. File close now uses default cleanup.'
		);
	});

	const closeTerminalCleanup = vscode.window.onDidCloseTerminal((terminal) => {
		unregisterRunTerminal(terminal);
	});

	// Track files awaiting reopen to ensure onDidCloseTextDocument fires again
	const filesAwaitingReopen = new Set<string>();

	const closeDocCleanup = vscode.workspace.onDidCloseTextDocument(async (document) => {
		try {
			if (isDeactivating) {
				return; // Let deactivate() handle shutdown cleanup
			}
			if (document.languageId !== 'csharp') {
				return;
			}

			const filePath = document.uri.fsPath;

			// Check if document is still open in any tab
			const isStillOpen = vscode.window.tabGroups.all.some(group =>
				group.tabs.some(tab =>
					tab.input instanceof vscode.TabInputText &&
					tab.input.uri.fsPath === filePath
				)
			);

			if (isStillOpen) {
				console.log(`[CSSingleRun] Document still open in tab: ${filePath}`);
				return;
			}

			// If document was just reopened after Cancel, skip initial processing
			if (filesAwaitingReopen.has(filePath)) {
				console.log(`[CSSingleRun] Document closed again after Cancel reopen: ${filePath}`);
				filesAwaitingReopen.delete(filePath);
			}

			const hasSession = !!projectService.getConfig(filePath);
			if (!hasSession) {
				disposeRunTerminalForFile(filePath);
				return;
			}

			if (shouldAskBeforeClosingFile()) {
				const behavior = await askCloseBehaviorAndPreference();
				if (behavior === 'cancel') {
					console.log(`[CSSingleRun] User cancelled close for: ${filePath}, reopening...`);
					filesAwaitingReopen.add(filePath);
					
					// Defer reopen with extended timeout to ensure VS Code fully processes the close event.
					// Using vscode.open command is more reliable than manual openTextDocument+showTextDocument
					// because it goes through VS Code's standard command pipeline and properly resets document state.
					// The longer delay (500ms) ensures the next user close will trigger onDidCloseTextDocument again.
					setTimeout(() => {
						vscode.commands.executeCommand('vscode.open', vscode.Uri.file(filePath)).then(
							() => {
								console.log(`[CSSingleRun] Document reopened successfully: ${filePath}`);
							},
							(err: unknown) => {
								filesAwaitingReopen.delete(filePath);
								console.error(`[CSSingleRun] Failed to reopen document via vscode.open: ${filePath}`, err);
							}
						);
					}, 500); // Increased to 500ms for higher reliability
					return;
				}
				if (behavior === 'export') {
					await exportProject(projectService, filePath);
				}
			}

			disposeRunTerminalForFile(filePath);
			await cleanupSessionWithBackoff(projectService, filePath);
		} catch (error) {
			console.error('CSSingleRun close-file handler error:', error);
		}
	});

	// Backup detection: Monitor visible editors as a fallback to detect when document is truly closed
	const editorChangeListener = vscode.window.onDidChangeVisibleTextEditors((editors) => {
		// If we have files awaiting reopen, check if they're now visible
		for (const filePath of filesAwaitingReopen) {
			const isNowVisible = editors.some(editor =>
				editor.document.uri.fsPath === filePath && editor.document.languageId === 'csharp'
			);
			if (isNowVisible) {
				console.log(`[CSSingleRun] Backup detection: ${filePath} is now visible`);
			}
		}

		// Also check if any previously awaiting files are no longer visible (truly closed)
		const visiblePaths = new Set(
			editors
				.filter(e => e.document.languageId === 'csharp')
				.map(e => e.document.uri.fsPath)
		);
		
		for (const filePath of filesAwaitingReopen) {
			const isNowHidden = !visiblePaths.has(filePath);
			if (isNowHidden) {
				// Verify it's not open in tabs either
				const isInTabs = vscode.window.tabGroups.all.some(group =>
					group.tabs.some(tab =>
						tab.input instanceof vscode.TabInputText &&
						tab.input.uri.fsPath === filePath
					)
				);
				if (!isInTabs) {
					console.log(`[CSSingleRun] Backup detection: ${filePath} no longer visible in editors or tabs`);
				}
			}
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
		configChangeListener,
		closeTerminalCleanup,
		closeDocCleanup,
		editorChangeListener
	);
}

export async function deactivate(): Promise<void> {
	isDeactivating = true;

	for (const timer of pendingCleanupTimers.values()) {
		clearTimeout(timer);
	}
	pendingCleanupTimers.clear();

	disposeAllRunTerminals();

	// Give terminal host/process teardown a brief moment to release file locks.
	await delay(300);

	// VS Code shutdown does not reliably emit onDidCloseTextDocument for each file,
	// so run default cleanup for all active temp sessions during deactivation.
	if (activeProjectService) {
		for (let attempt = 1; attempt <= SHUTDOWN_CLEANUP_MAX_ATTEMPTS; attempt++) {
			try {
				await activeProjectService.cleanupSession();
				break;
			} catch (error) {
				const shouldRetry = isTransientCleanupLockError(error) && attempt < SHUTDOWN_CLEANUP_MAX_ATTEMPTS;
				if (!shouldRetry) {
					console.error('CSSingleRun shutdown cleanup error:', error);
					break;
				}

				await delay(SHUTDOWN_CLEANUP_BASE_DELAY_MS * attempt);
			}
		}
	}

	// Clear persisted session metadata after shutdown cleanup.
	if (extensionContext) {
		await extensionContext.globalState.update('sessions', {});
	}

	activeProjectService = null;
	extensionContext = null;
	console.log('CSSingleRun extension deactivated');
}
