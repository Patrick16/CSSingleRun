
# Feature Specification: C# Context Menu Run/Debug & Package Manager

**Feature Branch**: `002-number`
**Created**: 2026-02-26  
**Status**: Draft  
**Input**: User description: "Context menu for .cs files: run/debug without project/solution, compiler selector based on installed compilers, package manager with NuGet feed, search by name, select package version, install for file."


## User Scenarios & Testing *(mandatory)*

### User Story 1 - Run/Debug C# File from Context Menu (Priority: P1)

As a user, I want to right-click any `.cs` file in the VS Code explorer and select "Run" or "Debug" so I can execute or debug C# code instantly, without creating a project or solution.

**Why this priority**: This enables the core workflow of running/debugging C# files with zero setup, which is the main value proposition.

**Independent Test**: Can be fully tested by right-clicking a `.cs` file and selecting "Run" or "Debug"; the file executes or launches in the debugger without requiring a project/solution.

**Acceptance Scenarios**:

1. **Given** a `.cs` file in the workspace, **When** I right-click and choose "Run", **Then** the file executes and output is shown.
2. **Given** a `.cs` file, **When** I right-click and choose "Debug", **Then** the file launches in the debugger with breakpoints supported.

---

### User Story 2 - Compiler Selector Based on Installed Compilers (Priority: P2)

As a user, I want to select which installed C# compiler/runtime to use (e.g., .NET 6, .NET 7, .NET 8) when running or debugging a `.cs` file, so I can target different environments.

**Why this priority**: Users may have multiple .NET SDKs installed and need to choose the correct one for compatibility/testing.

**Independent Test**: Can be tested by opening the context menu, seeing a compiler selector, and running/debugging the file with the chosen compiler.

**Acceptance Scenarios**:

1. **Given** multiple .NET SDKs installed, **When** I open the context menu for a `.cs` file, **Then** I can select from available compilers/runtimes.
2. **Given** a compiler selected, **When** I run/debug the file, **Then** it uses the selected compiler/runtime.

---

### User Story 3 - NuGet Package Manager for Single File (Priority: P3)

As a user, I want to search for NuGet packages by name, select a version, and install them for my `.cs` file, so I can use external libraries without a project/solution.

**Why this priority**: Enables real-world C# scripting by allowing package dependencies without project setup.

**Independent Test**: Can be tested by searching for a NuGet package, selecting a version, and confirming it is available for the file.

**Acceptance Scenarios**:

1. **Given** a `.cs` file, **When** I search for a NuGet package by name, **Then** matching packages are shown from the NuGet feed.
2. **Given** a package selected, **When** I select a version and install, **Then** the package is available for the file's execution context.

---

## Functional Requirements

1. The extension must add context menu items "Run C# File" and "Debug C# File" for `.cs` files in the VS Code explorer.
2. Running or debugging a `.cs` file must not require a project or solution; it should work for standalone files.
3. The extension must detect all installed C# compilers/runtimes (e.g., all .NET SDKs) and present them as selectable options.
4. The user must be able to select which compiler/runtime to use for running/debugging.
5. The extension must provide a package manager UI for `.cs` files, allowing users to search NuGet by name, view results, select a version, and install the package for the file.
6. Package manager must use the official NuGet feed and support searching by partial name.
7. The user must be able to select a specific version of a package before installing.
8. Installed packages must be available to the file when running/debugging.
9. All features must work without requiring a project or solution file.

## Success Criteria

- Users can run or debug any `.cs` file via context menu without creating a project/solution.
- Users can select from all installed C# compilers/runtimes when running/debugging.
- Users can search for NuGet packages by name, see results, select a version, and install for a single file.
- Installed packages are available to the file at runtime/debug time.
- All actions complete in under 5 seconds for local operations (excluding network search/install).
- At least 95% of user attempts to run/debug or install packages succeed without errors.
- User feedback indicates the feature is easy to discover and use.

## Key Entities

- **CSharpFile**: Represents a standalone `.cs` file in the workspace.
- **CompilerRuntime**: Represents an installed C# compiler/runtime (e.g., .NET SDK version).
- **NuGetPackage**: Represents a NuGet package (name, available versions, description).
- **InstalledPackage**: Represents a package installed for a specific file.

## Assumptions

- Users have at least one .NET SDK installed.
- Network access is available for NuGet package search/install.
- Standalone `.cs` files can be executed/debugged using `dotnet-script` or similar tools.
- Package installation for a file is handled via a local cache or script context.


1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- What happens when [boundary condition]?
- How does system handle [error scenario]?

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST [specific capability, e.g., "allow users to create accounts"]
- **FR-002**: System MUST [specific capability, e.g., "validate email addresses"]  
- **FR-003**: Users MUST be able to [key interaction, e.g., "reset their password"]
- **FR-004**: System MUST [data requirement, e.g., "persist user preferences"]
- **FR-005**: System MUST [behavior, e.g., "log all security events"]

*Example of marking unclear requirements:*

- **FR-006**: System MUST authenticate users via [NEEDS CLARIFICATION: auth method not specified - email/password, SSO, OAuth?]
- **FR-007**: System MUST retain user data for [NEEDS CLARIFICATION: retention period not specified]

### Key Entities *(include if feature involves data)*

- **[Entity 1]**: [What it represents, key attributes without implementation]
- **[Entity 2]**: [What it represents, relationships to other entities]

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: [Measurable metric, e.g., "Users can complete account creation in under 2 minutes"]
- **SC-002**: [Measurable metric, e.g., "System handles 1000 concurrent users without degradation"]
- **SC-003**: [User satisfaction metric, e.g., "90% of users successfully complete primary task on first attempt"]
- **SC-004**: [Business metric, e.g., "Reduce support tickets related to [X] by 50%"]
