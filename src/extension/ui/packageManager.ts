import * as vscode from 'vscode';
import { NugetService } from '../services/nugetService';
import { ProjectService } from '../services/projectService';

export class PackageManager {
	private nugetService: NugetService;
	private projectService: ProjectService;
	private lastSearchQuery: string = '';

	constructor(nugetService: NugetService, projectService: ProjectService) {
		this.nugetService = nugetService;
		this.projectService = projectService;
	}

	/**
	 * Show package manager UI
	 */
	async show(filePath?: string): Promise<void> {
		const quickPick = vscode.window.createQuickPick();
		quickPick.placeholder = 'Search NuGet packages (type to search)';
		quickPick.items = await this.getInstalledPackagesItems(filePath);
		quickPick.canSelectMany = false;

		let searchTimeout: any;

		quickPick.onDidChangeValue(async (value) => {
			if (searchTimeout) {
				clearTimeout(searchTimeout);
			}

			if (!value || value.trim().length === 0) {
				quickPick.items = await this.getInstalledPackagesItems(filePath);
				this.lastSearchQuery = '';
				return;
			}

			// Add search indicator
			quickPick.busy = true;
			this.lastSearchQuery = value;

			searchTimeout = setTimeout(async () => {
				try {
					const results = await this.nugetService.searchPackages(value);
					const items = results.map(r => ({
						label: r.id,
						description: r.version,
						detail: r.description || '',
						packageId: r.id
					}));
					quickPick.items = items;
				} catch (error: any) {
					vscode.window.showErrorMessage(`Search failed: ${error.message}`);
					quickPick.busy = false;
				}
				quickPick.busy = false;
			}, 500);
		});

		quickPick.onDidAccept(async () => {
			const selected = quickPick.selectedItems[0] as any;
			if (!selected) {
				return;
			}

			if (!selected.packageId) {
				return;
			}

			quickPick.hide();

			// Check if removing or adding package
			const installed = this.projectService.getPackages(filePath);
			const isInstalled = installed.some(p => p.id === selected.packageId);

			if (isInstalled) {
				const confirm = await vscode.window.showQuickPick(['Yes', 'No'], {
					placeHolder: `Remove package ${selected.packageId}?`
				});
				if (confirm === 'Yes') {
					await this.projectService.removePackage(selected.packageId, filePath);
					vscode.window.showInformationMessage(`Removed package: ${selected.packageId}`);
				}
			} else {
				// Show version picker
				try {
					const versions = await this.nugetService.getPackageVersions(selected.packageId);
					const versionPick = await vscode.window.showQuickPick(versions, {
						placeHolder: `Select version for ${selected.packageId}`
					});

					if (versionPick) {
						await this.projectService.addPackage({
							id: selected.packageId,
							version: versionPick
						}, filePath);
						vscode.window.showInformationMessage(`Added package: ${selected.packageId}@${versionPick}`);
					}
				} catch (error: any) {
					vscode.window.showErrorMessage(`Failed to add package: ${error.message}`);
				}
			}

			// Refresh and show again
			quickPick.items = await this.getInstalledPackagesItems(filePath);
			quickPick.show();
		});

		quickPick.onDidHide(() => {
			quickPick.dispose();
		});

		quickPick.show();
	}

	/**
	 * Remove an installed package from current session
	 */
	async removeFromSession(filePath?: string): Promise<void> {
		const packages = this.projectService.getPackages(filePath);
		if (packages.length === 0) {
			vscode.window.showInformationMessage('No packages installed in current session');
			return;
		}

		const selected = await vscode.window.showQuickPick(
			packages.map(pkg => ({
				label: pkg.id,
				description: pkg.version,
				packageId: pkg.id
			})),
			{ placeHolder: 'Select package to remove from session' }
		);

		if (!selected) {
			return;
		}

		await this.projectService.removePackage(selected.packageId, filePath);
		vscode.window.showInformationMessage(`Removed package: ${selected.packageId}`);
	}

	/**
	 * Get quick pick items for installed packages
	 */
	private async getInstalledPackagesItems(filePath?: string): Promise<any[]> {
		const packages = this.projectService.getPackages(filePath);

		if (packages.length === 0) {
			return [
				{
					label: '$(search) Search NuGet packages...',
					description: 'Type to search and add packages',
					alwaysShow: true
				}
			];
		}

		return packages.map(p => ({
			label: `$(package) ${p.id}`,
			description: p.version,
			detail: 'Press Enter to remove',
			packageId: p.id
		}));
	}
}
