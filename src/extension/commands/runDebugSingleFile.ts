import * as vscode from 'vscode';
import { ProjectService } from '../services/projectService';
import { DotnetService, FrameworkVersion } from '../services/dotnetService';
import { ErrorHandler } from '../services/errorHandling';
import { FrameworkPicker } from '../ui/frameworkPicker';

const outputChannel = vscode.window.createOutputChannel('CSSingleRun');
let activeRunTerminal: vscode.Terminal | undefined;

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
		let config = projectService.getConfig(document.uri.fsPath);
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

		// Run dotnet build
		vscode.window.showInformationMessage('Building project...');
		outputChannel.clear();
		outputChannel.appendLine('=== Session Info ===');
		outputChannel.appendLine(`File: ${config.csFilePath}`);
		outputChannel.appendLine(`Framework: ${config.selectedFramework.name}`);
		outputChannel.appendLine(
			`Packages: ${config.packages.length > 0 ? config.packages.map(pkg => `${pkg.id}@${pkg.version}`).join(', ') : 'None'}`
		);
		outputChannel.appendLine('');

		let buildOutput = '';
		try {
			buildOutput = await dotnetService.executeDotnetCommand(
				`build "${config.csprojPath}"`,
				config.projectPath
			);
		} catch (error: any) {
			outputChannel.appendLine('=== Build Errors ===');
			outputChannel.appendLine(error?.message || String(error));
			outputChannel.show(true);
			throw error;
		}

		outputChannel.appendLine('=== Build Output ===');
		outputChannel.appendLine(buildOutput || '(no build output)');

		if (isDebug) {
			vscode.window.showInformationMessage('Starting debug session...');
			const projectName = config.projectFileName.replace(/\.csproj$/i, '');
			const targetFramework = `net${config.selectedFramework.version.split('.')[0]}.0`;
			const programPath = `${config.projectPath}\\bin\\Debug\\${targetFramework}\\${projectName}.dll`;

			const started = await vscode.debug.startDebugging(undefined, {
				type: 'coreclr',
				name: 'CSSingleRun: Debug Single C# File',
				request: 'launch',
				program: programPath,
				cwd: config.projectPath,
				console: 'internalConsole',
				stopAtEntry: false,
				justMyCode: true
			} as vscode.DebugConfiguration);

			if (!started) {
				throw new Error('Failed to start debugger. Ensure C# Dev Kit/C# debugger is installed and enabled.');
			}
		} else {
			vscode.window.showInformationMessage('Running project...');

			if (activeRunTerminal) {
				activeRunTerminal.dispose();
			}

			activeRunTerminal = vscode.window.createTerminal({
				name: 'CSSingleRun',
				cwd: config.projectPath
			});

			activeRunTerminal.show(true);
			activeRunTerminal.sendText(dotnetService.buildRunCommand(config.csprojPath), true);
			vscode.window.showInformationMessage('Program started in terminal. Use Ctrl+C in the terminal to stop execution.');
		}
	} catch (error) {
		outputChannel.appendLine('=== Operation Failed ===');
		outputChannel.appendLine(error instanceof Error ? error.message : String(error));
		outputChannel.show(true);
		errorHandler.handle(error, isDebug ? 'Failed to debug file' : 'Failed to run file');
	}
}
