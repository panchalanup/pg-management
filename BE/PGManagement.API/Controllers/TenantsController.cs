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
public class TenantsController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public TenantsController(AppDbContext context)
    {
        _context = context;
    }
    
    private int? GetUserOrganizationId()
    {
        var orgIdClaim = User.FindFirst("OrganizationId")?.Value;
        return orgIdClaim != null ? int.Parse(orgIdClaim) : null;
    }
    
    [HttpGet]
    public async Task<ActionResult<List<TenantDTO>>> GetAll()
    {
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        var query = _context.Tenants.Include(t => t.Room).AsQueryable();
        
        // Filter by organization unless SuperAdmin
        if (userRole != RoleNames.SuperAdmin && orgId.HasValue)
        {
            query = query.Where(t => t.OrganizationId == orgId.Value);
        }
        
        var tenants = await query
            .Select(t => new TenantDTO
            {
                Id = t.Id,
                Name = t.Name,
                Phone = t.Phone,
                Email = t.Email,
                EmergencyContact = t.EmergencyContact,
                IdProof = t.IdProof,
                JoiningDate = t.JoiningDate,
                CheckoutDate = t.CheckoutDate,
                IsActive = t.IsActive,
                RoomId = t.RoomId,
                RoomNumber = t.Room != null ? t.Room.RoomNumber : null,
                CreatedAt = t.CreatedAt
            })
            .ToListAsync();
        
        return Ok(tenants);
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<TenantDTO>> GetById(int id)
    {
        var tenant = await _context.Tenants
            .Include(t => t.Room)
            .FirstOrDefaultAsync(t => t.Id == id);
        
        if (tenant == null)
        {
            return NotFound();
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (userRole != RoleNames.SuperAdmin && tenant.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        return Ok(new TenantDTO
        {
            Id = tenant.Id,
            Name = tenant.Name,
            Phone = tenant.Phone,
            Email = tenant.Email,
            EmergencyContact = tenant.EmergencyContact,
            IdProof = tenant.IdProof,
            JoiningDate = tenant.JoiningDate,
            CheckoutDate = tenant.CheckoutDate,
            IsActive = tenant.IsActive,
            RoomId = tenant.RoomId,
            RoomNumber = tenant.Room?.RoomNumber,
            CreatedAt = tenant.CreatedAt
        });
    }
    
    [HttpPost]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner},{RoleNames.Staff}")]
    public async Task<ActionResult<TenantDTO>> Create([FromBody] CreateTenantRequest request)
    {
        var orgId = GetUserOrganizationId();
        
        if (!orgId.HasValue)
        {
            return BadRequest(new { message = "Organization ID is required" });
        }
        
        // Validate room if provided
        if (request.RoomId.HasValue)
        {
            var room = await _context.Rooms.FindAsync(request.RoomId.Value);
            if (room == null || room.OrganizationId != orgId.Value)
            {
                return BadRequest(new { message = "Invalid room" });
            }
            
            // Update room occupancy
            room.OccupiedBeds++;
            if (room.OccupiedBeds >= room.Capacity)
            {
                room.Status = "Occupied";
            }
        }
        
        var tenant = new Tenant
        {
            Name = request.Name,
            Phone = request.Phone,
            Email = request.Email,
            EmergencyContact = request.EmergencyContact,
            IdProof = request.IdProof,
            JoiningDate = request.JoiningDate,
            RoomId = request.RoomId,
            OrganizationId = orgId.Value
        };
        
        _context.Tenants.Add(tenant);
        await _context.SaveChangesAsync();
        
        var assignedRoom = request.RoomId.HasValue ? await _context.Rooms.FindAsync(request.RoomId.Value) : null;
        
        return CreatedAtAction(nameof(GetById), new { id = tenant.Id }, new TenantDTO
        {
            Id = tenant.Id,
            Name = tenant.Name,
            Phone = tenant.Phone,
            Email = tenant.Email,
            EmergencyContact = tenant.EmergencyContact,
            IdProof = tenant.IdProof,
            JoiningDate = tenant.JoiningDate,
            CheckoutDate = tenant.CheckoutDate,
            IsActive = tenant.IsActive,
            RoomId = tenant.RoomId,
            RoomNumber = assignedRoom?.RoomNumber,
            CreatedAt = tenant.CreatedAt
        });
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner},{RoleNames.Staff}")]
    public async Task<ActionResult<TenantDTO>> Update(int id, [FromBody] UpdateTenantRequest request)
    {
        var tenant = await _context.Tenants.Include(t => t.Room).FirstOrDefaultAsync(t => t.Id == id);
        
        if (tenant == null)
        {
            return NotFound(new { message = "Tenant not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (userRole != RoleNames.SuperAdmin && tenant.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        // Handle room assignment change
        if (request.RoomId != tenant.RoomId)
        {
            // Remove tenant from old room
            if (tenant.RoomId.HasValue)
            {
                var oldRoom = await _context.Rooms.FindAsync(tenant.RoomId.Value);
                if (oldRoom != null)
                {
                    oldRoom.OccupiedBeds--;
                    if (oldRoom.OccupiedBeds < oldRoom.Capacity)
                    {
                        oldRoom.Status = "Available";
                    }
                }
            }
            
            // Assign tenant to new room
            if (request.RoomId.HasValue)
            {
                var newRoom = await _context.Rooms.FindAsync(request.RoomId.Value);
                if (newRoom == null || newRoom.OrganizationId != orgId)
                {
                    return BadRequest(new { message = "Invalid room" });
                }
                
                newRoom.OccupiedBeds++;
                if (newRoom.OccupiedBeds >= newRoom.Capacity)
                {
                    newRoom.Status = "Occupied";
                }
            }
            
            tenant.RoomId = request.RoomId;
        }
        
        // Update other fields if provided
        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            tenant.Name = request.Name;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Phone))
        {
            tenant.Phone = request.Phone;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            tenant.Email = request.Email;
        }
        
        if (!string.IsNullOrWhiteSpace(request.EmergencyContact))
        {
            tenant.EmergencyContact = request.EmergencyContact;
        }
        
        if (!string.IsNullOrWhiteSpace(request.IdProof))
        {
            tenant.IdProof = request.IdProof;
        }
        
        await _context.SaveChangesAsync();
        
        var updatedRoom = tenant.RoomId.HasValue ? await _context.Rooms.FindAsync(tenant.RoomId.Value) : null;
        
        return Ok(new TenantDTO
        {
            Id = tenant.Id,
            Name = tenant.Name,
            Phone = tenant.Phone,
            Email = tenant.Email,
            EmergencyContact = tenant.EmergencyContact,
            IdProof = tenant.IdProof,
            JoiningDate = tenant.JoiningDate,
            CheckoutDate = tenant.CheckoutDate,
            IsActive = tenant.IsActive,
            RoomId = tenant.RoomId,
            RoomNumber = updatedRoom?.RoomNumber,
            CreatedAt = tenant.CreatedAt
        });
    }
}
