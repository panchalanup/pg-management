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
public class RoomsController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public RoomsController(AppDbContext context)
    {
        _context = context;
    }
    
    private int? GetUserOrganizationId()
    {
        var orgIdClaim = User.FindFirst("OrganizationId")?.Value;
        return orgIdClaim != null ? int.Parse(orgIdClaim) : null;
    }
    
    [HttpGet]
    public async Task<ActionResult<List<RoomDTO>>> GetAll([FromQuery] int? propertyId)
    {
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        var query = _context.Rooms.Include(r => r.Property).AsQueryable();
        
        // Filter by organization unless SuperAdmin
        if (userRole != RoleNames.SuperAdmin && orgId.HasValue)
        {
            query = query.Where(r => r.OrganizationId == orgId.Value);
        }
        
        if (propertyId.HasValue)
        {
            query = query.Where(r => r.PropertyId == propertyId.Value);
        }
        
        var rooms = await query
            .Select(r => new RoomDTO
            {
                Id = r.Id,
                RoomNumber = r.RoomNumber,
                Floor = r.Floor,
                Capacity = r.Capacity,
                OccupiedBeds = r.OccupiedBeds,
                RentAmount = r.RentAmount,
                RoomType = r.RoomType,
                Status = r.Status,
                PropertyId = r.PropertyId,
                PropertyName = r.Property.Name,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();
        
        return Ok(rooms);
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<RoomDTO>> GetById(int id)
    {
        var room = await _context.Rooms
            .Include(r => r.Property)
            .FirstOrDefaultAsync(r => r.Id == id);
        
        if (room == null)
        {
            return NotFound();
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (userRole != RoleNames.SuperAdmin && room.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        return Ok(new RoomDTO
        {
            Id = room.Id,
            RoomNumber = room.RoomNumber,
            Floor = room.Floor,
            Capacity = room.Capacity,
            OccupiedBeds = room.OccupiedBeds,
            RentAmount = room.RentAmount,
            RoomType = room.RoomType,
            Status = room.Status,
            PropertyId = room.PropertyId,
            PropertyName = room.Property.Name,
            CreatedAt = room.CreatedAt
        });
    }
    
    [HttpPost]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<RoomDTO>> Create([FromBody] CreateRoomRequest request)
    {
        var orgId = GetUserOrganizationId();
        
        if (!orgId.HasValue)
        {
            return BadRequest(new { message = "Organization ID is required" });
        }
        
        var property = await _context.Properties.FindAsync(request.PropertyId);
        if (property == null || property.OrganizationId != orgId.Value)
        {
            return BadRequest(new { message = "Invalid property" });
        }
        
        var room = new Room
        {
            RoomNumber = request.RoomNumber,
            Floor = request.Floor,
            Capacity = request.Capacity,
            RentAmount = request.RentAmount,
            RoomType = request.RoomType,
            PropertyId = request.PropertyId,
            OrganizationId = orgId.Value
        };
        
        _context.Rooms.Add(room);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetById), new { id = room.Id }, new RoomDTO
        {
            Id = room.Id,
            RoomNumber = room.RoomNumber,
            Floor = room.Floor,
            Capacity = room.Capacity,
            OccupiedBeds = room.OccupiedBeds,
            RentAmount = room.RentAmount,
            RoomType = room.RoomType,
            Status = room.Status,
            PropertyId = room.PropertyId,
            PropertyName = property.Name,
            CreatedAt = room.CreatedAt
        });
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner},{RoleNames.Staff}")]
    public async Task<ActionResult<RoomDTO>> Update(int id, [FromBody] UpdateRoomRequest request)
    {
        var room = await _context.Rooms.Include(r => r.Property).FirstOrDefaultAsync(r => r.Id == id);
        
        if (room == null)
        {
            return NotFound();
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (userRole != RoleNames.SuperAdmin && room.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        if (request.RoomNumber != null) room.RoomNumber = request.RoomNumber;
        if (request.Floor.HasValue) room.Floor = request.Floor.Value;
        if (request.Capacity.HasValue) room.Capacity = request.Capacity.Value;
        if (request.RentAmount.HasValue) room.RentAmount = request.RentAmount.Value;
        if (request.RoomType != null) room.RoomType = request.RoomType;
        if (request.Status != null) room.Status = request.Status;
        
        await _context.SaveChangesAsync();
        
        return Ok(new RoomDTO
        {
            Id = room.Id,
            RoomNumber = room.RoomNumber,
            Floor = room.Floor,
            Capacity = room.Capacity,
            OccupiedBeds = room.OccupiedBeds,
            RentAmount = room.RentAmount,
            RoomType = room.RoomType,
            Status = room.Status,
            PropertyId = room.PropertyId,
            PropertyName = room.Property.Name,
            CreatedAt = room.CreatedAt
        });
    }
}
