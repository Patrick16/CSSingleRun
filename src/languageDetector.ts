import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface DotNetSdk {
  version: string;
  path: string;
}

/**
 * Detects installed .NET SDKs on the system.
 */
export class LanguageDetector {
  /**
   * Detect all installed .NET SDKs using `dotnet --list-sdks`.
   * Returns a list of SDK versions sorted by version number (newest first).
   */
  static async detectDotNetSdks(): Promise<DotNetSdk[]> {
    try {
      const { stdout } = await execAsync('dotnet --list-sdks', {
        timeout: 10000,
      });

      const lines = stdout.trim().split('\n').filter((line) => line.length > 0);
      const sdks: DotNetSdk[] = [];

      for (const line of lines) {
        // Format: "8.0.101 [C:\Program Files\dotnet\sdk\8.0.101]"
        const match = line.match(/^(\d+\.\d+\.\d+)\s+\[(.+)\]$/);
        if (match) {
          sdks.push({
            version: match[1],
            path: match[2],
          });
        }
      }

      // Sort by version descending (newest first)
      sdks.sort((a, b) => {
        const versionA = a.version.split('.').map(Number);
        const versionB = b.version.split('.').map(Number);
        for (let i = 0; i < 3; i++) {
          if (versionA[i] !== versionB[i]) {
            return versionB[i] - versionA[i];
          }
        }
        return 0;
      });

      return sdks;
    } catch (error) {
      console.error('Error detecting .NET SDKs:', error);
      return [];
    }
  }

  /**
   * Get the default/latest .NET SDK available.
   */
  static async getDefaultDotNetSdk(): Promise<string | undefined> {
    const sdks = await this.detectDotNetSdks();
    if (sdks.length === 0) {
      console.warn('No .NET SDKs detected');
      return undefined;
    }
    return sdks[0].version;
  }

  /**
   * Check if .NET SDK is installed (any version).
   */
  static async hasDotNet(): Promise<boolean> {
    try {
      await execAsync('dotnet --version', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

