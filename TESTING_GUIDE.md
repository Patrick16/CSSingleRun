# FastCode - Testing Guide (After Bug Fixes)

## What Was Fixed

1. **NETSDK1022 Error** - ✅ Fixed by properly handling .csproj compilation
2. **SDK Version Selection** - ✅ Now actually uses the selected SDK (via global.json)
3. **Package Manager Search** - ✅ Now searches NuGet with real API

---

## Step-by-Step Test

### Prerequisites
- Make sure FastCode extension is loaded in VS Code
- You should have .NET SDK installed (10.0.103 is shown in your error, so you have it)
- If you have multiple SDKs, they should all appear in the selector

### Test File
There's a test file in the project: `test-all-features.cs`  
Or create your own simple C# file.

---

## Test Scenario 1: Run with Different SDKs

### Step 1: Open test-all-features.cs
```bash
# Navigate to FastCodeExt folder
# Open it in VS Code
code .
```

### Step 2: Right-click the file
- File Explorer → find `test-all-features.cs`
- Right-click → You should see 3 options:
  - [ ] Run C# File
  - [ ] Debug C# File
  - [ ] Manage Packages

### Step 3: Click "Run C# File"
- A QuickPick should appear showing all your SDKs
- Example output:
  ```
  ❯ 10.0.103 (latest)
    8.0.101
    7.0.15
  ```

### Step 4: Select SDK 10.0.103 (latest)
- Check the Debug Console (Ctrl+Shift+Y)
- You should see logs with `[FastCode]` prefix:
  ```
  [FastCode] Requested SDK version: 10.0.103
  [FastCode] Creating global.json to use SDK version: 10.0.103
  [FastCode] Creating temporary project: TempFastCode_1234567890.csproj
  [FastCode] Executing: "dotnet run --project ..." in directory: ...
  ```

### Step 5: Verify Output
- FastCode Output panel should show:
  ```
  ═══════════════════════════════════════════
    FastCode Extension - Feature Test
  ═══════════════════════════════════════════
  
  ✓ Test 1: File Execution
    This file runs successfully without .csproj
  
  ✓ Test 2: SDK Information
    Framework: .NET 10.0.x
    Timestamp: 2026-02-27 01:45:00
  
  ... (rest of output)
  
  Exit code: 0 | Duration: XXXms
  ```

### Step 6: Run Again with Different SDK
- Right-click → "Run C# File"
- Select SDK 8.0.101 this time
- Verify in Debug Console:
  ```
  [FastCode] Requested SDK version: 8.0.101
  [FastCode] Creating global.json to use SDK version: 8.0.101
  ```
- Output should show different framework (Framework: .NET 8.0.x)

---

## Test Scenario 2: Search for NuGet Packages

### Step 1: Right-click test file
- Right-click → "Manage Packages"

### Step 2: Type package name
- Input box appears: "Enter package name (e.g., Newtonsoft.Json)"
- Type: `json`

### Step 3: Wait for search
- Watch the FastCode Output panel
- It should show: "Searching NuGet for package: json..."
- After 1-2 seconds, a QuickPick should appear with results:

Example results:
```
Newtonsoft.Json          Latest    Popular JSON framework
Newtonsoft.Json.Schema   Latest    JSON Schema validation
NewtonSoft.IBPP...       Latest    ...
```

### Step 4: Select a package
- Click on "Newtonsoft.Json"
- Output panel should show installation instructions:
  ```
  Selected: Newtonsoft.Json (Latest)
  
  To install this package:
  1. Create or update a .csproj file
  2. Add: <PackageReference Include="Newtonsoft.Json" Version="Latest" />
  3. Or use: dotnet add package Newtonsoft.Json
  ```

### Step 5: Try other searches
- Right-click → "Manage Packages"
- Search: `log`
- Should find: Serilog, NLog, log4net, etc.
- Search: `http`
- Should find: HttpClient, RestSharp, etc.

---

## Test Scenario 3: Verify No NETSDK1022 Error

### Step 1: Check Output
- When running files, you should NOT see:
  ```
  error NETSDK1022: были включены повторяющиеся элементы "Compile"
  ```

### Step 2: Check Cleanup
- After execution completes:
  - Temporary .csproj file is deleted ✓
  - global.json file is deleted ✓
  - obj/ directory is deleted ✓
  - bin/ directory is deleted ✓

---

## Troubleshooting

### Issue: QuickPick doesn't show up
**Solution**: 
- Check VS Code is focused
- Try clicking the file again
- Check Debug Console for errors (Ctrl+Shift+Y)

### Issue: "No packages found for X"
**Solution**:
- Try a simpler search term
- Check your internet connection
- Fallback message will appear if NuGet API is unavailable

### Issue: Still getting NETSDK1022 error
**Solution**:
- Run `npm run compile` to ensure latest code
- Reload VS Code extension (Ctrl+Shift+P → "Reload Window")
- Check that runner.ts has the EnableDefaultCompileItems fix

### Issue: SDK selection doesn't work
**Solution**:
- Check Debug Console for `[FastCode]` logs
- Verify global.json is created (you'll see it in logs)
- Try running `dotnet --list-sdks` in terminal to confirm SDKs are detected

---

## Expected Behavior Summary

| Feature | Before | After |
|---------|--------|-------|
| Run C# file | NETSDK1022 error ✗ | Works with any SDK ✓ |
| SDK selection | Shown but ignored ✗ | Selected version used ✓ |
| Package search | "Coming soon" message ✗ | Real search results ✓ |
| Cleanup | Might fail ✗ | Always cleans up ✓ |

---

## Files to Test With

### Option A: Use the provided test file
```bash
# Already in project:
test-all-features.cs
```

### Option B: Create your own
```csharp
using System;

class HelloWorld
{
    static void Main()
    {
        Console.WriteLine("Hello from FastCode!");
        Console.WriteLine($"Running on: {System.Runtime.InteropServices.RuntimeInformation.FrameworkDescription}");
    }
}
```

Place it on Desktop and test from there.

---

## Next Steps After Testing

1. **If it works**: Great! The MVP is ready. All three issues are fixed.
2. **If you find issues**: Check BUGFIXES_SUMMARY.md for detailed info about each fix
3. **Feature requests**: Open GitHub issues for keyboard shortcuts, full package install, etc.

---

## Commands Reference

```powershell
# Compile TypeScript
npm run compile

# Watch mode (auto-compile on save)
npm run watch

# Lint code
npm run lint

# Format code
npm run format
```

---

## Debug Tips

### Enable verbose logging
- Open Debug Console (Ctrl+Shift+Y)
- Look for lines starting with `[FastCode]`
- These show exactly what's happening during execution

### Example successful run log:
```
[FastCode] Running C# file: C:\Users\Admin\Desktop\test.cs
[FastCode] Executing: "dotnet run" in directory: C:\Users\Admin\Desktop
[FastCode] Command exit code: 1
[FastCode] Should fallback to temp project: true
[FastCode] Creating temporary project for execution
[FastCode] Creating temporary project: TempFastCode_1234567890.csproj
[FastCode] Creating global.json to use SDK version: 10.0.103
[FastCode] Executing: "dotnet run --project "TempFastCode_1234567890.csproj"" in directory: C:\Users\Admin\Desktop
[FastCode] Temp project execution exit code: 0
[FastCode] stdout: Hello World!
[FastCode] Cleaning up temporary files...
[FastCode] Deleted: TempFastCode_1234567890.csproj
[FastCode] Deleted: global.json
[FastCode] Deleted: obj directory
[FastCode] Deleted: bin directory
```

The entire flow should complete in less than 2-3 seconds, including cleanup.

---

**Ready to test?** Start with Test Scenario 1!
