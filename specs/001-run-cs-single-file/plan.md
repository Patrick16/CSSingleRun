src/
tests/
ios/ or android/
directories captured above]

# Implementation Plan: Run and Debug Single C# Files

**Branch**: `001-run-cs-single-file` | **Date**: 2026-02-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-run-cs-single-file/spec.md`

## Summary

Enable users to run and debug single .cs files in VS Code without manual csproj/solution setup. The extension will:
- Generate a temporary csproj in a temp folder, dynamically configured for the user's selected framework and NuGet packages.
- Associate the user's .cs file with this temp project for build/run/debug.
- Provide UI for framework version selection, live NuGet package search (case-insensitive), version selection, package management, and export as project.
- Allow seamless export: copy the temp project, .cs file, and all settings/packages to a user-specified directory and name.
All logic must be extension-first, user-centric, and TDD-compliant.

## Technical Context

**Language/Version**: TypeScript (VS Code API), C# (runtime, user code)
**Primary Dependencies**: VS Code Extension API, .NET SDK (user system), NuGet.org API, Omnisharp (for debugging), dotnet CLI (for csproj/project manipulation)
**Storage**: Temporary folder for generated csproj and user .cs file; session config in workspaceState
**Testing**: VS Code Extension Test Runner, Mocha/Chai
**Target Platform**: Windows, macOS, Linux (VS Code)
**Project Type**: VS Code extension
**Performance Goals**: Package search <2s, run/debug startup <3s
**Constraints**: No manual csproj/solution required for core flow; minimal permissions; must not require admin rights
**Scale/Scope**: Single-user, per-session config; no server-side state

## Constitution Check

- Extension-First: All logic as VS Code extension commands/contributions (PASS)
- TDD: Tests before implementation, use VS Code test runner (PASS)
- Minimal Permissions: Only request required VS Code permissions (PASS)
- User-Centric UX: All UI/commands discoverable, clear errors (PASS)
- TypeScript only for extension code (PASS)
- Absolute paths for scripts/file ops (PASS)
- Marketplace publish only after all tests/checklists pass (PASS)

## Project Structure

### Documentation (this feature)

```text
specs/001-run-cs-single-file/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── extension/
│   ├── commands/
│   ├── services/
│   ├── ui/
│   └── util/
└── test/
    ├── contract/
    ├── integration/
    └── unit/
```

**Structure Decision**: Use a single extension project in src/extension, with subfolders for commands, services, UI, and utilities. All tests in src/test. Temp project/csproj generation logic is encapsulated in a service module.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [none]    |            |                                     |

## Implementation Rationale & Improvements

- Generating a csproj in a temp folder allows full control over target framework, package references, and debug/run configuration, while keeping the user's workspace clean.
- Associating the .cs file with the temp project enables reliable build, run, and debug using standard .NET tooling and Omnisharp integration.
- This approach makes export trivial: simply copy the temp folder to the user’s chosen location, ensuring all settings and dependencies are preserved.
- All user choices (framework, packages, etc.) are reflected in the generated csproj, providing transparency and reproducibility.

**Open Questions:**
- What is the most robust way to run/debug a single .cs file via a generated csproj on all platforms? (RESEARCH NEEDED)
- How to handle edge cases (e.g., file locks, temp folder cleanup, package restore failures)?
