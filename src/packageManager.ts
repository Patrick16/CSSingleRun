import { exec } from 'child_process';
import { InstalledPackage } from './types';

export interface SearchResult {
  id: string;
  version: string;
  description?: string;
}

/**
 * Handles NuGet package search and installation for C#.
 */
export class PackageManager {
  private installedPackages: Map<string, InstalledPackage[]> = new Map();

  /**
   * Search for NuGet packages.
   */
  async searchPackages(query: string): Promise<SearchResult[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    try {
      return await this.searchNuGet(query);
    } catch (error) {
      console.error(`Error searching NuGet packages:`, error);
    }

    return [];
  }

  /**
   * Install a NuGet package for a C# file.
   */
  async installPackage(
    packageName: string,
    version: string,
    filePath: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const command = `dotnet add package ${packageName} --version ${version}`;
      return await this.executeCommand(command, packageName);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return { success: false, message: `Error: ${msg}` };
    }
  }

  /**
   * Get list of installed packages for a file.
   */
  getInstalledPackages(filePath: string): InstalledPackage[] {
    return this.installedPackages.get(filePath) || [];
  }

  /**
   * Add a package to the installed list.
   */
  addInstalledPackage(
    filePath: string,
    name: string,
    version: string = 'latest'
  ): void {
    const packages = this.installedPackages.get(filePath) || [];
    if (!packages.find((p) => p.name === name)) {
      packages.push({ name, version, filePath, installedAt: new Date() });
      this.installedPackages.set(filePath, packages);
    }
  }

  /**
   * Clear installed packages for a file.
   */
  clearInstalledPackages(filePath: string): void {
    this.installedPackages.delete(filePath);
  }

  /**
   * Get popular NuGet packages.
   */
  getPopularPackages(): string[] {
    return [
      'Newtonsoft.Json',
      'AutoMapper',
      'Serilog',
      'Moq',
      'FakeItEasy',
      'NUnit',
      'xUnit.net',
    ];
  }

  /**
   * Search NuGet.org for packages matching the query.
   */
  private async searchNuGet(query: string): Promise<SearchResult[]> {
    return new Promise((resolve) => {
      const encodedQuery = encodeURIComponent(query);
      // Use NuGet's search API instead of flat container
      const url = `https://azuresearch-usnc.nuget.org/query?q=${encodedQuery}&take=20&semVerLevel=2.0.0`;

      console.log(`[PackageManager] Searching NuGet: ${url}`);

      const https = require('https');
      https
        .get(url, { timeout: 10000 }, (res: any) => {
          let data = '';
          res.on('data', (chunk: any) => {
            data += chunk;
          });
          res.on('end', () => {
            try {
              const parsed = JSON.parse(data);
              const packages: SearchResult[] = [];

              // Extract packages from search results
              if (parsed.data && Array.isArray(parsed.data)) {
                for (const pkg of parsed.data.slice(0, 20)) {
                  packages.push({
                    id: pkg.id,
                    version: pkg.version || (pkg.versions && pkg.versions.length > 0 ? pkg.versions[0].version : 'latest'),
                    description: pkg.description || pkg.summary || '',
                  });
                }
              }

              console.log(`[PackageManager] Found ${packages.length} packages`);
              resolve(packages);
            } catch (err) {
              console.error(`[PackageManager] Error parsing search results:`, err);
              resolve([]);
            }
          });
        })
        .on('error', (err: any) => {
          console.error(`[PackageManager] Search error:`, err);
          resolve([]);
        });
    });
  }

  private executeCommand(
    command: string,
    packageName: string
  ): Promise<{ success: boolean; message: string }> {
    return new Promise((resolve) => {
      exec(command, { timeout: 60000 }, (error, stdout, stderr) => {
        if (error) {
          resolve({
            success: false,
            message: `Failed to install ${packageName}: ${stderr || error.message}`,
          });
        } else {
          resolve({
            success: true,
            message: `✓ Installed ${packageName}`,
          });
        }
      });
    });
  }

  dispose(): void {
    this.installedPackages.clear();
  }
}

