/**
 * Shared types and interfaces for FastCode C# runner extension.
 */

/** Currently only C# is supported */
export type SupportedLanguage = 'csharp';

/** Language configuration entry */
export interface LanguageConfig {
  id: SupportedLanguage;
  label: string;
  extension: string;
  vscodeLanguageId: string;
  versions: string[];
  defaultVersion: string;
  /** Command template to run a file. Use {file} as placeholder. */
  runCommand: (filePath: string, version?: string) => string;
  /** Boilerplate template for a new C# file */
  template: string;
}

/** Represents a C# file being executed */
export interface CSharpFile {
  filePath: string;
  sdkVersion: string;
  installedPackages: string[];
}

/** Represents a .NET SDK version detected on the system */
export interface CompilerRuntime {
  version: string;
  path: string;
  isDefault?: boolean;
}

/** Represents a NuGet package from the feed */
export interface NuGetPackage {
  id: string;
  version: string;
  description?: string;
  latestVersion?: string;
  allVersions?: string[];
}

/** Represents a NuGet package installed for a specific file */
export interface InstalledPackage {
  name: string;
  version: string;
  filePath: string;
  installedAt: Date;
}

/** Execution result from running a C# file */
export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  duration: number;
}

