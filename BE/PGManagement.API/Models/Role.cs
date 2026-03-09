namespace PGManagement.API.Models;

public class Role
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    
    // Navigation
    public ICollection<User> Users { get; set; } = new List<User>();
}

public static class RoleNames
{
    public const string SuperAdmin = "SuperAdmin";
    public const string PGOwner = "PGOwner";
    public const string Staff = "Staff";
    public const string Tenant = "Tenant";
}
