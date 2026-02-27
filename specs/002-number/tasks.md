---

description: "Task list for C# context menu run/debug & package manager"
---

# Tasks: C# Context Menu Run/Debug & Package Manager

**Input**: Design documents from `/specs/002-number/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Remove legacy language-agnostic scratchpad and package manager code from src/
- [x] T002 [P] Clean up package.json to remove old commands, menus, and contributions unrelated to C# context menu
- [x] T003 [P] Update README.md and docs to remove references to legacy features
- [x] T004 [P] Ensure ESLint/Prettier config is present and up to date

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T005 Implement .NET SDK/Runtime detection in src/languageDetector.ts
- [x] T006 [P] Refactor src/languages.ts to support only C# and dynamic compiler list
- [x] T007 [P] Refactor src/runner.ts to support C# file execution/debugging with selected compiler
- [x] T008 [P] Refactor src/scratchManager.ts for per-file C# context (no project/solution)
- [x] T009 [P] Refactor src/outputPanel.ts for C#-specific output and error reporting
- [x] T010 [P] Update src/types/index.ts for new entities: CSharpFile, CompilerRuntime, NuGetPackage, InstalledPackage

---

## Phase 3: User Story 1 - Run/Debug C# File from Context Menu (Priority: P1) 🎯 MVP

**Goal**: User can right-click any .cs file and select "Run" or "Debug" to execute/debug instantly, no project/solution required

**Independent Test**: Right-click .cs file → Run/Debug → output or debugger launches

- [x] T011 [US1] Add context menu items for .cs files in package.json (Run/Debug)
- [x] T012 [US1] Implement VS Code command handler for "Run C# File" in src/extension.ts
- [x] T013 [US1] Implement VS Code command handler for "Debug C# File" in src/extension.ts
- [ ] T014 [US1] Integrate output panel for run/debug results in src/outputPanel.ts
- [ ] T015 [US1] Add tests for context menu and run/debug commands in src/test/suite/extension.test.ts

---

## Phase 4: User Story 2 - Compiler Selector Based on Installed Compilers (Priority: P2)

**Goal**: User can select which installed .NET SDK/compiler to use for running/debugging .cs file

**Independent Test**: Context menu shows compiler selector; run/debug uses selected compiler

- [ ] T016 [US2] Implement UI for compiler/runtime selection in context menu or QuickPick (src/extension.ts)
- [ ] T017 [US2] Integrate dynamic compiler list from src/languageDetector.ts
- [ ] T018 [US2] Pass selected compiler/runtime to runner in src/runner.ts
- [ ] T019 [US2] Add tests for compiler selection and correct usage in src/test/suite/extension.test.ts

---

## Phase 5: User Story 3 - NuGet Package Manager for Single File (Priority: P3)

**Goal**: User can search NuGet, select version, and install package for a .cs file (no project/solution)

**Independent Test**: Search NuGet by name, select version, install, and use in file

- [ ] T020 [US3] Implement NuGet package search UI for .cs files (webview or QuickPick) in src/sidebarView.ts
- [ ] T021 [US3] Integrate NuGet v3 API for search and version listing in src/packageManager.ts
- [ ] T022 [US3] Implement per-file package install logic (local cache or script context) in src/packageManager.ts
- [ ] T023 [US3] Ensure installed packages are available to runner/debugger in src/runner.ts
- [ ] T024 [US3] Add tests for package search, version selection, and install in src/test/suite/extension.test.ts

---

## Final Phase: Polish & Cross-Cutting Concerns

- [ ] T025 [P] Refactor and document all new/changed code (src/, README.md)
- [ ] T026 [P] Update extension manifest (package.json) for permissions, menus, and contributions
- [ ] T027 [P] Manual test: Run, debug, and install package for .cs file on Windows, Mac, Linux
- [ ] T028 [P] Review and update CHANGELOG.md

---

## Dependencies

- Phase 1 (Setup) must be completed before any foundational or user story work
- Phase 2 (Foundational) must be completed before user stories
- User stories can be implemented in order of priority (US1 → US2 → US3)
- Polish phase can run in parallel with final user story testing

## Parallel Execution Examples

- T002, T003, T004 can run in parallel after T001
- T006–T010 can run in parallel after T005
- T015, T019, T024 (test tasks) can run in parallel with implementation tasks in their phase
- T025–T028 (polish) can run in parallel after all user stories are complete

## Implementation Strategy

- MVP: Complete all tasks for User Story 1 (Run/Debug C# File from Context Menu)
- Incremental: Deliver compiler selector (US2) and NuGet package manager (US3) as independent increments
- Each user story is independently testable and delivers user value

---
