import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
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

export interface PackageReference {
	id: string;
	version: string;
	name?: string;
}

export class ProjectService {
	private config: ProjectConfig | null = null;
	private dotnetService: DotnetService;

	constructor() {
		this.dotnetService = new DotnetService();
	}

	/**
	 * Initialize a new project session for a C# file
	 */
	async initializeSession(csFilePath: string, framework: FrameworkVersion): Promise<ProjectConfig> {
		const csFileName = path.basename(csFilePath);
		const sessionDir = this.dotnetService.getTempDirectoryForSession(csFileName);

		// Ensure session directory exists
		if (!fs.existsSync(sessionDir)) {
			fs.mkdirSync(sessionDir, { recursive: true });
		}

		// Copy the C# file to the session directory
		const destCsFile = path.join(sessionDir, csFileName);
		fs.copyFileSync(csFilePath, destCsFile);

		// Generate csproj
		const projectFileName = `${path.basename(csFilePath, '.cs')}.csproj`;
		const csprojPath = path.join(sessionDir, projectFileName);

		this.generateCsproj(csprojPath, framework, csFileName);

		// Initialize config
		this.config = {
			sessionId: `session-${Date.now()}`,
			csFilePath,
			csFileName,
			projectPath: sessionDir,
			projectFileName,
			selectedFramework: framework,
			packages: [],
			csprojPath
		};

		return this.config;
	}

	/**
	 * Generate a csproj file with given framework and packages
	 */
	private generateCsproj(csprojPath: string, framework: FrameworkVersion, csFileName: string, packages: PackageReference[] = []): void {
		const targetFramework = this.getTargetFrameworkMoniker(framework.version);

		let itemGroupContent = '';
		for (const pkg of packages) {
			itemGroupContent += `    <PackageReference Include="${pkg.id}" Version="${pkg.version}" />\n`;
		}

		const csprojContent = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>${targetFramework}</TargetFramework>
    <TargetPlatformVersion>8.0</TargetPlatformVersion>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

${itemGroupContent ? `  <ItemGroup>\n${itemGroupContent}  </ItemGroup>\n` : ''}
  <ItemGroup>
    <Compile Include="${csFileName}" />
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
	getConfig(): ProjectConfig | null {
		return this.config;
	}

	/**
	 * Update selected framework and regenerate csproj
	 */
	async updateFramework(framework: FrameworkVersion): Promise<void> {
		if (!this.config) {
			throw new Error('No active session');
		}

		this.config.selectedFramework = framework;
		this.generateCsproj(
			this.config.csprojPath,
			framework,
			this.config.csFileName,
			this.config.packages
		);
	}

	/**
	 * Add package to project and regenerate csproj
	 */
	async addPackage(pkg: PackageReference): Promise<void> {
		if (!this.config) {
			throw new Error('No active session');
		}

		// Check if package already exists
		const existingIndex = this.config.packages.findIndex(p => p.id === pkg.id);
		if (existingIndex >= 0) {
			this.config.packages[existingIndex] = pkg;
		} else {
			this.config.packages.push(pkg);
		}

		this.regenerateCsproj();
	}

	/**
	 * Remove package from project and regenerate csproj
	 */
	async removePackage(packageId: string): Promise<void> {
		if (!this.config) {
			throw new Error('No active session');
		}

		this.config.packages = this.config.packages.filter(p => p.id !== packageId);
		this.regenerateCsproj();
	}

	/**
	 * Get list of installed packages
	 */
	getPackages(): PackageReference[] {
		return this.config?.packages || [];
	}

	/**
	 * Regenerate csproj with current config
	 */
	private regenerateCsproj(): void {
		if (!this.config) {
			throw new Error('No active session');
		}

		this.generateCsproj(
			this.config.csprojPath,
			this.config.selectedFramework,
			this.config.csFileName,
			this.config.packages
		);
	}

	/**
	 * Export the current project to a target directory
	 */
	async exportProject(targetDir: string, projectName: string): Promise<string> {
		if (!this.config) {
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
		fs.cpSync(this.config.projectPath, destDir, { recursive: true });

		return destDir;
	}

	/**
	 * Clean up session (remove temp files)
	 */
	async cleanupSession(): Promise<void> {
		if (!this.config && fs.existsSync(this.config!.projectPath)) {
			fs.rmSync(this.config!.projectPath, { recursive: true, force: true });
		}
		this.config = null;
	}
}
