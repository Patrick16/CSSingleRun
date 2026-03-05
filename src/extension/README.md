# CSSingleRun: Run & Debug Single C# Files

A Visual Studio Code extension for running, debugging, and exporting single C# files—no .csproj or solution required. Each open file gets its own isolated temp project with full .NET and NuGet support.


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
├── DEVELOPMENT.md              # Development guide
└── out/                        # Compiled JavaScript (generated)
```

## Features

- **Run & Debug Single C# Files**
	- Instantly run or debug any standalone `.cs` file with no project setup required
	- Each open C# file gets its own isolated temp project/session
	- Breakpoints work as expected in the active editor
	- Run mode uses the standard VS Code terminal for real-time output and interactive input
	- Stop a running program at any time with `Ctrl+C` directly in the terminal

- **.NET Framework Selection**
	- Choose from installed .NET SDKs/runtimes for each session

- **NuGet Package Management**
	- Search NuGet.org live, add/remove packages per file session
	- View installed packages for the current file

- **Export as Project**
	- Export the current session (code, csproj, packages) as a portable .NET project

- **Automatic Cleanup**
	- Temp projects are cleaned up when files/VS Code are closed
	- The run terminal for a file is closed automatically when that file closes, so temp project folders can be removed safely
	- On file close, you can choose: `Yes` (cleanup now) or `No` (export first, then cleanup)
	- "Show again before closing file" preference can be disabled and later re-enabled from the context menu option `Ask about exporting before closing file`

- **Multi-file Support**
	- Open and manage multiple C# files independently; all commands operate on the focused file

## Usage

- Right-click a `.cs` file or use the Command Palette to access all features under the `CSSingleRun` submenu
- When running a file, use the standard terminal to interact with your app (type input as prompted)
- To cancel a running process, focus the terminal and press `Ctrl+C`
- On close, default behavior is cleanup of the temp session folder for the current file
- If `Ask about exporting before closing file` is enabled, the extension prompts whether to cleanup immediately or export first
- Hotkeys (in C# files):
	- `Ctrl+Alt+R` — Run
	- `Ctrl+Alt+D` — Debug
	- `Ctrl+Alt+F` — Select Framework
	- `Ctrl+Alt+N` — Manage Packages
	- `Ctrl+Alt+Shift+N` — Remove Package
	- `Ctrl+Alt+I` — Show Session Info
	- `Ctrl+Alt+E` — Export as Project

## Requirements
- .NET SDK installed and available in PATH
- For debugging: C# Dev Kit or C# extension (for CoreCLR debug support)

---

For more details, see the in-extension help or open an issue for support.

The extension automatically detects installed .NET frameworks. No additional configuration needed.

## Error Handling

- **No .NET Found**: Install .NET SDK from https://dotnet.microsoft.com/download
- **Network Errors**: Check internet connection for NuGet package search
- **Package Errors**: Ensure package is compatible with selected framework

## Troubleshooting

### Extension not activating
- Ensure you have a .cs file open
- Check that VS Code version is 1.75.0 or later

### Cannot find .NET
- Verify .NET SDK is installed: `dotnet --version`
- Ensure dotnet CLI is in your PATH

### Package search not working
- Check internet connection
- Try a different package name
- NuGet service may be temporarily unavailable

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md) for contributor guidelines.

## License

MIT
