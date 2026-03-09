using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PGManagement.API.Data;
using PGManagement.API.DTOs;
using PGManagement.API.Models;
using PGManagement.API.Utils;
using BCrypt.Net;

namespace PGManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public UsersController(AppDbContext context)
    {
        _context = context;
    }
    
    private int? GetUserOrganizationId()
    {
        var orgIdClaim = User.FindFirst("OrganizationId")?.Value;
        return orgIdClaim != null ? int.Parse(orgIdClaim) : null;
    }
    
    private string? GetUserRole()
    {
        return User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
    }
    
    [HttpGet]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<List<UserListDTO>>> GetAll()
    {
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        var query = _context.Users.Include(u => u.Role).AsQueryable();
        
        // SuperAdmin can see all users, PGOwner only their organization's users
        if (userRole != RoleNames.SuperAdmin && orgId.HasValue)
        {
            query = query.Where(u => u.OrganizationId == orgId.Value);
        }
        
        var users = await query
            .Select(u => new UserListDTO
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Phone = u.Phone,
                RoleName = u.Role.Name,
                RoleId = u.RoleId,
                IsActive = u.IsActive,
                CreatedAt = u.CreatedAt
            })
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync();
        
        return Ok(users);
    }
    
    [HttpGet("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<UserDTO>> GetById(int id)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Organization)
            .FirstOrDefaultAsync(u => u.Id == id);
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        if (userRole != RoleNames.SuperAdmin && user.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        return Ok(new UserDTO
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            RoleName = user.Role.Name,
            OrganizationId = user.OrganizationId,
            OrganizationName = user.Organization?.Name
        });
    }
    
    [HttpPost]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<CreateUserResponse>> Create([FromBody] CreateUserRequest request)
    {
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        // PGOwner must have an organization
        if (userRole != RoleNames.SuperAdmin && !orgId.HasValue)
        {
            return BadRequest(new { message = "Organization ID is required" });
        }
        
        // Check if email already exists
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
        {
            return BadRequest(new { message = "Email already exists" });
        }
        
        // Validate role exists
        var role = await _context.Roles.FindAsync(request.RoleId);
        if (role == null)
        {
            return BadRequest(new { message = "Invalid role" });
        }
        
        // PGOwner cannot create SuperAdmin users
        if (userRole == RoleNames.PGOwner && role.Name == RoleNames.SuperAdmin)
        {
            return Forbid();
        }
        
        // Generate or use provided password
        string password;
        string? generatedPassword = null;
        
        if (string.IsNullOrWhiteSpace(request.Password))
        {
            // Auto-generate password
            password = PasswordHelper.GeneratePassword();
            generatedPassword = password;
        }
        else
        {
            // Validate provided password
            var passwordValidation = PasswordHelper.ValidatePassword(request.Password);
            if (!passwordValidation.isValid)
            {
                return BadRequest(new { message = passwordValidation.errorMessage });
            }
            password = request.Password;
        }
        
        // Create user
        var user = new User
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Phone = request.Phone,
            RoleId = request.RoleId,
            OrganizationId = userRole == RoleNames.SuperAdmin ? null : orgId,
            IsActive = true
        };
        
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        
        var organization = user.OrganizationId.HasValue 
            ? await _context.Organizations.FindAsync(user.OrganizationId.Value) 
            : null;
        
        return CreatedAtAction(nameof(GetById), new { id = user.Id }, new CreateUserResponse
        {
            User = new UserDTO
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Phone = user.Phone,
                RoleName = role.Name,
                OrganizationId = user.OrganizationId,
                OrganizationName = organization?.Name
            },
            GeneratedPassword = generatedPassword
        });
    }
    
    [HttpPut("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<UserDTO>> Update(int id, [FromBody] UpdateUserRequest request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Organization)
            .FirstOrDefaultAsync(u => u.Id == id);
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        if (userRole != RoleNames.SuperAdmin && user.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        // PGOwner cannot edit SuperAdmin users
        if (userRole == RoleNames.PGOwner && user.Role.Name == RoleNames.SuperAdmin)
        {
            return Forbid();
        }
        
        // Update fields if provided
        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            user.Name = request.Name;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            // Check if new email already exists (excluding current user)
            if (await _context.Users.AnyAsync(u => u.Email == request.Email && u.Id != id))
            {
                return BadRequest(new { message = "Email already exists" });
            }
            user.Email = request.Email;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Phone))
        {
            user.Phone = request.Phone;
        }
        
        await _context.SaveChangesAsync();
        
        return Ok(new UserDTO
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            RoleName = user.Role.Name,
            OrganizationId = user.OrganizationId,
            OrganizationName = user.Organization?.Name
        });
    }
    
    [HttpPut("{id}/role")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<UserDTO>> UpdateRole(int id, [FromBody] UpdateUserRoleRequest request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Organization)
            .FirstOrDefaultAsync(u => u.Id == id);
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        if (userRole != RoleNames.SuperAdmin && user.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        // PGOwner cannot change role of SuperAdmin or change users to SuperAdmin
        var newRole = await _context.Roles.FindAsync(request.RoleId);
        if (newRole == null)
        {
            return BadRequest(new { message = "Invalid role" });
        }
        
        if (userRole == RoleNames.PGOwner && 
            (user.Role.Name == RoleNames.SuperAdmin || newRole.Name == RoleNames.SuperAdmin))
        {
            return Forbid();
        }
        
        user.RoleId = request.RoleId;
        await _context.SaveChangesAsync();
        
        return Ok(new UserDTO
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            RoleName = newRole.Name,
            OrganizationId = user.OrganizationId,
            OrganizationName = user.Organization?.Name
        });
    }
    
    [HttpDelete("{id}")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult> Delete(int id)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == id);
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        if (userRole != RoleNames.SuperAdmin && user.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        // PGOwner cannot delete SuperAdmin users
        if (userRole == RoleNames.PGOwner && user.Role.Name == RoleNames.SuperAdmin)
        {
            return Forbid();
        }
        
        // Soft delete - set IsActive to false
        user.IsActive = false;
        await _context.SaveChangesAsync();
        
        return Ok(new { message = "User deactivated successfully" });
    }
    
    [HttpPut("{id}/activate")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult> Activate(int id)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == id);
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Check access
        var orgId = GetUserOrganizationId();
        var userRole = GetUserRole();
        
        if (userRole != RoleNames.SuperAdmin && user.OrganizationId != orgId)
        {
            return Forbid();
        }
        
        user.IsActive = true;
        await _context.SaveChangesAsync();
        
        return Ok(new { message = "User activated successfully" });
    }
    
    [HttpGet("roles")]
    [Authorize(Roles = $"{RoleNames.SuperAdmin},{RoleNames.PGOwner}")]
    public async Task<ActionResult<List<object>>> GetRoles()
    {
        var userRole = GetUserRole();
        
        var query = _context.Roles.AsQueryable();
        
        // Tenant role is not for Users table - use Tenants page instead
        // Users are for management team only (SuperAdmin, PGOwner, Staff)
        query = query.Where(r => r.Name != "Tenant");
        
        // PGOwner cannot see or assign SuperAdmin role
        if (userRole == RoleNames.PGOwner)
        {
            query = query.Where(r => r.Name != RoleNames.SuperAdmin);
        }
        
        var roles = await query
            .Select(r => new { r.Id, r.Name, r.Description })
            .ToListAsync();
        
        return Ok(roles);
    }
    
    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserDTO>> GetMyProfile()
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }
        
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Organization)
            .FirstOrDefaultAsync(u => u.Id == int.Parse(userId));
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        return Ok(new UserDTO
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            RoleName = user.Role.Name,
            OrganizationId = user.OrganizationId,
            OrganizationName = user.Organization?.Name
        });
    }
    
    [HttpPut("me")]
    [Authorize]
    public async Task<ActionResult<UserDTO>> UpdateMyProfile([FromBody] UpdateProfileRequest request)
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }
        
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Organization)
            .FirstOrDefaultAsync(u => u.Id == int.Parse(userId));
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Update fields if provided
        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            user.Name = request.Name;
        }
        
        if (!string.IsNullOrWhiteSpace(request.Phone))
        {
            user.Phone = request.Phone;
        }
        
        await _context.SaveChangesAsync();
        
        return Ok(new UserDTO
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            RoleName = user.Role.Name,
            OrganizationId = user.OrganizationId,
            OrganizationName = user.Organization?.Name
        });
    }
    
    [HttpPut("me/password")]
    [Authorize]
    public async Task<ActionResult> ChangeMyPassword([FromBody] ChangePasswordRequest request)
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }
        
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == int.Parse(userId));
        
        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }
        
        // Verify current password
        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
        {
            return BadRequest(new { message = "Current password is incorrect" });
        }
        
        // Validate new password
        var passwordValidation = PasswordHelper.ValidatePassword(request.NewPassword);
        if (!passwordValidation.isValid)
        {
            return BadRequest(new { message = passwordValidation.errorMessage });
        }
        
        // Update password
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await _context.SaveChangesAsync();
        
        return Ok(new { message = "Password changed successfully" });
    }
}
