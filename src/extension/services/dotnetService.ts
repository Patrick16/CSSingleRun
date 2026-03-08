import { execFileSync } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

export interface FrameworkVersion {
	name: string;
	version: string;
	path: string;
}

export class DotnetService {
	private frameworks: FrameworkVersion[] | null = null;

	private runDotnet(args: string[], options?: any): string {
		return execFileSync('dotnet', args, {
			encoding: 'utf-8',
			stdio: 'pipe',
			maxBuffer: 10 * 1024 * 1024,
			...options
		});
	}

	private parseCommandArgs(command: string): string[] {
		const args: string[] = [];
		const pattern = /"([^"]*)"|(\S+)/g;
		let match: RegExpExecArray | null;
		while ((match = pattern.exec(command)) !== null) {
			args.push(match[1] ?? match[2]);
		}
		return args;
	}

	/**
	 * Detect all installed .NET frameworks
	 */
	async detectFrameworks(): Promise<FrameworkVersion[]> {
		if (this.frameworks !== null) {
			return this.frameworks;
		}

		const frameworks: FrameworkVersion[] = [];

		try {
			// Run 'dotnet --list-sdks' to get installed SDKs
			const output = this.runDotnet(['--list-sdks']);
			const lines = output.trim().split('\n');

			for (const line of lines) {
				// Format: "X.Y.Z [path]"
				const match = line.match(/^([\d.]+)\s+\[(.+)\]$/);
				if (match) {
					const version = match[1];
					const sdkPath = match[2];
					frameworks.push({
						name: `.NET SDK ${version}`,
						version,
						path: sdkPath
					});
				}
			}

			// Also check for installed runtimes with 'dotnet --list-runtimes'
			try {
				const runtimeOutput = this.runDotnet(['--list-runtimes']);
				const runtimeLines = runtimeOutput.trim().split('\n');
				for (const line of runtimeLines) {
					// Format: "Microsoft.NETCore.App X.Y.Z [path]"
					const match = line.match(/Microsoft\.NETCore\.App\s+([\d.]+)\s+\[(.+)\]$/);
					if (match) {
						const version = match[1];
						const runtimePath = match[2];
						// Only add if not already in frameworks list
						if (!frameworks.some(f => f.version === version)) {
							frameworks.push({
								name: `.NET Runtime ${version}`,
								version,
								path: runtimePath
							});
						}
					}
				}
			} catch {
				// Runtime detection failed, continue with SDKs only
			}
		} catch (error) {
			throw new Error('Failed to detect .NET frameworks. Ensure .NET SDK is installed and accessible in PATH.');
		}

		// Sort by version descending
		frameworks.sort((a, b) => {
			const aParts = a.version.split('.').map(Number);
			const bParts = b.version.split('.').map(Number);
			for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
				const aVal = aParts[i] || 0;
				const bVal = bParts[i] || 0;
				if (aVal !== bVal) {
					return bVal - aVal;
				}
			}
			return 0;
		});

		this.frameworks = frameworks;
		return frameworks;
	}

	/**
	 * Get default framework (latest version)
	 */
	async getDefaultFramework(): Promise<FrameworkVersion | null> {
		const frameworks = await this.detectFrameworks();
		return frameworks.length > 0 ? frameworks[0] : null;
	}

	/**
	 * Validate that dotnet CLI is available
	 */
	async isDotnetAvailable(): Promise<boolean> {
		try {
			this.runDotnet(['--version']);
			return true;
		} catch {
			return false;
		}
	}

	/**
	 * Get temp root directory for all extension sessions
	 */
	getSessionsRootDirectory(): string {
		return path.join(os.tmpdir(), 'CSSingleRun-sessions');
	}

	/**
	 * Get temp directory for project generation
	 */
	getTempDirectoryForSession(fileBaseName: string): string {
		const tempDir = this.getSessionsRootDirectory();
		const sessionDir = path.join(tempDir, `session-${Date.now()}-${fileBaseName.replace(/\.[^/.]+$/, '')}`);
		return sessionDir;
	}

	/**
	 * Run dotnet command in a directory
	 */
	async executeDotnetCommand(command: string | string[], workingDirectory: string, options?: any): Promise<string> {
		try {
			const args = Array.isArray(command) ? command : this.parseCommandArgs(command);
			const output = this.runDotnet(args, {
				cwd: workingDirectory,
				...options
			});
			return output;
		} catch (error: any) {
			const stderr = typeof error?.stderr === 'string' ? error.stderr : error?.stderr?.toString?.() || '';
			const stdout = typeof error?.stdout === 'string' ? error.stdout : error?.stdout?.toString?.() || '';
			const details = stderr.trim() || stdout.trim() || error?.message || 'Unknown dotnet CLI error';
			throw new Error(`Dotnet command failed: ${details}`);
		}
	}

	/**
	 * Build the dotnet run command used by terminal execution.
	 */
	buildRunCommand(csprojPath: string): string {
		return `dotnet run -c Release --project "${csprojPath}"`;
	}
}
