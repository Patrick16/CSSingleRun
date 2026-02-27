# Contract: VS Code Extension API

## Exposed Commands
- `fastcodeext.runCSharpFile`: Run the selected .cs file
- `fastcodeext.debugCSharpFile`: Debug the selected .cs file
- `fastcodeext.addNuGetPackage`: Add a NuGet package to the current file/project
- `fastcodeext.exportProject`: Export the temporary project to a user-specified folder

## Command Schemas
- **runCSharpFile**: `{ filePath: string, compilerVersion?: string }`
- **debugCSharpFile**: `{ filePath: string, compilerVersion?: string }`
- **addNuGetPackage**: `{ filePath: string, packageName: string, version: string }`
- **exportProject**: `{ filePath: string, exportPath: string }`

## UI Contracts
- Context menu items for .cs files
- Package manager UI: search, select version, install/remove
- Export dialog: select destination folder

## Example Usage
- User right-clicks .cs file → selects "Run" → extension runs file using selected .NET SDK
- User opens package manager → searches/installs package → package added to .csproj
- User exports project → selects folder → project copied/exported
