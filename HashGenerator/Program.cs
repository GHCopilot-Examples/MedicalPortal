using BCrypt.Net;

class Program
{
    static void Main(string[] args)
    {
        string password = "Password123!";
        string hash = BCrypt.Net.BCrypt.HashPassword(password);
        
        Console.WriteLine($"Password: {password}");
        Console.WriteLine($"Hash: {hash}");
        
        // Test verification
        bool isValid = BCrypt.Net.BCrypt.Verify(password, hash);
        Console.WriteLine($"Verification test: {isValid}");
    }
}
