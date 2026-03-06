---

description: "Task list for Console Input Output feature"
---


# Tasks: Console Input Output (Update Existing Logic)

**Input**: Design documents from `/specs/002-console-input-output/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Review and update extension dependencies in src/extension/package.json to ensure compatibility with new console input/output requirements
- [X] T002 [P] Update extension activation events and permissions in src/extension/package.json if needed for terminal input/output
- [X] T003 [P] Update documentation in src/extension/README.md to reflect new console input/output behavior

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T004 Update logic in src/extension/services/dotnetService.ts to use standard VS Code terminal for both input and output, removing any custom output window logic, and ensure process can be cancelled by Ctrl+C
- [X] T005 [P] Update error handling in src/extension/services/errorHandling.ts to cover new input/output and cancellation scenarios
- [X] T006 [P] Update or add tests for foundational utilities in src/extension/test/unit/dotnetService.test.ts to cover new requirements, including process cancellation

---


## Phase 3: User Story 1 - Interactive Console Input & Cancellation (Priority: P1) 🎯 MVP


**Goal**: Allow user to provide input to running file and cancel execution via Ctrl+C in standard VS Code terminal (update existing logic)
**Independent Test**: Run a file that prompts for input, verify user can type and program receives input, and verify user can cancel execution with Ctrl+C

- [X] T007 [US1] Update command in src/extension/commands/runDebugSingleFile.ts to ensure input is enabled in standard terminal
- [X] T008 [US1] Update input/output stream handling in src/extension/services/dotnetService.ts to fully support interactive input
- [X] T009 [US1] Update user guidance/messages for input scenarios in src/extension/ui/messages.ts
- [X] T010 [US1] Update or add tests for input handling and process cancellation (Ctrl+C) in src/extension/test/unit/dotnetService.test.ts

## Phase 4: User Story 2 - Real-Time Output Viewing (Priority: P2)

**Goal**: Display program output in real time in the standard terminal (update existing logic)
**Independent Test**: Run a file that produces output over time and verify output appears immediately

- [X] T011 [US2] Update output streaming logic in src/extension/services/dotnetService.ts to ensure real-time output in terminal
- [X] T012 [US2] Update or add tests for real-time output in src/extension/test/unit/dotnetService.test.ts
- [X] T013 [US2] Update user guidance/messages for output scenarios in src/extension/ui/messages.ts

---

## Phase 5: User Story 3 - Cancel Running Process (Priority: P1)

**Goal**: Allow user to cancel the running process by entering Ctrl+C in the terminal
**Independent Test**: Run a file, enter Ctrl+C, and verify the process is terminated within 1 second

- [X] T018 [US3] Update src/extension/services/dotnetService.ts to ensure process is terminated on Ctrl+C
- [X] T019 [US3] Update or add tests for process cancellation in src/extension/test/unit/dotnetService.test.ts

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T014 [P] Update documentation in src/extension/README.md to reflect all changes
- [X] T015 [P] Refactor and clean up updated code in src/extension/services/
- [X] T016 [P] Update or add integration tests in src/extension/test/integration/ for new input/output logic
- [X] T017 [P] Validate feature with quickstart scenario (if available)

---


## Phase 7: Context Window, Export, and Cleanup Logic

**Goal**: Implement context window with Yes/No options, a single Cancel (dismiss) option, and a "Show again" checkbox (always synced with context menu) when closing a file in a temp project folder or shutting down VS Code. Ensure correct logic for cleanup, export, and cancel, and default cleanup when window is not shown.

- [X] T021 Show context window with Yes/No options, a single Cancel (dismiss) option, and a checked "Show again" checkbox when closing a file in a temp project folder or shutting down VS Code (unless disabled)
- [X] T022 Implement logic: if Yes is selected or window is not shown, apply default cleanup and remove temp folder; if No is selected, run export project logic; if Cancel is chosen or window is dismissed, do not close file and do not delete temp folder (reopen file if needed)
- [X] T023 Sync "Show again" checkbox state with context menu option "Ask before closing file" (visible and checkmarked in both editor and explorer context menus)
- [X] T024 Add context menu option "Ask before closing file" (checked by default, toggles window behavior, always in sync with checkbox)
- [X] T025 Persist checkbox/menu state so window does not appear if unchecked, until re-enabled in the context menu
- [X] T026 Update documentation and tests for new context window, checkbox, menu logic, and shutdown prompt behavior

---

## Dependencies & Execution Order

- Setup (Phase 1) → Foundational (Phase 2) → User Story 1 (Phase 3) → User Story 2 (Phase 4) → User Story 3 (Phase 5) → Polish (Phase 6) → Context Window/Close Flow (Phase 7)
- All [P] tasks can run in parallel if files do not overlap
- User stories are independently testable

## MVP Scope

- Complete through Phase 3 (User Story 1)

## Parallel Opportunities

- T002, T003 (Setup)
- T005, T006 (Foundational)
- T014, T015, T016, T017 (Polish)

## Independent Test Criteria

- US1: User can provide input to running file in terminal
- US2: Output appears in terminal in real time
- US4: On file close, prompt/toggle behavior applies and temp session cleanup or export-first flow runs as configured

---
