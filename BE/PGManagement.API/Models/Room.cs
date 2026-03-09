namespace PGManagement.API.Models;

public class Room
{
    public int Id { get; set; }
    public string RoomNumber { get; set; } = string.Empty;
    public int Floor { get; set; }
    public int Capacity { get; set; }
    public int OccupiedBeds { get; set; }
    public decimal RentAmount { get; set; }
    public string RoomType { get; set; } = string.Empty; // Single, Double, Triple
    public string Status { get; set; } = "Available"; // Available, Occupied, Maintenance
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Foreign Keys
    public int PropertyId { get; set; }
    public int OrganizationId { get; set; }
    
    // Navigation
    public Property Property { get; set; } = null!;
    public Organization Organization { get; set; } = null!;
    public ICollection<Tenant> Tenants { get; set; } = new List<Tenant>();
}
