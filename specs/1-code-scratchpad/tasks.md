---
description: "Task list for code-scratchpad VS Code extension"
---

# Tasks: Code Scratchpad

**Input**: Design documents from `/specs/1-code-scratchpad/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create src/ and test/ directories per plan.md
- [x] T002 Initialize VS Code extension project (TypeScript)
- [x] T003 [P] Configure ESLint and Prettier in project root
- [x] T004 [P] Add Mocha, Chai, and vscode-test for testing
- [x] T005 [P] Add basic extension scaffolding in src/extension.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T006 Implement scratch file manager in src/scratchManager.ts
- [x] T007 Implement code runner abstraction in src/runner.ts
- [x] T008 [P] Implement output panel in src/outputPanel.ts
- [x] T009 [P] Add shared types/interfaces in src/types/index.ts

---

## Phase 3: User Story 1 - Write Code Instantly (P1)

**Goal**: User can write and run code in a scratch file for C#, Python, or JavaScript without project setup
**Independent Test Criteria**: User selects language, writes code, runs it, and sees output in the editor/output panel

- [x] T010 [US1] Register command to open scratchpad in src/extension.ts
- [x] T011 [P] [US1] Create scratch file for selected language in src/scratchManager.ts
- [x] T012 [P] [US1] Implement code execution logic for C#, Python, JS in src/runner.ts
- [x] T013 [P] [US1] Display code output in output panel in src/outputPanel.ts
- [x] T014 [US1] Add tests for scratch file creation and code execution in test/suite/extension.test.ts

---

## Phase 4: User Story 2 - Language & Version Selection (P2)

**Goal**: User can select programming language and version from a friendly UI
**Independent Test Criteria**: User opens UI, picks language/version, scratchpad updates accordingly

- [x] T015 [US2] Implement language/version selector UI in src/languageSelector.ts
- [x] T016 [P] [US2] Integrate selector with scratch file/session in src/scratchManager.ts
- [x] T017 [P] [US2] Update runner to respect selected language/version in src/runner.ts
- [x] T018 [US2] Add tests for language/version selection in test/suite/extension.test.ts

---

## Final Phase: Polish & Cross-Cutting Concerns

- [x] T019 Add documentation for all commands/settings in package.json and README.md
- [x] T020 [P] Add user feedback mechanism (optional)
- [x] T021 [P] Review and minimize extension permissions in package.json
- [x] T022 [P] Final code review and refactor for maintainability

## Dependencies

- US1 must be complete before US2 can be fully tested
- Setup and Foundational phases must be complete before any user story

## Parallel Execution Examples

- T003, T004, T005 can be done in parallel
- T008, T009 can be done in parallel
- T011, T012, T013 can be done in parallel
- T016, T017 can be done in parallel
- T020, T021, T022 can be done in parallel

## Implementation Strategy

- MVP: Complete all US1 tasks (T010–T014)
- Incremental: Add US2 (T015–T018), then polish

---

All tasks are marked as done. Update status as you implement new features or refactor.
