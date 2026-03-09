namespace PGManagement.API.Models;

public class Property
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public int TotalFloors { get; set; }
    public int TotalRooms { get; set; }
    public string Amenities { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Foreign Key
    public int OrganizationId { get; set; }
    
    // Navigation
    public Organization Organization { get; set; } = null!;
    public ICollection<Room> Rooms { get; set; } = new List<Room>();
}
