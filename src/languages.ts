import { LanguageConfig, SupportedLanguage } from './types';
import { LanguageDetector } from './languageDetector';

/**
 * C# language configuration.
 * Versions are populated dynamically at runtime based on installed .NET SDKs.
 */
export let LANGUAGES: Record<'csharp', LanguageConfig> = {
  csharp: {
    id: 'csharp',
    label: 'C# (.NET)',
    extension: '.cs',
    vscodeLanguageId: 'csharp',
    versions: ['8.0', '7.0', '6.0'], // Will be replaced with detected SDKs
    defaultVersion: '8.0',
    runCommand: (filePath: string, version?: string) => {
      // Use `dotnet script` if available, otherwise `dotnet run`
      return `dotnet "${filePath}"`;
    },
    template: [
      '// C# Quick Runner',
      '// Write your code below and run from context menu',
      '',
      'using System;',
      'using System.Linq;',
      'using System.Collections.Generic;',
      '',
      'class Program',
      '{',
      '    static void Main()',
      '    {',
      '        Console.WriteLine("Hello from FastCode!");',
      '    }',
      '}',
      '',
    ].join('\n'),
  },
};

/**
 * Initialize C# versions based on detected .NET SDKs.
 * Run this during extension activation to detect installed SDKs.
 */
export async function initializeLanguageVersions(): Promise<void> {
  try {
    const sdks = await LanguageDetector.detectDotNetSdks();

    if (sdks.length > 0) {
      const versions = sdks.map((sdk) => sdk.version);
      LANGUAGES.csharp.versions = versions;
      LANGUAGES.csharp.defaultVersion = versions[0];
      console.log('✓ .NET SDKs detected:', versions);
    } else {
      console.warn('No .NET SDKs detected. Using defaults.');
    }
  } catch (error) {
    console.error('Error initializing language versions:', error);
  }
}

/**
 * Get C# language config.
 */
export function getLanguageConfig(language: 'csharp'): LanguageConfig | undefined {
  return LANGUAGES[language];
}

/**
 * Get all supported language IDs (currently only C#).
 */
export function getSupportedLanguages(): ['csharp'] {
  return ['csharp'];
}

