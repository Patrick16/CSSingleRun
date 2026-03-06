
# Implementation Plan: Console Input Output

**Branch**: `002-console-input-output` | **Date**: 2026-03-06 | **Spec**: [specs/002-console-input-output/spec.md](specs/002-console-input-output/spec.md)
**Input**: Feature specification from `/specs/002-console-input-output/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Enable interactive console input, real-time output, and process cancellation (via Ctrl+C) for running files by leveraging the standard VS Code terminal window. No custom output window is required; the standard terminal is preferred for native UX and simplicity. The feature will allow users to provide input, view output in real time, and cancel execution at any time, matching the behavior of a real terminal session.


Additionally, when a file run in a temp project folder is closed, or when VS Code is shut down, a context window should appear (unless disabled) for each open temp session, asking if the user wants to export the project before cleanup, with Yes/No options, a single Cancel (dismiss) option, and a "Show again" checkbox (checked by default, always synced with the context menu). If Yes is selected or the window is not shown, default cleanup logic is applied and the temp folder is removed. If No is selected, export project logic is run. If Cancel is chosen (or the window is dismissed), the file is not closed and the temp folder is not deleted. The "Show again" checkbox state is always synced with a context menu option "Ask before closing file" (visible and checkmarked in both editor and explorer context menus). If unchecked, the window will not appear again until re-enabled in the context menu. By default, project cleanup logic is applied when the file closes and removes the temp project folder for the current session.

## Technical Context

**Language/Version**: TypeScript (VS Code Extension API)
**Primary Dependencies**: VS Code API, Node.js child_process (for process spawning), no custom output window required
**Storage**: N/A
**Testing**: VS Code Extension Test Runner
**Target Platform**: VS Code (cross-platform)
**Project Type**: VS Code extension
**Performance Goals**: Real-time output (<100ms delay), responsive input, process cancellation within 1 second of Ctrl+C
**Constraints**: Use standard VS Code terminal for input/output (custom output window not required or preferred). User must be able to cancel running process with Ctrl+C.
**Scale/Scope**: Single-user, interactive session per run


**Context Window and Menu Logic**:
- Show a modal dialog (context window) with Yes/No options, a single Cancel (dismiss) option, and a "Show again" checkbox when closing a file in a temp project folder or shutting down VS Code, unless disabled.
- Checkbox is checked by default and always synced with a context menu option "Ask before closing file" (visible and checkmarked in both editor and explorer context menus).
- If Yes is selected or the window is not shown, apply default cleanup logic and remove the temp folder.
- If No is selected, run export project logic.
- If Cancel is chosen (or the window is dismissed), the file is not closed and the temp folder is not deleted (file is reopened if closed).
- If the checkbox is unchecked, do not show the window again until re-enabled in the context menu.
- By default, project cleanup logic is applied when the file closes and removes the temp project folder for the current session.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Extension-First**: ✔️ All code will be structured as a VS Code extension using official APIs.
- **Test-Driven Development**: ✔️ Automated tests will be written before implementation.
- **Minimal Permissions**: ✔️ Only minimal VS Code permissions required for terminal and process management.
- **User-Centric UX**: ✔️ Uses native VS Code terminal for best user experience, clear error messages, and actionable feedback.
- **TypeScript**: ✔️ All extension code in TypeScript.
- **Absolute Paths**: ✔️ All scripts and file operations use absolute paths.

No constitution violations expected for this feature.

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
