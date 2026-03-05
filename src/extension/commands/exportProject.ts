import * as vscode from 'vscode';
import * as path from 'path';
import { ProjectService } from '../services/projectService';
import { ErrorHandler } from '../services/errorHandling';

/**
 * Export the current project to a user-specified location
 */
export async function exportProject(projectService: ProjectService, filePath?: string): Promise<void> {
	const errorHandler = new ErrorHandler();

	try {
		const config = projectService.getConfig(filePath);
		if (!config) {
			throw new Error('No active project session. Run or debug a file first.');
		}

		// Let user choose destination
		const destUri = await vscode.window.showOpenDialog({
			canSelectFolders: true,
			canSelectFiles: false,
			canSelectMany: false,
			title: 'Select destination folder for export'
		});

		if (!destUri || destUri.length === 0) {
			return;
		}

		const targetDir = destUri[0].fsPath;

		// Ask for project name
		const projectName = await vscode.window.showInputBox({
			placeHolder: 'Enter project name',
			prompt: 'Project name (folder name for export)',
			value: path.basename(config.projectPath),
			validateInput: (value) => {
				if (!value || value.trim().length === 0) {
					return 'Project name cannot be empty';
				}
				if (value.includes(path.sep)) {
					return 'Project name cannot contain path separators';
				}
				return '';
			}
		});

		if (!projectName) {
			return;
		}

		// Perform export
		vscode.window.showInformationMessage('Exporting project...');
		const exportedPath = await projectService.exportProject(targetDir, projectName, filePath);

		vscode.window.showInformationMessage(
			`Project exported successfully to: ${exportedPath}`,
			'Open Folder'
		).then((selection) => {
			if (selection === 'Open Folder') {
				vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.file(exportedPath));
			}
		});
	} catch (error) {
		errorHandler.handleExportError(error);
	}
}
