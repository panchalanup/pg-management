namespace PGManagement.API.DTOs;

public class CreateTenantRequest
{
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string EmergencyContact { get; set; } = string.Empty;
    public string IdProof { get; set; } = string.Empty;
    public DateTime JoiningDate { get; set; }
    public int? RoomId { get; set; }
}

public class UpdateTenantRequest
{
    public string? Name { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? EmergencyContact { get; set; }
    public string? IdProof { get; set; }
    public int? RoomId { get; set; }
}

public class TenantDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string EmergencyContact { get; set; } = string.Empty;
    public string IdProof { get; set; } = string.Empty;
    public DateTime JoiningDate { get; set; }
    public DateTime? CheckoutDate { get; set; }
    public bool IsActive { get; set; }
    public int? RoomId { get; set; }
    public string? RoomNumber { get; set; }
    public DateTime CreatedAt { get; set; }
}
