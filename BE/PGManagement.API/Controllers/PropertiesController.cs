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
public class PropertiesController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public PropertiesController(AppDbContext context)
    {
        _context = context;
    }
    
    private int? GetUserOrganizationId()
    {
        var orgIdClaim = User.FindFirst("OrganizationId")?.Value;
        return orgIdClaim != null ? int.Parse(orgIdClaim) : null;
    }
    
    [HttpGet]
    public async Task<ActionResult<List<PropertyDTO>>> GetAll()
    {
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        var query = _context.Properties.AsQueryable();
        
        // Filter by organization unless SuperAdmin
        if (userRole != RoleNames.SuperAdmin && orgId.HasValue)
        {
            query = query.Where(p => p.OrganizationId == orgId.Value);
        }
        
        var properties = await query
            .Select(p => new PropertyDTO
            {
                Id = p.Id,
                Name = p.Name,
                Address = p.Address,
                TotalFloors = p.TotalFloors,
                TotalRooms = p.TotalRooms,
                Amenities = p.Amenities,
                OrganizationId = p.OrganizationId,
                CreatedAt = p.CreatedAt
            })
            .ToListAsync();
        
        return Ok(properties);
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<PropertyDTO>> GetById(int id)
    {
        var property = await _context.Properties.FindAsync(id);
        
        if (property == null)
        {
            return NotFound();
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (userRole != RoleNames.SuperAdmin && property.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        return Ok(new PropertyDTO
        {
            Id = property.Id,
            Name = property.Name,
            Address = property.Address,
            TotalFloors = property.TotalFloors,
            TotalRooms = property.TotalRooms,
            Amenities = property.Amenities,
            OrganizationId = property.OrganizationId,
            CreatedAt = property.CreatedAt
        });
    }
    
    [HttpPost]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<PropertyDTO>> Create([FromBody] CreatePropertyRequest request)
    {
        var orgId = GetUserOrganizationId();
        
        if (!orgId.HasValue)
        {
            return BadRequest(new { message = "Organization ID is required" });
        }
        
        var property = new Property
        {
            Name = request.Name,
            Address = request.Address,
            TotalFloors = request.TotalFloors,
            TotalRooms = request.TotalRooms,
            Amenities = request.Amenities,
            OrganizationId = orgId.Value
        };
        
        _context.Properties.Add(property);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetById), new { id = property.Id }, new PropertyDTO
        {
            Id = property.Id,
            Name = property.Name,
            Address = property.Address,
            TotalFloors = property.TotalFloors,
            TotalRooms = property.TotalRooms,
            Amenities = property.Amenities,
            OrganizationId = property.OrganizationId,
            CreatedAt = property.CreatedAt
        });
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<PropertyDTO>> Update(int id, [FromBody] UpdatePropertyRequest request)
    {
        var property = await _context.Properties.FindAsync(id);
        
        if (property == null)
        {
            return NotFound(new { message = "Property not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (userRole != RoleNames.SuperAdmin && property.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        // Update fields if provided
        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            property.Name = request.Name;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Address))
        {
            property.Address = request.Address;
        }
        
        if (request.TotalFloors.HasValue)
        {
            property.TotalFloors = request.TotalFloors.Value;
        }
        
        if (request.TotalRooms.HasValue)
        {
            property.TotalRooms = request.TotalRooms.Value;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Amenities))
        {
            property.Amenities = request.Amenities;
        }
        
        await _context.SaveChangesAsync();
        
        return Ok(new PropertyDTO
        {
            Id = property.Id,
            Name = property.Name,
            Address = property.Address,
            TotalFloors = property.TotalFloors,
            TotalRooms = property.TotalRooms,
            Amenities = property.Amenities,
            OrganizationId = property.OrganizationId,
            CreatedAt = property.CreatedAt
        });
    }
}
