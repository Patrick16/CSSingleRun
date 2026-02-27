using System;

class FastCodeTest
{
    static void Main()
    {
        Console.WriteLine("═══════════════════════════════════════════");
        Console.WriteLine("  FastCode Extension - Feature Test");
        Console.WriteLine("═══════════════════════════════════════════");
        Console.WriteLine();
        
        // Test 1: Basic execution
        Console.WriteLine("✓ Test 1: File Execution");
        Console.WriteLine("  This file runs successfully without .csproj");
        Console.WriteLine();
        
        // Test 2: SDK Information
        Console.WriteLine("✓ Test 2: SDK Information");
        Console.WriteLine($"  Framework: {System.Runtime.InteropServices.RuntimeInformation.FrameworkDescription}");
        Console.WriteLine($"  Timestamp: {DateTime.Now:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine();
        
        // Test 3: Simple loop
        Console.WriteLine("✓ Test 3: Loop Test");
        for (int i = 1; i <= 3; i++)
        {
            Console.WriteLine($"  Line {i} - Execution works!");
        }
        Console.WriteLine();
        
        // Test 4: String operations
        Console.WriteLine("✓ Test 4: String Operations");
        string[] packages = { "Newtonsoft.Json", "Serilog", "AutoMapper" };
        Console.WriteLine("  Popular NuGet packages:");
        foreach (var pkg in packages)
        {
            Console.WriteLine($"    - {pkg}");
        }
        Console.WriteLine();
        
        Console.WriteLine("═══════════════════════════════════════════");
        Console.WriteLine("  All tests passed! ✓");
        Console.WriteLine("═══════════════════════════════════════════");
    }
}
