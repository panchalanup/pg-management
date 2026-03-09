using System.Text;
using System.Text.RegularExpressions;

namespace PGManagement.API.Utils;

public static class PasswordHelper
{
    private static readonly Random _random = new Random();
    
    /// <summary>
    /// Validates password meets requirements:
    /// - Minimum 8 characters
    /// - At least 1 uppercase letter
    /// - At least 1 number
    /// - At least 1 special character
    /// </summary>
    public static (bool isValid, string errorMessage) ValidatePassword(string password)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            return (false, "Password is required");
        }
        
        if (password.Length < 8)
        {
            return (false, "Password must be at least 8 characters long");
        }
        
        if (!Regex.IsMatch(password, @"[A-Z]"))
        {
            return (false, "Password must contain at least one uppercase letter");
        }
        
        if (!Regex.IsMatch(password, @"[0-9]"))
        {
            return (false, "Password must contain at least one number");
        }
        
        if (!Regex.IsMatch(password, @"[!@#$%^&*(),.?""':{}|<>]"))
        {
            return (false, "Password must contain at least one special character");
        }
        
        return (true, string.Empty);
    }
    
    /// <summary>
    /// Generates a random secure password meeting all requirements
    /// Format: Uppercase + lowercase + numbers + special char (10-12 chars)
    /// Example: "Admin@2024xY"
    /// </summary>
    public static string GeneratePassword()
    {
        const string uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const string lowercase = "abcdefghijklmnopqrstuvwxyz";
        const string numbers = "0123456789";
        const string special = "!@#$%^&*";
        
        var password = new StringBuilder();
        
        // Ensure at least one of each required type
        password.Append(uppercase[_random.Next(uppercase.Length)]);
        password.Append(lowercase[_random.Next(lowercase.Length)]);
        password.Append(numbers[_random.Next(numbers.Length)]);
        password.Append(special[_random.Next(special.Length)]);
        
        // Fill remaining characters (total 10-12 chars)
        string allChars = uppercase + lowercase + numbers + special;
        int remainingLength = _random.Next(6, 9); // 6-8 more chars to make total 10-12
        
        for (int i = 0; i < remainingLength; i++)
        {
            password.Append(allChars[_random.Next(allChars.Length)]);
        }
        
        // Shuffle the password characters
        return ShuffleString(password.ToString());
    }
    
    private static string ShuffleString(string input)
    {
        char[] array = input.ToCharArray();
        int n = array.Length;
        while (n > 1)
        {
            n--;
            int k = _random.Next(n + 1);
            var temp = array[k];
            array[k] = array[n];
            array[n] = temp;
        }
        return new string(array);
    }
}
