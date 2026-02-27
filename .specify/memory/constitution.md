
# FastCodeExt Constitution


## Core Principles

### I. Extension-First
All code must be structured as a VS Code extension, using the official API and packaging standards. Features are delivered as extension commands or contributions.

### II. Test-Driven Development
Tests must be written before implementation (Red-Green-Refactor). All features require automated tests using the VS Code Extension Test Runner or equivalent.

### III. Minimal Permissions
Request only the minimum VS Code permissions (contributions, activation events, workspace access) needed for each feature. No unnecessary workspace or network access.

### IV. User-Centric UX
All commands, settings, and UI must be discoverable, documented, and follow VS Code UX guidelines. Provide clear error messages and actionable feedback.


## Additional Constraints

- Use TypeScript for all extension code.
- All scripts and file operations must use absolute paths.
- Only publish to the VS Code Marketplace after passing all tests and checklist reviews.


## Development Workflow

- Plan features in `plan.md` and break down tasks in `tasks.md`.
- Complete all checklist items before implementation unless explicitly overridden.
- Mark completed tasks as `[X]` in `tasks.md`.
- Stage and commit changes with clear messages; do not push immediately after commit.


## Governance

- This constitution supersedes all other workflow documents.
- Amendments require documentation, version bump, and explicit review.
- All PRs and reviews must verify compliance with these principles.

**Version**: 1.0.0 | **Ratified**: 2026-02-27 | **Last Amended**: 2026-02-27
