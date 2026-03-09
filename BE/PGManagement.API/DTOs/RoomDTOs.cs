namespace PGManagement.API.DTOs;

public class CreateRoomRequest
{
    public string RoomNumber { get; set; } = string.Empty;
    public int Floor { get; set; }
    public int Capacity { get; set; }
    public decimal RentAmount { get; set; }
    public string RoomType { get; set; } = string.Empty;
    public int PropertyId { get; set; }
}

public class UpdateRoomRequest
{
    public string? RoomNumber { get; set; }
    public int? Floor { get; set; }
    public int? Capacity { get; set; }
    public decimal? RentAmount { get; set; }
    public string? RoomType { get; set; }
    public string? Status { get; set; }
}

public class RoomDTO
{
    public int Id { get; set; }
    public string RoomNumber { get; set; } = string.Empty;
    public int Floor { get; set; }
    public int Capacity { get; set; }
    public int OccupiedBeds { get; set; }
    public decimal RentAmount { get; set; }
    public string RoomType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int PropertyId { get; set; }
    public string PropertyName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
