import * as path from 'path';
import * as fs from 'fs';
import { DotnetService, FrameworkVersion } from './dotnetService';

export interface ProjectConfig {
	sessionId: string;
	csFilePath: string;
	csFileName: string;
	projectPath: string;
	projectFileName: string;
	selectedFramework: FrameworkVersion;
	packages: PackageReference[];
	csprojPath: string;
}

export interface SessionInfo {
	sessionId: string;
	filePath: string;
	framework: string;
	packageCount: number;
	packages: PackageReference[];
}

export interface PackageReference {
	id: string;
	version: string;
	name?: string;
}

export class ProjectService {
	private sessions: Map<string, ProjectConfig> = new Map();
	private activeFilePath: string | null = null;
	private dotnetService: DotnetService;
	private static readonly CLEANUP_MAX_RETRIES = 8;
	private static readonly CLEANUP_RETRY_DELAY_MS = 150;

	constructor() {
		this.dotnetService = new DotnetService();
	}

	private normalizeFilePath(filePath: string): string {
		return path.normalize(filePath).toLowerCase();
	}

	private removeDirectoryWithRetries(dirPath: string): void {
		fs.rmSync(dirPath, {
			recursive: true,
			force: true,
			maxRetries: ProjectService.CLEANUP_MAX_RETRIES,
			retryDelay: ProjectService.CLEANUP_RETRY_DELAY_MS
		});
	}

	/**
	 * Initialize a new project session for a C# file
	 */
	async initializeSession(csFilePath: string, framework: FrameworkVersion): Promise<ProjectConfig> {
		await this.cleanupSession(csFilePath);

		const csFileName = path.basename(csFilePath);
		const sessionDir = this.dotnetService.getTempDirectoryForSession(csFileName);

		// Ensure session directory exists
		if (!fs.existsSync(sessionDir)) {
			fs.mkdirSync(sessionDir, { recursive: true });
		}

		// Generate csproj
		const projectFileName = `${path.basename(csFilePath, '.cs')}.csproj`;
		const csprojPath = path.join(sessionDir, projectFileName);

		this.generateCsproj(csprojPath, framework, csFilePath, csFileName);

		// Initialize config
		const config: ProjectConfig = {
			sessionId: `session-${Date.now()}`,
			csFilePath,
			csFileName,
			projectPath: sessionDir,
			projectFileName,
			selectedFramework: framework,
			packages: [],
			csprojPath
		};

		const fileKey = this.normalizeFilePath(csFilePath);
		this.sessions.set(fileKey, config);
		this.activeFilePath = fileKey;

		return config;
	}

	/**
	 * Generate a csproj file with given framework and packages
	 */
	private generateCsproj(
		csprojPath: string,
		framework: FrameworkVersion,
		compileFilePath: string,
		compileFileName: string,
		packages: PackageReference[] = []
	): void {
		const targetFramework = this.getTargetFrameworkMoniker(framework.version);

		let itemGroupContent = '';
		for (const pkg of packages) {
			itemGroupContent += `    <PackageReference Include="${pkg.id}" Version="${pkg.version}" />\n`;
		}

		const csprojContent = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>${targetFramework}</TargetFramework>
		<EnableDefaultCompileItems>false</EnableDefaultCompileItems>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

${itemGroupContent ? `  <ItemGroup>\n${itemGroupContent}  </ItemGroup>\n` : ''}
	<ItemGroup>
		<Compile Include="${compileFilePath}" Link="${compileFileName}" />
	</ItemGroup>
</Project>`;

		fs.writeFileSync(csprojPath, csprojContent, 'utf-8');
	}

	/**
	 * Convert framework version to Target Framework Moniker (TFM)
	 */
	private getTargetFrameworkMoniker(version: string): string {
		const majorVersion = version.split('.')[0];
		return `net${majorVersion}.0`;
	}

	/**
	 * Get current project config
	 */
	getConfig(filePath?: string): ProjectConfig | null {
		if (filePath) {
			const fileKey = this.normalizeFilePath(filePath);
			const config = this.sessions.get(fileKey) || null;
			if (config) {
				this.activeFilePath = fileKey;
			}
			return config;
		}

		if (this.activeFilePath) {
			return this.sessions.get(this.activeFilePath) || null;
		}

		const first = this.sessions.values().next();
		if (!first.done) {
			return first.value;
		}

		return null;
	}

	/**
	 * Get current session info summary
	 */
	getSessionInfo(filePath?: string): SessionInfo | null {
		const config = this.getConfig(filePath);
		if (!config) {
			return null;
		}

		return {
			sessionId: config.sessionId,
			filePath: config.csFilePath,
			framework: config.selectedFramework.name,
			packageCount: config.packages.length,
			packages: [...config.packages]
		};
	}

	/**
	 * Update selected framework and regenerate csproj
	 */
	async updateFramework(framework: FrameworkVersion, filePath?: string): Promise<void> {
		const config = this.getConfig(filePath);
		if (!config) {
			throw new Error('No active session');
		}

		config.selectedFramework = framework;
		this.generateCsproj(
			config.csprojPath,
			framework,
			config.csFilePath,
			config.csFileName,
			config.packages
		);
	}

	/**
	 * Add package to project and regenerate csproj
	 */
	async addPackage(pkg: PackageReference, filePath?: string): Promise<void> {
		const config = this.getConfig(filePath);
		if (!config) {
			throw new Error('No active session');
		}

		// Check if package already exists
		const existingIndex = config.packages.findIndex(p => p.id === pkg.id);
		if (existingIndex >= 0) {
			config.packages[existingIndex] = pkg;
		} else {
			config.packages.push(pkg);
		}

		this.regenerateCsproj(config);
	}

	/**
	 * Remove package from project and regenerate csproj
	 */
	async removePackage(packageId: string, filePath?: string): Promise<void> {
		const config = this.getConfig(filePath);
		if (!config) {
			throw new Error('No active session');
		}

		config.packages = config.packages.filter(p => p.id !== packageId);
		this.regenerateCsproj(config);
	}

	/**
	 * Get list of installed packages
	 */
	getPackages(filePath?: string): PackageReference[] {
		const config = this.getConfig(filePath);
		return config?.packages || [];
	}

	/**
	 * Get all source file paths that currently have an active session.
	 */
	getSessionFilePaths(): string[] {
		return Array.from(this.sessions.values()).map(session => session.csFilePath);
	}

	/**
	 * Serialize all sessions to a plain object for persistence.
	 */
	getSerializableSessions(): Record<string, ProjectConfig> {
		const result: Record<string, ProjectConfig> = {};
		for (const [key, config] of this.sessions.entries()) {
			result[key] = { ...config };
		}
		return result;
	}

	/**
	 * Restore sessions from persisted data, skipping entries whose temp folder no longer exists.
	 */
	restoreSessions(data: Record<string, any>): void {
		for (const [key, config] of Object.entries(data)) {
			if (config && config.projectPath && fs.existsSync(config.projectPath)) {
				this.sessions.set(key, config as ProjectConfig);
			}
		}
	}

	/**
	 * Regenerate csproj with current config
	 */
	private regenerateCsproj(config: ProjectConfig): void {
		if (!config) {
			throw new Error('No active session');
		}

		this.generateCsproj(
			config.csprojPath,
			config.selectedFramework,
			config.csFilePath,
			config.csFileName,
			config.packages
		);
	}

	/**
	 * Export the current project to a target directory
	 */
	async exportProject(targetDir: string, projectName: string, filePath?: string): Promise<string> {
		const config = this.getConfig(filePath);
		if (!config) {
			throw new Error('No active session');
		}

		const destDir = path.join(targetDir, projectName);

		// Ensure destination directory doesn't exist
		if (fs.existsSync(destDir)) {
			throw new Error(`Directory already exists: ${destDir}`);
		}

		// Create destination directory
		fs.mkdirSync(destDir, { recursive: true });

		// Copy all files from session to destination
		fs.cpSync(config.projectPath, destDir, { recursive: true });

		// Copy source file into exported project and regenerate csproj with local source path
		const exportedCsPath = path.join(destDir, config.csFileName);
		fs.copyFileSync(config.csFilePath, exportedCsPath);

		const exportedCsprojPath = path.join(destDir, config.projectFileName);
		this.generateCsproj(
			exportedCsprojPath,
			config.selectedFramework,
			config.csFileName,
			config.csFileName,
			config.packages
		);

		return destDir;
	}

	/**
	 * Clean up session (remove temp files)
	 */
	async cleanupSession(filePath?: string): Promise<void> {
		if (filePath) {
			const fileKey = this.normalizeFilePath(filePath);
			const config = this.sessions.get(fileKey);
			if (config && fs.existsSync(config.projectPath)) {
				this.removeDirectoryWithRetries(config.projectPath);
			}
			this.sessions.delete(fileKey);
			if (this.activeFilePath === fileKey) {
				this.activeFilePath = null;
			}
			return;
		}

		for (const [fileKey, config] of this.sessions.entries()) {
			if (fs.existsSync(config.projectPath)) {
				this.removeDirectoryWithRetries(config.projectPath);
			}
			this.sessions.delete(fileKey);
		}
		this.activeFilePath = null;
	}

	/**
	 * Cleanup session if it belongs to a closed source file
	 */
	async cleanupSessionForFile(filePath: string): Promise<void> {
		await this.cleanupSession(filePath);
	}

	/**
	 * Remove stale temp sessions, optionally preserving current active session
	 */
	async cleanupStaleSessions(maxAgeHours: number = 24): Promise<void> {
		const sessionsRoot = this.dotnetService.getSessionsRootDirectory();
		if (!fs.existsSync(sessionsRoot)) {
			return;
		}

		const now = Date.now();
		const maxAgeMs = maxAgeHours * 60 * 60 * 1000;
		const activePaths = new Set(
			Array.from(this.sessions.values()).map(session => path.normalize(session.projectPath).toLowerCase())
		);

		for (const entry of fs.readdirSync(sessionsRoot, { withFileTypes: true })) {
			if (!entry.isDirectory() || !entry.name.startsWith('session-')) {
				continue;
			}

			const sessionPath = path.join(sessionsRoot, entry.name);
			const normalizedSessionPath = path.normalize(sessionPath).toLowerCase();
			if (activePaths.has(normalizedSessionPath)) {
				continue;
			}

			try {
				const stats = fs.statSync(sessionPath);
				if (now - stats.mtimeMs >= maxAgeMs) {
					this.removeDirectoryWithRetries(sessionPath);
				}
			} catch {
				// ignore per-session cleanup errors
			}
		}
	}
}
