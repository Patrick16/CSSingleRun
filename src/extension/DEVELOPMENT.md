# Development Guide for CSSingleRun


## Project Structure

```
src/extension/
├── extension.ts               # Main extension entry point
├── commands/
│   ├── runDebugSingleFile.ts  # Run/Debug command implementation
│   └── exportProject.ts       # Export command implementation
├── services/
│   ├── dotnetService.ts       # .NET SDK detection and management
│   ├── projectService.ts      # Project/csproj generation
│   ├── nugetService.ts        # NuGet package search
│   └── errorHandling.ts       # Error handling utilities
├── ui/
│   ├── frameworkPicker.ts     # Framework selection UI
│   ├── packageManager.ts      # Package management UI
│   └── messages.ts            # User-facing messages
├── test/
│   ├── runTest.ts             # Test runner
│   ├── unit/
│   │   ├── dotnetService.test.ts
│   │   ├── projectService.test.ts
│   │   └── nugetService.test.ts
│   ├── contract/
│   └── integration/
├── util/                       # Utility helpers (if present)
├── package.json                # Extension metadata and dependencies
├── tsconfig.json               # TypeScript configuration
├── README.md                   # Main extension documentation
├── DEVELOPMENT.md              # This development guide
└── out/                        # Compiled JavaScript (generated)
```

## Setup

1. Install dependencies:
   ```bash
   cd src/extension
   npm install
   ```

2. Compile TypeScript:
   ```bash
   npm run compile
   ```

3. Watch for changes:
   ```bash
   npm run watch
   ```

## Running Tests

Run all tests:
```bash
npm test
```

Run specific test file:
```bash
npx mocha out/test/unit/dotnetService.test.js
```

## Building for Release

1. Compile and minify:
   ```bash
   npm run vscode:prepublish
   ```

2. Package extension:
   ```bash
   vsce package
   ```

## Code Style

- Use TypeScript strict mode
- Follow VS Code extension patterns
- Handle errors gracefully with user-friendly messages
- Add comments for complex logic

## Testing Requirements

- All new services must have unit tests
- UI components should be tested via integration tests
- Test error paths as well as happy paths
- Use descriptive test names

## Debugging

1. Open VS Code with the extension folder
2. Press F5 to launch debug session
3. Extension runs in new VS Code window
4. Set breakpoints and debug normally

## Git Workflow

1. Create branch from `001-run-cs-single-file`
2. Commit changes with clear messages
3. Don't push immediately - wait for review

## Key Files to Understand

- `extension.ts`: Command registration and activation
- `dotnetService.ts`: .NET framework detection
- `projectService.ts`: csproj generation logic
- `nugetService.ts`: NuGet API integration

## Common Tasks

### Adding a new command
1. Create file in `commands/`
2. Register in `extension.ts`
3. Add to `contributes.commands` in `package.json`
4. Write tests in `test/unit/`
5. Add user-facing messages to `ui/messages.ts`

### Adding a new service
1. Create file in `services/`
2. Export class with clear public methods
3. Add error handling
4. Write unit tests
5. Document interface/types

### Adding UI components
1. Create file in `ui/`
2. Use VS Code window API
3. Add user messages
4. Test error states

## Troubleshooting

### Compilation errors
- Ensure `tsconfig.json` settings match VS Code version
- Check Node.js version compatibility

### Test failures
- May require .NET SDK installed (for dotnetService tests)
- Network tests may timeout if offline
- Check test output for specific errors

### Extension not loading
- Check `out/extension.js` is compiled
- Verify `package.json` in extension folder
- Look at Extension Development Host console for errors
