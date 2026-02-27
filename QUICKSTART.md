# FastCode Extension - Quick Start Guide

## Prerequisites

Install the required runtimes for the languages you want to use:

### For C# Support
```powershell
# Install .NET SDK
# Then install dotnet-script globally:
dotnet tool install -g dotnet-script
```

### For Python Support
```powershell
# Ensure Python 3.x is installed and on PATH
python --version
```

### For JavaScript Support
```powershell
# Ensure Node.js is installed and on PATH
node --version
```

## Running the Extension in VS Code

### Option 1: F5 Keyboard Shortcut (Easiest)
1. Open the FastCodeExt folder in VS Code
2. Press **F5**
3. A new "Extension Development Host" window opens with FastCode loaded
4. Use the commands below

### Option 2: npm command
```bash
npm run compile   # Compile TypeScript
npm test          # Run tests in VS Code test environment
```

## Using the Extension

### Open a Scratchpad
Press **Ctrl+Alt+N** (Cmd+Alt+N on Mac)

A QuickPick menu will appear:
1. Select a language (C#, Python, or JavaScript)
2. Select a version
3. A scratch file opens with a starter template

### Run Code
Press **Ctrl+Alt+R** (Cmd+Alt+R on Mac)

Output appears in the "FastCode Output" panel with:
- stdout (code output)
- stderr (errors, if any)
- Exit code
- Execution time

### Important Files
- **Scratch directory**: `%TEMP%\fastcode-scratchpad\` (Windows) or `/tmp/fastcode-scratchpad/` (Mac/Linux)
- **Change location**: Configure via `fastcode.scratchpadDir` in VS Code settings

## Example: Hello World

### C#
```csharp
using System;
Console.WriteLine("Hello from C#!");
```

### Python
```python
print("Hello from Python!")
```

### JavaScript
```javascript
console.log("Hello from JavaScript!");
```

## Troubleshooting

### "Runtime not found"
Make sure the runtime (dotnet, python, node) is installed and on your PATH.

Test:
```bash
dotnet script --version    # For C#
python --version            # For Python
node --version              # For JavaScript
```

### Syntax Highlighting Not Working
- Ensure file is in the correct language format
- Reload the window (Ctrl+Shift+P → "Reload Window")

### Scratch Files Missing
- Check Settings → fastcode.scratchpadDir
- Default is system temp directory

## Commands

| Command | Shortcut | Action |
|---------|----------|--------|
| FastCode: Open Scratchpad | Ctrl+Alt+N | Create/open new scratchpad |
| FastCode: Run Code | Ctrl+Alt+R | Execute current file |
| FastCode: Select Language & Version | — | Change language for new scratchpad |

## Settings

Open VS Code Settings (Ctrl+,) and search for "fastcode":

- **fastcode.defaultLanguage**: Default language for new scratchpads (javascript, python, csharp)
- **fastcode.scratchpadDir**: Custom directory for scratch files (leave empty for system temp)

## Development

```bash
# Clone/open the folder
cd FastCodeExt

# Install dependencies
npm install

# Watch mode (auto-recompile on file changes)
npm run watch

# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm test
```

## Next Steps

1. **Try it out**: Press F5 and test with a simple script
2. **Explore languages**: Create scratchpads in C#, Python, and JavaScript
3. **Install packages**: Some languages support package installation in the scratch context
4. **Configure settings**: Customize default language and scratch directory

Enjoy instant code writing with FastCode! 🚀
