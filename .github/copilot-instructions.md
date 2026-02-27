# Copilot Instructions for FastCodeExt

## Project Overview
- **FastCodeExt** is organized around feature-driven, task-based workflows. All major work is tracked in markdown files (e.g., `specs/`, `plan.md`, `tasks.md`).
- The project uses a constitution file (`.specify/memory/constitution.md`) to define core principles, such as TDD, extension-first design, and minimal permissions. Review this file for non-negotiable rules.

## Key Workflows
- **Feature Implementation:**
  - Use `.specify/scripts/powershell/check-prerequisites.ps1` and `.specify/scripts/powershell/setup-plan.ps1` to initialize and verify project state. These scripts output JSON with key paths and context.
  - Implementation is always guided by `specs/[feature]/spec.md` (requirements), `plan.md` (architecture), and `tasks.md` (task list and dependencies). Never implement features without referencing these files.
  - If `data-model.md`, `contracts/`, or `research.md` exist, use them for entities, API specs, and technical decisions.
- **Checklists:**
  - If a `checklists/` directory exists for a feature, all checklists must be completed (no `- [ ]` items) before implementation unless the user explicitly overrides.
- **Ignore Files:**
  - Always verify or generate ignore files (`.gitignore`, `.dockerignore`, etc.) based on detected tech and project files. Append missing critical patterns, do not overwrite existing customizations.

## Patterns & Conventions
- **Absolute Paths:** All scripts and agent logic require absolute paths for file operations.
- **Task Phases:** Tasks are grouped by phase (Setup, Tests, Core, Integration, Polish). Complete each phase before moving to the next.
- **TDD Enforcement:** Tests must be written and fail before implementation (Red-Green-Refactor).
- **Sequential & Parallel Tasks:** Tasks marked `[P]` can run in parallel; others must be sequential, especially if they touch the same files.
- **Progress Tracking:** Mark completed tasks as `[X]` in `tasks.md`.
- **Error Handling:** Halt on non-parallel task failure; for parallel, continue successful ones and report failures.

## Example File References
- `.specify/memory/constitution.md`: Project principles and workflow rules
- `.github/agents/`: Agent-specific instructions for planning, implementation, and checklists
- `.specify/scripts/powershell/`: Project automation scripts
- `specs/[feature]/spec.md`, `plan.md`, `data-model.md`, `contracts/`, `research.md`: Core planning and implementation artifacts

## Commit Workflow
- Stage changes with `git add <file>` or `git add .`
- Commit with a clear, concise message: `git commit -m "<message>"`
- Do **not** push immediately after committing

---

**If any section is unclear or missing, please provide feedback for further refinement.**
