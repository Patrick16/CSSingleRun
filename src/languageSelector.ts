import * as vscode from 'vscode';
import { SupportedLanguage } from './types';
import { LANGUAGES, getSupportedLanguages } from './languages';

export interface LanguageSelection {
  language: SupportedLanguage;
  version: string;
}

/**
 * Provides a friendly QuickPick UI for selecting language and version.
 */
export async function showLanguageSelector(): Promise<
  LanguageSelection | undefined
> {
  // Step 1: Pick language
  const languageItems = getSupportedLanguages().map((id) => {
    const lang = LANGUAGES[id];
    return {
      label: lang.label,
      description: `(${lang.extension})`,
      id: lang.id,
    };
  });

  const pickedLang = await vscode.window.showQuickPick(languageItems, {
    placeHolder: 'Select a programming language',
    title: 'FastCode: Select Language',
  });

  if (!pickedLang) {
    return undefined;
  }

  const langConfig = LANGUAGES[pickedLang.id];

  // Step 2: Pick version
  const versionItems = langConfig.versions.map((v) => ({
    label: v,
    description: v === langConfig.defaultVersion ? '(default)' : '',
  }));

  const pickedVersion = await vscode.window.showQuickPick(versionItems, {
    placeHolder: `Select ${langConfig.label} version`,
    title: `FastCode: Select ${langConfig.label} Version`,
  });

  if (!pickedVersion) {
    return undefined;
  }

  return {
    language: pickedLang.id,
    version: pickedVersion.label,
  };
}
