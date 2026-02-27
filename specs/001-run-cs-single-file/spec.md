
# Feature Specification: Run and Debug Single C# Files

**Feature Branch**: `001-run-cs-single-file`  
**Created**: 2026-02-27  
**Status**: Draft  
**Input**: User description: "Build a VS Code extension to run and debug single .cs files without configuring csproj or solution. Allow framework version selection from installed ones, convenient NuGet package search (case-insensitive, live results), version selection, view/remove installed packages, and export as project to specified directory/name."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Run/Debug Single C# File (Priority: P1)

As a user, I want to run or debug a single .cs file in VS Code without creating or configuring a csproj or solution, so I can quickly test or prototype C# code.

**Why this priority**: This is the core value proposition and enables rapid prototyping and learning.

**Independent Test**: Open a .cs file, run/debug command is available, and the file executes with output or breakpoints hit.

**Acceptance Scenarios**:

1. **Given** a .cs file is open, **When** I select "Run" or "Debug", **Then** the file executes or starts debugging without requiring a project file.
2. **Given** a .cs file with errors, **When** I run/debug, **Then** errors are reported clearly in the editor.

---

### User Story 2 - Select Framework Version (Priority: P2)

As a user, I want to choose which installed .NET framework version to use for running/debugging my .cs file.

**Why this priority**: Users may need to target different environments or dependencies.

**Independent Test**: User can select from a list of detected frameworks; the selected version is used for execution.

**Acceptance Scenarios**:

1. **Given** multiple frameworks are installed, **When** I open the selection UI, **Then** all available versions are listed.
2. **Given** a version is selected, **When** I run/debug, **Then** the correct framework is used.

---

### User Story 3 - NuGet Package Search & Management (Priority: P2)

As a user, I want to search for NuGet packages (case-insensitive, live results), select versions, install/remove packages, and see what is currently installed.

**Why this priority**: Enables use of external libraries and customizes the environment for each file/session.

**Independent Test**: User can search for packages, see results as they type, select a version, install/remove, and view installed packages.

**Acceptance Scenarios**:

1. **Given** I type in the package search, **When** I enter text, **Then** matching packages from nuget.org are shown live, case-insensitive.
2. **Given** a package is selected, **When** I choose a version, **Then** the version list is accurate and I can install it.
3. **Given** packages are installed, **When** I view the installed list, **Then** I can remove any package.

---

### User Story 4 - Export as Project (Priority: P3)

As a user, I want to export my current single-file setup (with packages and settings) as a project to a specified directory and name.

**Why this priority**: Allows users to transition from quick prototyping to a full project for sharing or further development.

**Independent Test**: User can export, and the resulting directory contains a valid project with all dependencies and code.

**Acceptance Scenarios**:

1. **Given** a configured single-file session, **When** I export, **Then** a new project is created in the chosen directory with the specified name and all settings/packages.

---

### Edge Cases

- What happens if no .NET frameworks are detected? Show message with guidance on installing .NET SDKs.
- How does the system handle network errors when searching NuGet? Show error message with retry option.
- What if a package install fails or is incompatible with the selected framework? Show error message with guidance on resolving the issue.
- How are conflicting package versions handled? Show error message with guidance on resolving the issue.
- What if the export directory is not writable? Show error message with guidance on changing permissions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow running and debugging a single .cs file without requiring a csproj or solution.
- **FR-002**: System MUST detect and list all installed .NET framework versions for user selection.
- **FR-003**: System MUST provide a case-insensitive, live NuGet package search UI with results from nuget.org.
- **FR-004**: System MUST allow users to select and install specific versions of NuGet packages.
- **FR-005**: System MUST display a list of installed packages and allow users to remove any package.
- **FR-006**: System MUST allow exporting the current session as a project to a specified directory and name.
- **FR-007**: System MUST handle errors gracefully, providing clear feedback for framework/package/network/export issues.

### Key Entities *(include if feature involves data)*

- **FrameworkVersion**: Represents an installed .NET framework version (name, version, path).
- **NuGetPackage**: Represents a NuGet package (id, name, available versions, installed version).
- **SessionConfig**: Represents the current session's settings (selected framework, installed packages, file path).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can run/debug a .cs file without creating a project, with >95% success rate.
- **SC-002**: Users can select from all installed frameworks, and the correct version is used.
- **SC-003**: NuGet package search returns relevant results within 2 seconds for typical queries.
- **SC-004**: Users can install/remove packages and see changes reflected immediately.
- **SC-005**: Exported projects are valid and build successfully.
