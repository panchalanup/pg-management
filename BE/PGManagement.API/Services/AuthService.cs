using Microsoft.EntityFrameworkCore;
using PGManagement.API.Data;
using PGManagement.API.DTOs;
using PGManagement.API.Models;
using PGManagement.API.Utils;
using BCrypt.Net;

namespace PGManagement.API.Services;

public class AuthService
{
    private readonly AppDbContext _context;
    private readonly JwtService _jwtService;
    
    public AuthService(AppDbContext context, JwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }
    
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Organization)
            .FirstOrDefaultAsync(u => u.Email == request.Email && u.IsActive);
        
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return null;
        }
        
        // Check if organization is active (for non-SuperAdmin users)
        if (user.OrganizationId.HasValue && user.Organization != null && !user.Organization.IsActive)
        {
            return null; // Organization is deactivated
        }
        
        var token = _jwtService.GenerateToken(user, user.Role.Name);
        
        return new LoginResponse
        {
            Token = token,
            User = new UserDTO
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Phone = user.Phone,
                RoleName = user.Role.Name,
                OrganizationId = user.OrganizationId,
                OrganizationName = user.Organization?.Name
            }
        };
    }
    
    public async Task<UserDTO?> RegisterAsync(RegisterRequest request)
    {
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
        {
            return null;
        }
        
        var user = new User
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Phone = request.Phone,
            RoleId = request.RoleId,
            OrganizationId = request.OrganizationId
        };
        
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        
        var role = await _context.Roles.FindAsync(request.RoleId);
        var org = request.OrganizationId.HasValue 
            ? await _context.Organizations.FindAsync(request.OrganizationId.Value) 
            : null;
        
        return new UserDTO
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            RoleName = role?.Name ?? "",
            OrganizationId = user.OrganizationId,
            OrganizationName = org?.Name
        };
    }
    
    public async Task<(SignupResponse? response, string? errorMessage)> SignupWithOrganizationAsync(SignupWithOrganizationRequest request)
    {
        // Validate password
        var passwordValidation = PasswordHelper.ValidatePassword(request.Password);
        if (!passwordValidation.isValid)
        {
            return (null, passwordValidation.errorMessage);
        }
        
        // Check if email already exists
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
        {
            return (null, "Email already exists");
        }
        
        // Get PGOwner role
        var pgOwnerRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == RoleNames.PGOwner);
        if (pgOwnerRole == null)
        {
            return (null, "PGOwner role not found. Please contact support.");
        }
        
        // Use transaction to ensure atomicity
        using var transaction = await _context.Database.BeginTransactionAsync();
        
        try
        {
            // Create organization
            var organization = new Organization
            {
                Name = request.OrganizationName,
                Address = request.OrganizationAddress,
                ContactEmail = request.OrganizationContactEmail,
                ContactPhone = request.OrganizationContactPhone,
                IsActive = true
            };
            
            _context.Organizations.Add(organization);
            await _context.SaveChangesAsync();
            
            // Create user with PGOwner role
            var user = new User
            {
                Name = request.Name,
                Email = request.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Phone = request.Phone,
                RoleId = pgOwnerRole.Id,
                OrganizationId = organization.Id,
                IsActive = true
            };
            
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            
            // Commit transaction
            await transaction.CommitAsync();
            
            // Generate JWT token
            var token = _jwtService.GenerateToken(user, RoleNames.PGOwner);
            
            // Return response
            return (new SignupResponse
            {
                Token = token,
                User = new UserDTO
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    Phone = user.Phone,
                    RoleName = RoleNames.PGOwner,
                    OrganizationId = organization.Id,
                    OrganizationName = organization.Name
                },
                Organization = new OrganizationDTO
                {
                    Id = organization.Id,
                    Name = organization.Name,
                    Address = organization.Address,
                    ContactEmail = organization.ContactEmail,
                    ContactPhone = organization.ContactPhone,
                    IsActive = organization.IsActive,
                    CreatedAt = organization.CreatedAt
                }
            }, null);
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();
            return (null, "An error occurred during signup. Please try again.");
        }
    }
}
