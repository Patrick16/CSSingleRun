import * as vscode from 'vscode';
import { CodeRunner } from './runner';
import { OutputPanel } from './outputPanel';
import { PackageManager } from './packageManager';
import { LanguageDetector } from './languageDetector';
import { initializeLanguageVersions } from './languages';

let codeRunner: CodeRunner;
let outputPanel: OutputPanel;
let packageManager: PackageManager;

/**
 * Called when the extension is activated.
 * Activates on C# language files or when commands are invoked.
 */
export async function activate(context: vscode.ExtensionContext): Promise<void> {
  console.log('✓ FastCode extension activated');

  // Initialize .NET SDK detection
  await initializeLanguageVersions();

  // Initialize core components
  codeRunner = new CodeRunner();
  outputPanel = new OutputPanel();
  packageManager = new PackageManager();

  // Command: Run C# File
  const runCSharpFile = vscode.commands.registerCommand(
    'fastcode.runCSharpFile',
    async (clickedFile: vscode.Uri) => {
      await handleRunCSharpFile(clickedFile);
    }
  );

  // Command: Debug C# File
  const debugCSharpFile = vscode.commands.registerCommand(
    'fastcode.debugCSharpFile',
    async (clickedFile: vscode.Uri) => {
      await handleDebugCSharpFile(clickedFile);
    }
  );

  // Command: Manage Packages
  const managePackages = vscode.commands.registerCommand(
    'fastcode.managePackages',
    async (clickedFile: vscode.Uri) => {
      await handleManagePackages(clickedFile);
    }
  );

  context.subscriptions.push(runCSharpFile, debugCSharpFile, managePackages);
  context.subscriptions.push({
    dispose: () => {
      codeRunner.dispose();
      outputPanel.dispose();
    },
  });

  console.log('✓ FastCode: C# context menu commands registered');
}

/**
 * Handle "Run C# File" command from context menu.
 */
async function handleRunCSharpFile(file: vscode.Uri): Promise<void> {
  try {
    const filePath = file.fsPath;
    console.log(`Running C# file: ${filePath}`);

    // Show SDK selector
    const sdkVersion = await selectSdkVersion();
    if (!sdkVersion) {
      console.log('SDK selection cancelled');
      return;
    }

    // Show output panel and run
    outputPanel.showMessage(`Running C# file with SDK ${sdkVersion}...`);
    const result = await codeRunner.run(filePath, sdkVersion);

    outputPanel.show(
      result.stdout,
      result.stderr,
      result.exitCode,
      result.duration
    );

    console.log(
      `Run completed: exit=${result.exitCode}, duration=${result.duration}ms`
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error running C# file:', err);
    vscode.window.showErrorMessage(`FastCode: Failed to run file: ${msg}`);
  }
}

/**
 * Handle "Debug C# File" command from context menu.
 */
async function handleDebugCSharpFile(file: vscode.Uri): Promise<void> {
  try {
    const filePath = file.fsPath;
    console.log(`Debugging C# file: ${filePath}`);

    // Show SDK selector
    const sdkVersion = await selectSdkVersion();
    if (!sdkVersion) {
      console.log('SDK selection cancelled');
      return;
    }

    // Show output panel and start debug
    outputPanel.showMessage(
      `Debugging C# file with SDK ${sdkVersion}...`
    );
    const result = await codeRunner.debug(filePath, sdkVersion);

    outputPanel.show(
      result.stdout,
      result.stderr,
      result.exitCode,
      result.duration
    );

    console.log(
      `Debug completed: exit=${result.exitCode}, duration=${result.duration}ms`
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error debugging C# file:', err);
    vscode.window.showErrorMessage(`FastCode: Failed to debug file: ${msg}`);
  }
}

/**
 * Handle "Manage Packages" command from context menu.
 */
async function handleManagePackages(file: vscode.Uri): Promise<void> {
  try {
    const filePath = file.fsPath;
    console.log(`Managing packages for C# file: ${filePath}`);

    const packageName = await vscode.window.showInputBox({
      placeHolder: 'Enter package name (e.g., Newtonsoft.Json)',
      prompt: 'Search NuGet package',
      ignoreFocusOut: true,
    });

    if (!packageName || packageName.trim() === '') {
      return;
    }

    outputPanel.showMessage(`Searching NuGet for package: ${packageName.trim()}...`);

    // Search for the package
    const results = await packageManager.searchPackages(packageName.trim());

    if (results.length === 0) {
      vscode.window.showWarningMessage(`No packages found for "${packageName}"`);
      outputPanel.show(
        '',
        `No NuGet packages found matching "${packageName}". Try a different search term.`,
        1,
        0
      );
      return;
    }

    // Show quick pick with results
    const items = results.slice(0, 20).map((pkg: any) => ({
      label: pkg.id,
      description: pkg.version || 'Latest',
      detail: pkg.description || '',
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select a package to view more details',
      title: `Found ${results.length} package(s)`,
      canPickMany: false,
    });

    if (selected) {
      const selItem = selected as any;
      const message = `Selected: ${selItem.label} (${selItem.description})\n\nTo install this package:\n1. Create or update a .csproj file\n2. Add: <PackageReference Include="${selItem.label}" Version="${selItem.description}" />\n3. Or use: dotnet add package ${selItem.label}`;
      outputPanel.show(message, '', 0, 0);
      vscode.window.showInformationMessage(
        `Package: ${selItem.label}. Check FastCode Output panel for details.`
      );
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error managing packages:', err);
    vscode.window.showErrorMessage(`FastCode: ${msg}`);
  }
}

/**
 * Show QuickPick to select .NET SDK version.
 */
async function selectSdkVersion(): Promise<string | undefined> {
  try {
    const sdks = await LanguageDetector.detectDotNetSdks();

    if (sdks.length === 0) {
      vscode.window.showErrorMessage(
        'FastCode: No .NET SDKs found. Please install .NET SDK.'
      );
      return undefined;
    }

    const items = sdks.map((sdk, index) => ({
      label: `${sdk.version}${index === 0 ? ' (latest)' : ''}`,
      description: sdk.path,
      version: sdk.version,
      path: sdk.path,
    }));

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select .NET SDK version',
      title: `FastCode: Select SDK (${sdks.length} available)`,
      canPickMany: false,
    });

    return selected?.version;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error selecting SDK:', err);
    vscode.window.showErrorMessage(`FastCode: ${msg}`);
    return undefined;
  }
}

/**
 * Called when the extension is deactivated.
 */
export function deactivate(): void {
  // Cleanup handled by disposables
}
