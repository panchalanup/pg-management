using Microsoft.AspNetCore.Mvc;
using PGManagement.API.DTOs;
using PGManagement.API.Services;

namespace PGManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    
    public AuthController(AuthService authService)
    {
        _authService = authService;
    }
    
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        var response = await _authService.LoginAsync(request);
        
        if (response == null)
        {
            return Unauthorized(new { message = "Invalid email or password" });
        }
        
        return Ok(response);
    }
    
    [HttpPost("register")]
    public async Task<ActionResult<UserDTO>> Register([FromBody] RegisterRequest request)
    {
        var user = await _authService.RegisterAsync(request);
        
        if (user == null)
        {
            return BadRequest(new { message = "Email already exists" });
        }
        
        return Ok(user);
    }
    
    [HttpPost("signup")]
    public async Task<ActionResult<SignupResponse>> SignupWithOrganization([FromBody] SignupWithOrganizationRequest request)
    {
        var (response, errorMessage) = await _authService.SignupWithOrganizationAsync(request);
        
        if (response == null)
        {
            return BadRequest(new { message = errorMessage ?? "Signup failed" });
        }
        
        return Ok(response);
    }
}
