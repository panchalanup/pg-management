using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PGManagement.API.Data;
using PGManagement.API.DTOs;
using PGManagement.API.Models;

namespace PGManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public DashboardController(AppDbContext context)
    {
        _context = context;
    }
    
    private int? GetUserOrganizationId()
    {
        var orgIdClaim = User.FindFirst("OrganizationId")?.Value;
        return orgIdClaim != null ? int.Parse(orgIdClaim) : null;
    }
    
    [HttpGet("stats")]
    [Authorize(Roles = $"{RoleNames.PGOwner},{RoleNames.Staff}")]
    public async Task<ActionResult<DashboardStatsDTO>> GetStats()
    {
        var orgId = GetUserOrganizationId();
        
        if (!orgId.HasValue)
        {
            return BadRequest(new { message = "Organization ID is required" });
        }
        
        var totalProperties = await _context.Properties
            .CountAsync(p => p.OrganizationId == orgId.Value);
        
        var totalRooms = await _context.Rooms
            .CountAsync(r => r.OrganizationId == orgId.Value);
        
        var occupiedRooms = await _context.Rooms
            .CountAsync(r => r.OrganizationId == orgId.Value && r.Status == "Occupied");
        
        var vacantRooms = await _context.Rooms
            .CountAsync(r => r.OrganizationId == orgId.Value && r.Status == "Available");
        
        var totalTenants = await _context.Tenants
            .CountAsync(t => t.OrganizationId == orgId.Value);
        
        var activeTenants = await _context.Tenants
            .CountAsync(t => t.OrganizationId == orgId.Value && t.IsActive);
        
        return Ok(new DashboardStatsDTO
        {
            TotalProperties = totalProperties,
            TotalRooms = totalRooms,
            OccupiedRooms = occupiedRooms,
            VacantRooms = vacantRooms,
            TotalTenants = totalTenants,
            ActiveTenants = activeTenants
        });
    }
    
    [HttpGet("superadmin")]
    [Authorize(Roles = RoleNames.SuperAdmin)]
    public async Task<ActionResult<SuperAdminDashboardDTO>> GetSuperAdminDashboard()
    {
        var totalOrganizations = await _context.Organizations.CountAsync();
        var activeOrganizations = await _context.Organizations.CountAsync(o => o.IsActive);
        var totalUsers = await _context.Users.CountAsync();
        
        var recentOrgs = await _context.Organizations
            .OrderByDescending(o => o.CreatedAt)
            .Take(5)
            .Select(o => new OrganizationDTO
            {
                Id = o.Id,
                Name = o.Name,
                Address = o.Address,
                ContactEmail = o.ContactEmail,
                ContactPhone = o.ContactPhone,
                IsActive = o.IsActive,
                CreatedAt = o.CreatedAt
            })
            .ToListAsync();
        
        return Ok(new SuperAdminDashboardDTO
        {
            TotalOrganizations = totalOrganizations,
            ActiveOrganizations = activeOrganizations,
            TotalUsers = totalUsers,
            RecentOrganizations = recentOrgs
        });
    }
}
