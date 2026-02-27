# FastCodeExt - Run & Debug Single C# Files

A VS Code extension to run and debug single .cs files without configuring csproj or solution files.

## Features

- **Run Single Files**: Execute C# files directly without project setup
- **Debug Support**: Debug with breakpoints and step-through execution
- **Framework Selection**: Choose from installed .NET frameworks
- **NuGet Package Management**: Search and manage NuGet packages with a convenient UI
- **Live Package Search**: Case-insensitive, real-time package search from nuget.org
- **Export as Project**: Convert your file to a full .NET project for further development

## Requirements

- VS Code 1.75.0 or later
- .NET SDK installed and in PATH
- C# language support (VS Code C# extension recommended)

## Installation

1. Install from VS Code Marketplace
2. Ensure .NET SDK is installed (`dotnet --version` in terminal)
3. Open a .cs file and start using the commands

## Commands

### Select .NET Framework
Command: `Select .NET Framework`
- Choose which installed .NET framework version to use for your files

### Run Single C# File
Command: `Run Single C# File`
- Compile and run the currently open .cs file
- Creates a temporary project automatically

### Debug Single C# File
Command: `Debug Single C# File`
- Start debugging the open .cs file with breakpoint support

### Manage NuGet Packages
Command: `Manage NuGet Packages`
- Search for NuGet packages (type to search)
- View installed packages
- Add/remove packages from your project session

### Export as Project
Command: `Export as Project`
- Save your current file and packages as a standalone .NET project
- Choose destination directory and project name

## Usage Workflow

1. Create a .cs file or open an existing one
2. (Optional) Run "Select .NET Framework" to choose a specific framework version
3. (Optional) Run "Manage NuGet Packages" to add dependencies
4. Use "Run Single C# File" or "Debug Single C# File" to execute
5. (Optional) Run "Export as Project" to save as a full Visual Studio project

## Configuration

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
