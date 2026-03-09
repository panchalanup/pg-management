namespace PGManagement.API.Models;

public class Tenant
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string EmergencyContact { get; set; } = string.Empty;
    public string IdProof { get; set; } = string.Empty;
    public DateTime JoiningDate { get; set; }
    public DateTime? CheckoutDate { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Foreign Keys
    public int? RoomId { get; set; }
    public int OrganizationId { get; set; }
    public int? UserId { get; set; } // Link to User if tenant has login
    
    // Navigation
    public Room? Room { get; set; }
    public Organization Organization { get; set; } = null!;
    public User? User { get; set; }
}
