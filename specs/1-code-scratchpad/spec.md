# Feature Specification: Code Scratchpad

**Feature Branch**: `[1-code-scratchpad]`  
**Created**: 2026-02-26  
**Status**: Draft  
**Input**: User description: "I build vs code extension to allow write code without setting and configuring all project infrastructure stuff. For example i want to write simple console app in .net. So I don't need to create new project and solution, but i will write code in automaticaly created cs file. This extension will be useful for PoC, trying some packages, or training in algorithms writing. Extension should have ui friendly adjustment for selecting PL and PL version."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Write Code Instantly (Priority: P1)

As a user, I want to write and run code in a chosen language (e.g., C#, Python, JS) without setting up a project, so I can quickly test ideas, try packages, or practice algorithms.

**Why this priority**: Enables instant feedback and experimentation, which is the core value of the extension.

**Independent Test**: User opens the extension, selects a language, writes code, and runs it without any manual setup. Output is shown in the editor or output panel.

**Acceptance Scenarios**:
1. **Given** the extension is installed, **When** the user selects a language and writes code, **Then** the code runs and output is displayed.
2. **Given** a new session, **When** the user writes code, **Then** a file is created automatically for the selected language.

---

### User Story 2 - Language & Version Selection (Priority: P2)

As a user, I want to select the programming language and version from a friendly UI, so I can test code in different environments.

**Why this priority**: Allows flexibility and relevance for different PoC or learning needs.

**Independent Test**: User can open a UI, pick a language and version, and the scratchpad updates accordingly.

**Acceptance Scenarios**:
1. **Given** the extension is open, **When** the user opens the language selector, **Then** a list of supported languages and versions is shown.
2. **Given** a language/version is selected, **When** the user writes code, **Then** the scratch file uses the correct language and version context.

---

## Functional Requirements

1. The extension must allow users to write and execute code in a scratch file without manual project setup.
2. The extension must support at least C#, Python, and JavaScript initially.
3. The extension must provide a UI for selecting programming language and version.
4. The extension must automatically create and manage scratch files for each session/language.
5. The extension must display code output in the editor or output panel.
6. The extension must not require any manual configuration or project files from the user.
7. The extension must allow users to install and use packages/libraries in the scratch context if supported by the language.

## Success Criteria

- Users can write and run code in a supported language within 30 seconds of opening the extension.
- 95% of code runs display output within 2 seconds after execution.
- Users can switch languages/versions via UI in under 5 seconds.
- No manual project or solution setup is required for any supported language.
- At least 3 languages are supported at launch.
- User satisfaction (measured via feedback) is above 90% for "ease of use".

## Key Entities

- Scratch File
- Language Selector UI
- Output Panel
- Language/Version Context

## Assumptions

- Users have the required runtimes/interpreters installed for selected languages.
- Only commonly used language versions are supported initially.
- Package/library installation is limited to what is feasible for each language.

## Dependencies

- VS Code extension API
- Language runtimes (user system)

## Out of Scope

- Full-featured project scaffolding
- Advanced debugging tools
- Persistent project management

## Open Questions

None.
