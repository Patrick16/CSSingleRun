# FastCode - C# Quick Runner

Run and debug C# files instantly from VS Code — no project or solution needed. Execute standalone `.cs` files, select from installed .NET SDKs, search and install NuGet packages directly for your files.

## Features

- **Context Menu Execution**: Right-click any `.cs` file and select "Run C# File" or "Debug C# File" to execute instantly.
- **Compiler/Runtime Selection**: Automatically detects all installed .NET SDKs and lets you choose which one to use for each file.
- **Direct Execution**: No project or solution file required — runs standalone `.cs` files by creating a temporary project and using `dotnet run`.
- **NuGet Package Manager**: Search NuGet packages by name (coming soon - full integration).
- **Debugging**: Run and debug C# code directly from VS Code without needing a project file.

## Supported Languages

| Language      | Runtime Required            | File Extension | Detection        |
|---------------|-----------------------------|--------------  |------------------|
| C# (.NET)     | .NET SDK 6.0+               | `.cs`          | `dotnet --list-sdks` |

## Getting Started

### Prerequisites

- [.NET SDK 6.0 or later](https://dotnet.microsoft.com/download)
- VS Code 1.75 or later

### Usage

#### Run a C# File

1. Create or open a `.cs` file in VS Code.
2. Right-click the file in the Explorer panel.
3. Select **"Run C# File"** from the context menu.
4. Select the .NET SDK version to use (auto-detected from your system).
5. Output appears in the FastCode Output panel.

#### Debug a C# File

1. Create or open a `.cs` file in VS Code.
2. Right-click the file in the Explorer panel.
3. Select **"Debug C# File"** from the context menu.
4. Select the .NET SDK version to use.
5. The .NET debugger launches with breakpoint support.

#### Install NuGet Packages

1. Right-click a `.cs` file and select **"Manage NuGet Packages"** (context menu).
2. Enter a package name to search (e.g., "json", "log", "http").
3. NuGet search results appear in a quick picker.
4. Select a package to see installation instructions.
5. Copy the installation command or XML and add to your project.

## Commands

| Command                   | Trigger      | Description                          |
|---------------------------|--------------|--------------------------------------|
| `Run C# File`             | Context menu | Execute the C# file with selected SDK |
| `Debug C# File`           | Context menu | Debug the C# file with breakpoints   |
| `Manage NuGet Packages`   | Context menu | Search and install NuGet packages    |

## Settings

| Setting                 | Default   | Description                                |
|-------------------------|-----------|---------------------------------------------|
| `fastcode.dotnetPath`   | `dotnet`  | Path to the dotnet CLI executable          |
| `fastcode.debuggerTimeout` | `30000` | Timeout in milliseconds for debugger ops   |

## Development

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode for development
npm run watch

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## How It Works

When you run a C# file without an existing project:

1. **Initial Attempt**: FastCode tries to execute the file with `dotnet run` in its current directory.
2. **Fallback to Temporary Project**: If no `.csproj` exists, FastCode automatically creates a temporary `.csproj` file with the structure needed to compile and run your `.cs` file.
3. **Execution**: The code is compiled and executed using the selected .NET SDK.
4. **Cleanup**: After execution completes, temporary project files (`obj/`, `bin/`, `.csproj`) are automatically cleaned up.
5. **Output**: All output (stdout/stderr) is captured and displayed in the FastCode Output panel.

## Troubleshooting

### "Project not found" Error
- Ensure you have a compatible `.csproj` file in your directory, or use a standalone `.cs` file (let FastCode create a temporary project).
- Verify the .NET SDK version is installed: `dotnet --list-sdks`

### SDK Not Detected
- Run `dotnet --list-sdks` in your terminal to confirm SDKs are installed.
- Restart VS Code if SDKs were recently installed.

### Execution Fails with Runtime Error
- Check the error message in the FastCode Output panel for details.
- Ensure the file contains valid C# code with a valid `Main` method or runs successfully with `dotnet run`.

## Status & Roadmap

- [x] Run C# files from context menu
- [x] Select from installed .NET SDKs
- [x] Debug C# files
- [x] Error detection and temporary project fallback
- [ ] Full NuGet package manager integration
- [ ] Advanced debugging with breakpoints
- [ ] Multi-file project support
- [ ] Custom .NET configuration (targeting, runtime platform selection)
