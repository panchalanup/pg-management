namespace PGManagement.API.DTOs;

public class DashboardStatsDTO
{
    public int TotalProperties { get; set; }
    public int TotalRooms { get; set; }
    public int OccupiedRooms { get; set; }
    public int VacantRooms { get; set; }
    public int TotalTenants { get; set; }
    public int ActiveTenants { get; set; }
}

public class SuperAdminDashboardDTO
{
    public int TotalOrganizations { get; set; }
    public int ActiveOrganizations { get; set; }
    public int TotalUsers { get; set; }
    public List<OrganizationDTO> RecentOrganizations { get; set; } = new();
}
