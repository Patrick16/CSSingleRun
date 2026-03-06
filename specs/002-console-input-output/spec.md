**Feature Specification: Console Input Output**

**Feature Branch**: `002-console-input-output`
**Created**: 2026-03-06
**Status**: Draft
**Input**: User description: "i want enable input in console when running file. and watch reallife output in console"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Interactive Console Input (Priority: P1)

As a user running a file, I want to provide input directly to the console so that my program can receive and process user input as if it were running in a real terminal.

**Why this priority**: This is essential for running programs that require user interaction, enabling a complete and realistic development and debugging experience.

**Independent Test**: Can be fully tested by running a file that prompts for input and verifying that the user can type into the console and the program receives the input correctly.

**Acceptance Scenarios**:

1. **Given** a file that requests input, **When** the file is run, **Then** the user can type into the console and the program receives the input.
2. **Given** a running program waiting for input, **When** the user provides input, **Then** the program continues execution using the provided input.

---

### User Story 2 - Real-Time Output Viewing (Priority: P2)

As a user running a file, I want to see the program's output in real time in the console so that I can observe the program's behavior as it executes.

**Why this priority**: Real-time feedback is critical for debugging, monitoring, and understanding program flow, especially for interactive or long-running tasks.

**Independent Test**: Can be fully tested by running a file that produces output over time and verifying that output appears in the console as soon as it is generated.

**Acceptance Scenarios**:

1. **Given** a file that produces output, **When** the file is run, **Then** the output appears in the console immediately as it is generated.
2. **Given** a long-running process, **When** it produces output at intervals, **Then** the user sees each output in real time without delay.

---

### User Story 3 - Cancel Running Process (Priority: P1)

As a user running a file, I want to be able to cancel the running process by entering Ctrl+C in the terminal, so I can stop execution at any time just like in a real terminal.

**Why this priority**: Immediate process cancellation is a core expectation for interactive terminal sessions and is critical for user control and safety.

**Independent Test**: Can be fully tested by running a file, entering Ctrl+C in the terminal, and verifying that the process is terminated promptly.

**Acceptance Scenarios**:

1. **Given** a running file, **When** the user enters Ctrl+C in the terminal, **Then** the running process is terminated immediately and the console returns to the prompt.

---


### User Story 4 - Context Window for Export/Close (Priority: P1)

As a user, when I close a file that was run in a temp project folder, I want a context window to appear (including on VS Code shutdown) asking if I want to export the project before cleanup, with options Yes/No, and a "Show again" checkbox (checked by default, always synced with the context menu). If I choose Yes, the default cleanup logic is applied. If I choose No, the export project logic is run. If I dismiss the window (Cancel), the file is not closed and the temp folder is not deleted. If the checkbox is unchecked, this window will not appear again until re-enabled in the context menu.

**Why this priority**: Prevents accidental loss of work, gives user control over export, and provides a clear, user-friendly workflow for project cleanup.

**Independent Test**: Can be fully tested by running a file, closing it or shutting down VS Code, and verifying the context window appears with correct options and checkbox behavior, and that the correct logic is triggered based on user choice and checkbox state.

**Acceptance Scenarios**:

1. **Given** a file in a temp project folder, **When** the user closes the file or shuts down VS Code, **Then** a context window appears with Yes/No options, a single Cancel (dismiss) option, and a checked "Show again" checkbox.
2. **Given** the context window, **When** the user selects Yes, **Then** the default cleanup logic is applied and the temp folder is removed.
3. **Given** the context window, **When** the user selects No, **Then** the export project logic is run.
4. **Given** the context window, **When** the user unchecks "Show again", **Then** the window will not appear again until re-enabled in the context menu.
5. **Given** the context menu, **When** the user toggles "Ask about exporting before closing file", **Then** the context window behavior is enabled/disabled accordingly and the checkbox state is always synced.
6. **Given** the context window, **When** the user clicks Cancel or dismisses the window, **Then** the file is not closed and the temp folder is not deleted.
7. **Given** the editor or explorer context menu, **When** the user views "Ask before closing file", **Then** a checkmark is always shown for the enabled state and is always in sync with the checkbox in the context window.
8. **Given** the default state, **When** the user closes a file, **Then** the default cleanup logic is applied and the temp folder is removed if the context window is not shown.

---



### Edge Cases

- What happens if the user tries to cancel a process that has already exited? (No error, clear message or no-op)

- What happens if the user provides input after the program has finished? (Input should be ignored or a clear message shown)
- How does the system handle programs that do not request input? (Console remains available, but no input is required)
- What if the output is very large or very fast? (System should not lag or lose output)

## Requirements *(mandatory)*


### Functional Requirements

- **FR-007**: System MUST allow the user to cancel the running process by entering Ctrl+C in the terminal, and MUST terminate the process promptly.

- **FR-001**: System MUST allow users to provide input to the console while a file is running.
- **FR-002**: System MUST deliver user input to the running program in real time.
- **FR-003**: System MUST display program output in the console as soon as it is generated (real-time streaming).
- **FR-004**: System MUST handle programs that do not request input without errors.
- **FR-005**: System MUST handle end-of-input gracefully when the program finishes.
- **FR-006**: System MUST support large and rapid output without lag or data loss.

### Additional Functional Requirements

- **FR-008**: System MUST show a context window with Yes/No options and a "Show again" checkbox (checked by default, syncs with context menu) when closing a file in a temp project folder, unless disabled.
- **FR-009**: System MUST apply default cleanup logic and remove the temp project folder if Yes is selected or if the context window is not shown.
- **FR-010**: System MUST run export project logic if No is selected in the context window.
- **FR-011**: System MUST sync the "Show again" checkbox state between the context window and the context menu option "Ask about exporting before closing file".

### Key Entities

- **Console Session**: Represents the interactive session between the user and the running program, including input and output streams.

### Additional Key Entities

- **Context Window**: Modal dialog shown when closing a file in a temp project folder, with Yes/No options and a "Show again" checkbox.
- **Context Menu Option**: Menu item "Ask about exporting before closing file" that toggles the context window behavior and syncs with the checkbox.
## Success Criteria *(mandatory)*


### Measurable Outcomes

- **SC-006**: 100% of running processes can be cancelled by Ctrl+C in the terminal, and are terminated within 1 second of the user action.

- **SC-001**: 100% of programs requiring input can receive user input via the console during execution.
- **SC-002**: 100% of program output is displayed in the console in real time (within 100ms of being generated).
- **SC-003**: No user input is accepted after the program has finished (with clear feedback).
- **SC-004**: No output is lost or delayed, even for high-frequency or large-volume output programs.
- **SC-005**: User satisfaction: 90% of users report the console experience as "realistic" and "responsive" in user testing.

### Additional Measurable Outcomes

- **SC-008**: 100% of file closes in temp project folders trigger the context window unless disabled, and correct logic is applied based on user choice and checkbox state.

## Assumptions

- Programs are expected to use standard input/output streams for interaction.
- The console interface is available and visible to the user during program execution.
- Real-time is defined as within 100ms of output generation.
