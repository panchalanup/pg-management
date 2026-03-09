namespace PGManagement.API.DTOs;

public class CreatePropertyRequest
{
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public int TotalFloors { get; set; }
    public int TotalRooms { get; set; }
    public string Amenities { get; set; } = string.Empty;
}

public class UpdatePropertyRequest
{
    public string? Name { get; set; }
    public string? Address { get; set; }
    public int? TotalFloors { get; set; }
    public int? TotalRooms { get; set; }
    public string? Amenities { get; set; }
}

public class PropertyDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public int TotalFloors { get; set; }
    public int TotalRooms { get; set; }
    public string Amenities { get; set; } = string.Empty;
    public int OrganizationId { get; set; }
    public DateTime CreatedAt { get; set; }
}
