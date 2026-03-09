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
public class OrganizationsController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public OrganizationsController(AppDbContext context)
    {
        _context = context;
    }
    
    [HttpGet]
    [Authorize(Roles = RoleNames.SuperAdmin)]
    public async Task<ActionResult<List<OrganizationDTO>>> GetAll()
    {
        var orgs = await _context.Organizations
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
        
        return Ok(orgs);
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<OrganizationDTO>> GetById(int id)
    {
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var userOrgId = User.FindFirst("OrganizationId")?.Value;
        
        // SuperAdmin can access any org, others only their own
        if (userRole != RoleNames.SuperAdmin && userOrgId != id.ToString())
        {
            return Forbid();
        }
        
        var org = await _context.Organizations.FindAsync(id);
        
        if (org == null)
        {
            return NotFound();
        }
        
        return Ok(new OrganizationDTO
        {
            Id = org.Id,
            Name = org.Name,
            Address = org.Address,
            ContactEmail = org.ContactEmail,
            ContactPhone = org.ContactPhone,
            IsActive = org.IsActive,
            CreatedAt = org.CreatedAt
        });
    }
    
    [HttpPost]
    [Authorize(Roles = RoleNames.SuperAdmin)]
    public async Task<ActionResult<OrganizationDTO>> Create([FromBody] CreateOrganizationRequest request)
    {
        var org = new Organization
        {
            Name = request.Name,
            Address = request.Address,
            ContactEmail = request.ContactEmail,
            ContactPhone = request.ContactPhone
        };
        
        _context.Organizations.Add(org);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetById), new { id = org.Id }, new OrganizationDTO
        {
            Id = org.Id,
            Name = org.Name,
            Address = org.Address,
            ContactEmail = org.ContactEmail,
            ContactPhone = org.ContactPhone,
            IsActive = org.IsActive,
            CreatedAt = org.CreatedAt
        });
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<OrganizationDTO>> Update(int id, [FromBody] UpdateOrganizationRequest request)
    {
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        var userOrgId = User.FindFirst("OrganizationId")?.Value;
        
        // SuperAdmin can update any org, PGOwner only their own
        if (userRole != RoleNames.SuperAdmin && userOrgId != id.ToString())
        {
            return Forbid();
        }
        
        var org = await _context.Organizations.FindAsync(id);
        
        if (org == null)
        {
            return NotFound();
        }
        
        // Update fields if provided
        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            org.Name = request.Name;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Address))
        {
            org.Address = request.Address;
        }
        
        if (!string.IsNullOrWhiteSpace(request.ContactEmail))
        {
            org.ContactEmail = request.ContactEmail;
        }
        
        if (!string.IsNullOrWhiteSpace(request.ContactPhone))
        {
            org.ContactPhone = request.ContactPhone;
        }
        
        await _context.SaveChangesAsync();
        
        return Ok(new OrganizationDTO
        {
            Id = org.Id,
            Name = org.Name,
            Address = org.Address,
            ContactEmail = org.ContactEmail,
            ContactPhone = org.ContactPhone,
            IsActive = org.IsActive,
            CreatedAt = org.CreatedAt
        });
    }
    
    [HttpPut("{id}/toggle-status")]
    [Authorize(Roles = RoleNames.SuperAdmin)]
    public async Task<ActionResult> ToggleStatus(int id)
    {
        var org = await _context.Organizations.FindAsync(id);
        
        if (org == null)
        {
            return NotFound(new { message = "Organization not found" });
        }
        
        org.IsActive = !org.IsActive;
        await _context.SaveChangesAsync();
        
        return Ok(new { 
            message = $"Organization {(org.IsActive ? "activated" : "deactivated")} successfully",
            isActive = org.IsActive
        });
    }
}
