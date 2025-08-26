using Microsoft.AspNetCore.Mvc;
using BlueKC.API.Services;
using BlueKC.API.Models;
using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace BlueKC.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        try
        {
            // Comprehensive input validation
            if (request == null)
                return BadRequest(new { message = "Request cannot be null" });

            if (string.IsNullOrWhiteSpace(request.Email))
                return BadRequest(new { message = "Email is required" });

            if (string.IsNullOrWhiteSpace(request.Password))
                return BadRequest(new { message = "Password is required" });

            // Email format validation
            if (!IsValidEmail(request.Email))
                return BadRequest(new { message = "Invalid email format" });

            // Email length validation
            if (request.Email.Length > 254)
                return BadRequest(new { message = "Email address too long" });

            // Password length validation (basic)
            if (request.Password.Length < 8)
                return BadRequest(new { message = "Password must be at least 8 characters long" });

            if (request.Password.Length > 128)
                return BadRequest(new { message = "Password too long" });

            var token = await _authService.LoginAsync(request.Email.ToLowerInvariant(), request.Password);
            var user = await _authService.GetUserByEmailAsync(request.Email.ToLowerInvariant());
            
            return Ok(new LoginResponse 
            { 
                Token = token, 
                User = new UserDto
                {
                    Id = user!.Id,
                    Email = user.Email,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    MemberId = user.MemberId,
                    Role = user.Role.ToString()
                }
            });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        try
        {
            // Comprehensive input validation
            if (request == null)
                return BadRequest(new { message = "Request cannot be null" });

            if (string.IsNullOrWhiteSpace(request.Email))
                return BadRequest(new { message = "Email is required" });

            if (string.IsNullOrWhiteSpace(request.Password))
                return BadRequest(new { message = "Password is required" });

            if (string.IsNullOrWhiteSpace(request.FirstName))
                return BadRequest(new { message = "First name is required" });

            if (string.IsNullOrWhiteSpace(request.LastName))
                return BadRequest(new { message = "Last name is required" });

            // Email format validation
            if (!IsValidEmail(request.Email))
                return BadRequest(new { message = "Invalid email format" });

            // Email length validation
            if (request.Email.Length > 254)
                return BadRequest(new { message = "Email address too long" });

            // Password complexity validation
            if (!IsValidPassword(request.Password))
                return BadRequest(new { message = "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character" });

            // Name validation
            if (request.FirstName.Length > 50 || request.LastName.Length > 50)
                return BadRequest(new { message = "Names cannot exceed 50 characters" });

            if (!IsValidName(request.FirstName) || !IsValidName(request.LastName))
                return BadRequest(new { message = "Names can only contain letters, spaces, hyphens, and apostrophes" });

            // Phone validation if provided
            if (!string.IsNullOrWhiteSpace(request.Phone) && !IsValidPhone(request.Phone))
                return BadRequest(new { message = "Invalid phone number format" });

            var user = new User
            {
                Email = request.Email.ToLowerInvariant(),
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                Phone = request.Phone?.Trim(),
                DateOfBirth = request.DateOfBirth,
                Address = request.Address?.Trim(),
                Role = UserRole.Member
            };

            var createdUser = await _authService.RegisterAsync(user, request.Password);
            var token = _authService.GenerateJwtToken(createdUser);

            return Ok(new LoginResponse 
            { 
                Token = token, 
                User = new UserDto
                {
                    Id = createdUser.Id,
                    Email = createdUser.Email,
                    FirstName = createdUser.FirstName,
                    LastName = createdUser.LastName,
                    MemberId = createdUser.MemberId,
                    Role = createdUser.Role.ToString()
                }
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            var emailAddress = new System.Net.Mail.MailAddress(email);
            return emailAddress.Address == email;
        }
        catch
        {
            return false;
        }
    }

    private static bool IsValidPassword(string password)
    {
        if (password.Length < 8 || password.Length > 128)
            return false;

        // Check for at least one uppercase, lowercase, digit, and special character
        var hasUpper = Regex.IsMatch(password, @"[A-Z]");
        var hasLower = Regex.IsMatch(password, @"[a-z]");
        var hasDigit = Regex.IsMatch(password, @"\d");
        var hasSpecial = Regex.IsMatch(password, @"[!@#$%^&*()_+\-=\[\]{};':""\\|,.<>\/?]");

        return hasUpper && hasLower && hasDigit && hasSpecial;
    }

    private static bool IsValidName(string name)
    {
        // Allow letters, spaces, hyphens, and apostrophes
        return Regex.IsMatch(name, @"^[a-zA-Z\s'-]+$");
    }

    private static bool IsValidPhone(string phone)
    {
        // Basic phone validation - digits, spaces, hyphens, parentheses, plus sign
        return Regex.IsMatch(phone, @"^[\+]?[\s\-\(\)]?\d[\d\s\-\(\)]{8,}$");
    }
}

public class LoginRequest
{
    [Required]
    [EmailAddress]
    [StringLength(254, MinimumLength = 5)]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;
}

public class RegisterRequest
{
    [Required]
    [EmailAddress]
    [StringLength(254, MinimumLength = 5)]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    [StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;
    
    [Required]
    [StringLength(50, MinimumLength = 1)]
    public string FirstName { get; set; } = string.Empty;
    
    [Required]
    [StringLength(50, MinimumLength = 1)]
    public string LastName { get; set; } = string.Empty;
    
    [StringLength(20)]
    public string? Phone { get; set; }
    
    public DateTime? DateOfBirth { get; set; }
    
    [StringLength(500)]
    public string? Address { get; set; }
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public UserDto User { get; set; } = null!;
}

public class UserDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? MemberId { get; set; }
    public string Role { get; set; } = string.Empty;
}
