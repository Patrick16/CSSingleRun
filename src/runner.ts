import { exec, ChildProcess, ExecException } from 'child_process';
import { ExecutionResult } from './types';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'fs';
import { dirname } from 'path';

/**
 * Handles C# code execution with selected .NET SDK version.
 */
export class CodeRunner {
  private currentProcess: ChildProcess | undefined;

  /**
   * Run the given C# file using the specified SDK version.
   * Returns stdout, stderr, exitCode, and duration.
   */
  async run(
    filePath: string,
    sdkVersion?: string
  ): Promise<ExecutionResult> {
    const start = Date.now();

    // Validate file exists and is readable
    try {
      const content = readFileSync(filePath, 'utf-8');
      if (!content.trim()) {
        return {
          stdout: '',
          stderr: 'Error: File is empty',
          exitCode: 1,
          duration: Date.now() - start,
        };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        stdout: '',
        stderr: `Error reading file: ${msg}`,
        exitCode: 1,
        duration: Date.now() - start,
      };
    }

    // Try to run directly with dotnet first (requires .csproj in directory)
    return this.executeWithDotnet(filePath, sdkVersion, start, true);
  }

  /**
   * Execute C# file using dotnet, with fallback to creating a temporary project.
   */
  private executeWithDotnet(
    filePath: string,
    sdkVersion: string | undefined,
    start: number,
    allowFallback: boolean
  ): Promise<ExecutionResult> {
    return new Promise<ExecutionResult>((resolve) => {
      const fileDir = dirname(filePath);

      // First try: use dotnet run (if .csproj exists)
      const tryCommand = `dotnet run`;

      console.log(`[FastCode] Executing: "${tryCommand}" in directory: ${fileDir}`);
      console.log(`[FastCode] File: ${filePath}`);
      if (sdkVersion) {
        console.log(`[FastCode] Requested SDK version: ${sdkVersion}`);
      }

      this.currentProcess = exec(
        tryCommand,
        { timeout: 60000, maxBuffer: 5 * 1024 * 1024, cwd: fileDir, env: { ...process.env, DOTNET_SKIP_FIRST_TIME_EXPERIENCE: 'true' } },
        (error: ExecException | null, stdout: string, stderr: string) => {
          const duration = Date.now() - start;
          this.currentProcess = undefined;

          console.log(`[FastCode] Command exit code: ${error?.code ?? 0}`);
          if (stdout) console.log(`[FastCode] stdout: ${stdout}`);
          if (stderr) console.log(`[FastCode] stderr: ${stderr}`);

          // If it works, great!
          if (!error || error.code === 0) {
            console.log(`[FastCode] Direct execution succeeded`);
            resolve({
              stdout: stdout ?? '',
              stderr: stderr ?? '',
              exitCode: 0,
              duration,
            });
            return;
          }

          // Check if we should create a temporary project
          const errorOutput = (stdout + stderr).toLowerCase();
          const shouldFallback = 
            allowFallback &&
            (errorOutput.includes('not a valid project') ||
              errorOutput.includes('no matching files') ||
              errorOutput.includes('not found') ||
              errorOutput.includes('could not find') ||
              errorOutput.includes('не удалось найти') ||
              errorOutput.includes('невозможно найти'));

          console.log(`[FastCode] Should fallback to temp project: ${shouldFallback}`);

          if (shouldFallback) {
            // Try with temporary project
            console.log(`[FastCode] Creating temporary project for execution`);
            this.executeWithTemporaryProject(filePath, sdkVersion, start, resolve);
          } else {
            // Real error - return it
            console.log(`[FastCode] Returning error: ${error?.message}`);
            resolve({
              stdout: stdout ?? '',
              stderr: stderr ?? error?.message ?? 'Unknown error',
              exitCode: error?.code ?? 1,
              duration,
            });
          }
        }
      );
    });
  }

  /**
   * Create a temporary .csproj and run the file with it.
   */
  private executeWithTemporaryProject(
    filePath: string,
    sdkVersion: string | undefined,
    start: number,
    resolve: (result: ExecutionResult) => void
  ): void {
    const fileDir = dirname(filePath);
    const fileName = filePath.split(/[\\\/]/).pop() || 'Program.cs';
    const csprojName = `TempFastCode_${Date.now()}.csproj`;
    const csprojPath = `${fileDir}/${csprojName}`;
    const globalJsonPath = `${fileDir}/global.json`;
    let createdGlobalJson = false;

    try {
      // Create global.json to specify the SDK version if provided
      if (sdkVersion) {
        const globalJson = {
          sdk: {
            version: sdkVersion,
            rollForward: 'latestFeature',
          },
        };
        console.log(`[FastCode] Creating global.json to use SDK version: ${sdkVersion}`);
        writeFileSync(globalJsonPath, JSON.stringify(globalJson, null, 2));
        createdGlobalJson = true;
      }

      // Create minimal .csproj with the .cs file included
      // Note: Don't explicitly include the file - SDK auto-discovers .cs files
      // If we include it explicitly, we get NETSDK1022 duplicate items error
      const csproj = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <EnableDefaultCompileItems>false</EnableDefaultCompileItems>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="*.cs" />
  </ItemGroup>
</Project>`;
      console.log(`[FastCode] Creating temporary project: ${csprojName}`);
      console.log(`[FastCode] Project path: ${csprojPath}`);
      console.log(`[FastCode] Including file: ${fileName}`);
      writeFileSync(csprojPath, csproj);

      // Now run with the project using cwd option
      const runCommand = `dotnet run --project "${csprojName}"`;
      console.log(`[FastCode] Executing: "${runCommand}" in directory: ${fileDir}`);

      this.currentProcess = exec(
        runCommand,
        { timeout: 60000, maxBuffer: 5 * 1024 * 1024, cwd: fileDir, env: { ...process.env, DOTNET_SKIP_FIRST_TIME_EXPERIENCE: 'true' } },
        (error: ExecException | null, stdout: string, stderr: string) => {
          const duration = Date.now() - start;
          this.currentProcess = undefined;

          console.log(`[FastCode] Temp project execution exit code: ${error?.code ?? 0}`);
          if (stdout) console.log(`[FastCode] stdout: ${stdout}`);
          if (stderr) console.log(`[FastCode] stderr: ${stderr}`);

          // Clean up the temporary project and any build artifacts
          try {
            console.log(`[FastCode] Cleaning up temporary files...`);
            if (existsSync(csprojPath)) {
              unlinkSync(csprojPath);
              console.log(`[FastCode] Deleted: ${csprojName}`);
            }
            if (createdGlobalJson && existsSync(globalJsonPath)) {
              unlinkSync(globalJsonPath);
              console.log(`[FastCode] Deleted: global.json`);
            }
            const objDir = `${fileDir}/obj`;
            if (existsSync(objDir)) {
              this.deleteDirectoryRecursive(objDir);
              console.log(`[FastCode] Deleted: obj directory`);
            }
            const binDir = `${fileDir}/bin`;
            if (existsSync(binDir)) {
              this.deleteDirectoryRecursive(binDir);
              console.log(`[FastCode] Deleted: bin directory`);
            }
          } catch (cleanupErr) {
            // Ignore cleanup errors
            console.log(`[FastCode] Cleanup error (ignored): ${cleanupErr}`);
          }

          resolve({
            stdout: stdout ?? '',
            stderr: stderr ?? error?.message ?? 'Unknown error',
            exitCode: error ? error.code ?? 1 : 0,
            duration,
          });
        }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[FastCode] Error creating temporary project: ${msg}`, err);
      
      // Cleanup on error
      try {
        if (existsSync(csprojPath)) {
          unlinkSync(csprojPath);
        }
        if (createdGlobalJson && existsSync(globalJsonPath)) {
          unlinkSync(globalJsonPath);
        }
      } catch {
        // Ignore
      }
      
      resolve({
        stdout: '',
        stderr: `Error creating temporary project: ${msg}`,
        exitCode: 1,
        duration: Date.now() - start,
      });
    }
  }

  /**
   * Recursively delete a directory and its contents.
   */
  private deleteDirectoryRecursive(dirPath: string): void {
    if (!existsSync(dirPath)) {
      return;
    }
    const { readdirSync, rmSync } = require('fs');
    const files = readdirSync(dirPath);
    for (const file of files) {
      const filePath = `${dirPath}/${file}`;
      const stat = require('fs').statSync(filePath);
      if (stat.isDirectory()) {
        this.deleteDirectoryRecursive(filePath);
      } else {
        unlinkSync(filePath);
      }
    }
    rmSync(dirPath, { force: true });
  }

  /**
   * Debug a C# file - for now same as run, future versions can use VS Code debugger.
   */
  async debug(
    filePath: string,
    sdkVersion?: string
  ): Promise<ExecutionResult> {
    // Debug currently runs the code to test it
    // Full debugging would require setting up launch.json config
    return this.run(filePath, sdkVersion);
  }

  /**
   * Kill the currently running process if any.
   */
  cancel(): void {
    if (this.currentProcess) {
      this.currentProcess.kill();
      this.currentProcess = undefined;
    }
  }

  /**
   * Dispose of resources.
   */
  dispose(): void {
    this.cancel();
  }
}
