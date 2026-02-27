using System;

class HelloWorld
{
    static void Main()
    {
        Console.WriteLine("Hello from FastCode!");
        Console.WriteLine("This is a C# test file.");
        Console.WriteLine("Current time: " + DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"));
        
        for (int i = 1; i <= 3; i++)
        {
            Console.WriteLine($"Line {i}");
        }
        
        Console.WriteLine("Execution completed successfully!");
    }
}
