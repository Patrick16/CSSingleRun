# Tasks: Run and Debug Single C# Files

**Feature**: 001-run-cs-single-file

## Phase 1: Setup
- [ ] T001 Create src/extension/commands/, services/, ui/, util/ directories
- [ ] T002 Initialize VS Code extension scaffolding in src/extension
- [ ] T003 Add .NET SDK and dotnet CLI detection logic in src/extension/services/dotnetService.ts

## Phase 2: Foundational
- [ ] T004 Implement temp folder and csproj generation logic in src/extension/services/projectService.ts
- [ ] T005 Implement logic to associate user .cs file with generated csproj in src/extension/services/projectService.ts
- [ ] T006 Implement framework version detection and selection UI in src/extension/ui/frameworkPicker.ts
- [ ] T007 Implement NuGet package search (case-insensitive, live results) in src/extension/services/nugetService.ts
- [ ] T008 Implement NuGet package version selection and install/remove logic in src/extension/services/nugetService.ts
- [ ] T009 Implement installed packages list and removal UI in src/extension/ui/packageManager.ts

## Phase 3: User Stories
- [ ] T010 [US1] Implement run/debug command for single .cs file using temp csproj in src/extension/commands/runDebugSingleFile.ts
- [ ] T011 [US2] Integrate framework selection into run/debug flow in src/extension/commands/runDebugSingleFile.ts
- [ ] T012 [US3] Integrate NuGet package management into project generation in src/extension/services/projectService.ts
- [ ] T013 [US4] Implement export as project logic in src/extension/commands/exportProject.ts

## Phase 4: Polish & Edge Cases
- [ ] T014 Handle edge cases: no frameworks, network/package errors, file locks, temp cleanup in src/extension/services/errorHandling.ts
- [ ] T015 Add user guidance and error messages for all major flows in src/extension/ui/messages.ts
- [ ] T016 Add tests for all major flows in src/test/

## Dependencies
- Setup and foundational tasks must be completed before user story tasks.
- User story tasks can be developed in parallel if they touch different files.
- Polish tasks depend on completion of user story tasks.

## Parallel Execution Examples
- T006, T007, T008, T009 can be developed in parallel.
- T010, T011, T012, T013 can be developed in parallel after foundational tasks.

## Implementation Strategy
- MVP: Complete User Story 1 (run/debug single .cs file) with temp csproj and basic framework selection.
- Incrementally add NuGet management, export, and polish features.
