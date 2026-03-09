namespace PGManagement.API.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Foreign Keys
    public int RoleId { get; set; }
    public int? OrganizationId { get; set; } // Null for SuperAdmin
    
    // Navigation
    public Role Role { get; set; } = null!;
    public Organization? Organization { get; set; }
}
