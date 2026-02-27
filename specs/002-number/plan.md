# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: C# 10.0+ (default: latest installed, user can override via UI; auto-detect installed .NET SDKs)
**Primary Dependencies**: .NET SDK 6.0, 7.0, 8.0+ (auto-detected, user-selectable); NuGet (official feed, v3 API); VS Code APIs (context menu, file/process, UI)
**Storage**: File-based (.csproj in tmp folder per file, user export location for project copy)
**Testing**: VS Code extension tests (TypeScript/Jest for extension logic); C# run/debug tested via integration tests that launch .NET CLI and validate output/errors
**Target Platform**: Windows, Linux, macOS (cross-platform via .NET SDK; only platforms with .NET SDK supported)
**Project Type**: VS Code extension (TypeScript), dynamic C# project generator/manager (no global solution needed)
**Performance Goals**: Fast project creation (<1s), instant run/debug (<2s startup, cold); package search <1s
**Constraints**: No global project/solution required, minimal disk writes, user privacy (no telemetry), only user-authorized folders accessed
**Scale/Scope**: Single file or small script projects, user-driven export, typical use: 1-10 files per temp project

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Extension-First: All logic must be in the VS Code extension (TypeScript), no external scripts.
- Test Coverage: All commands (context menu, run/debug, package manager, export) must have automated tests.
- Linting & Formatting: All code must pass linting/formatting (ESLint/Prettier).
- Minimal Permissions: Only request permissions needed for file management, context menus, and process execution.
- Documentation: All commands/settings must be documented in package.json and README.md.
- Language: TypeScript for extension, C# for generated projects.
- VS Code APIs: All integration via official APIs.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
