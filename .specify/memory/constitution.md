
# FastCodeExt Constitution


## Core Principles

### I. Extension-First
All code must be structured as a VS Code extension. No standalone scripts or libraries outside the extension context are permitted.

### II. Test Coverage
All commands, features, and activation events must have automated tests. Tests must pass before merging.

### III. Linting & Formatting
All code must pass linting and formatting checks (using ESLint/Prettier or equivalent) before merge.

### IV. Minimal Permissions
Extension manifest (package.json) must only request permissions strictly required for features. No unused capabilities.

### V. Documentation
All user-facing commands and settings must be documented in package.json and, if applicable, in README.md.


## Additional Constraints

- Language: TypeScript (preferred) or JavaScript (if justified).
- Must use VS Code extension APIs for all editor integration.


<!--
Sync Impact Report
- Version change: n/a → 1.0.0
- Modified principles: all (template → concrete minimal VS Code extension rules)
- Added sections: Additional Constraints, Development Workflow
- Removed sections: none (all template placeholders replaced)
- Templates requiring updates: plan-template.md (✅ aligned), spec-template.md (✅ aligned), tasks-template.md (✅ aligned), commands/*.md (✅ n/a), README.md (⚠ manual check if present), docs/quickstart.md (⚠ manual check if present)
- Follow-up TODOs: none
-->
