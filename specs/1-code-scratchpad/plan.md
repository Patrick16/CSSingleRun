# Implementation Plan: Code Scratchpad

**Branch**: `[1-code-scratchpad]` | **Date**: 2026-02-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/1-code-scratchpad/spec.md`

## Summary

A VS Code extension that enables users to instantly write and run code in a scratch file for C#, Python, or JavaScript, without any manual project setup. The extension provides a UI for selecting language and version, manages scratch files, and displays output in the editor or output panel. Ideal for PoC, package testing, and algorithm practice.

## Technical Context

**Language/Version**: TypeScript (latest LTS)
**Primary Dependencies**: VS Code Extension API, vscode-languageclient, child_process (Node.js), Prettier, ESLint, Mocha (for tests)
**Storage**: N/A (scratch files are temporary, managed in workspace or temp folder)
**Testing**: Mocha + Chai (unit/integration), vscode-test (extension integration)
**Target Platform**: VS Code (Windows, macOS, Linux)
**Project Type**: VS Code extension (TypeScript)
**Performance Goals**: Code runs in <2s for 95% of cases; UI responds in <200ms
**Constraints**: No persistent storage; minimal permissions; no project files created
**Scale/Scope**: Single extension, supports at least 3 languages at launch

## Constitution Check

- All code must be in a VS Code extension (TypeScript)
- Automated tests for all commands/features
- Linting/formatting enforced (ESLint/Prettier)
- Only minimal permissions in package.json
- All commands/settings documented in package.json/README.md
- Must use VS Code APIs for all editor integration
- No direct file system access outside VS Code APIs unless justified

## Project Structure

### Documentation (this feature)

```text
specs/1-code-scratchpad/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── extension.ts         # Main extension entry point
├── scratchManager.ts    # Handles scratch file creation/management
├── runner.ts            # Handles code execution for each language
├── languageSelector.ts  # UI for language/version selection
├── outputPanel.ts       # Displays code output
├── types/
│   └── index.d.ts       # Shared types/interfaces
└── test/
    ├── extension.test.ts
    └── ...
```

