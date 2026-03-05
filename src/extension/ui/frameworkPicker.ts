import * as vscode from 'vscode';
import { DotnetService, FrameworkVersion } from '../services/dotnetService';

export class FrameworkPicker {
	private dotnetService: DotnetService;
	private selectedFramework: FrameworkVersion | null = null;

	constructor(dotnetService: DotnetService) {
		this.dotnetService = dotnetService;
	}

	/**
	 * Show quick pick for framework selection
	 */
	async pick(): Promise<FrameworkVersion | null> {
		try {
			const frameworks = await this.dotnetService.detectFrameworks();

			if (frameworks.length === 0) {
				vscode.window.showErrorMessage(
					'No .NET frameworks detected. Please install .NET SDK from https://dotnet.microsoft.com/download'
				);
				return null;
			}

			const items = frameworks.map(f => ({
				label: f.name,
				description: f.version,
				detail: f.path,
				framework: f
			}));

			const result = await vscode.window.showQuickPick(items, {
				placeHolder: 'Select a .NET framework version',
				matchOnDescription: true,
				matchOnDetail: true
			});

			if (result) {
				this.selectedFramework = result.framework;
				vscode.window.showInformationMessage(`Selected framework: ${result.framework.name}`);
				return result.framework;
			}

			return null;
		} catch (error: any) {
			vscode.window.showErrorMessage(`Failed to detect frameworks: ${error.message}`);
			return null;
		}
	}

	/**
	 * Get currently selected framework
	 */
	getSelectedFramework(): FrameworkVersion | null {
		return this.selectedFramework;
	}

	/**
	 * Set selected framework
	 */
	setSelectedFramework(framework: FrameworkVersion): void {
		this.selectedFramework = framework;
	}
}
