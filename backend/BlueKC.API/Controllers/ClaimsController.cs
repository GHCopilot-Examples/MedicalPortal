using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using BlueKC.API.Services;
using System.ComponentModel.DataAnnotations;

namespace BlueKC.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClaimsController : ControllerBase
{
    private readonly IClaimService _claimService;

    public ClaimsController(IClaimService claimService)
    {
        _claimService = claimService;
    }

    [HttpGet]
    public async Task<IActionResult> GetClaims()
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);
            var claims = await _claimService.GetByUserIdAsync(userId);
            
            return Ok(claims.Select(c => new ClaimDto
            {
                Id = c.Id,
                ClaimNumber = c.ClaimNumber,
                ServiceDate = c.ServiceDate,
                ClaimType = c.ClaimType.ToString(),
                ProviderName = c.Provider?.Name,
                BilledAmount = c.BilledAmount,
                CoveredAmount = c.CoveredAmount,
                PatientResponsibility = c.PatientResponsibility,
                Status = c.Status.ToString(),
                StatusReason = c.StatusReason,
                ProcessedDate = c.ProcessedDate
            }));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("demo")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAllClaimsDemo()
    {
        try
        {
            var claims = await _claimService.GetAllAsync();
            
            return Ok(claims.Select(c => new ClaimDto
            {
                Id = c.Id,
                ClaimNumber = c.ClaimNumber,
                ServiceDate = c.ServiceDate,
                ClaimType = c.ClaimType.ToString(),
                ProviderName = c.Provider?.Name,
                BilledAmount = c.BilledAmount,
                CoveredAmount = c.CoveredAmount,
                PatientResponsibility = c.PatientResponsibility,
                Status = c.Status.ToString(),
                StatusReason = c.StatusReason,
                ProcessedDate = c.ProcessedDate
            }));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetClaim(int id)
    {
        try
        {
            var claim = await _claimService.GetByIdAsync(id);
            if (claim == null)
                return NotFound();

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || claim.UserId != int.Parse(userIdClaim.Value))
                return Forbid();

            return Ok(new ClaimDetailDto
            {
                Id = claim.Id,
                ClaimNumber = claim.ClaimNumber,
                ServiceDate = claim.ServiceDate,
                SubmittedDate = claim.SubmittedDate,
                ClaimType = claim.ClaimType.ToString(),
                DiagnosisCode = claim.DiagnosisCode,
                ProcedureCode = claim.ProcedureCode,
                BilledAmount = claim.BilledAmount,
                CoveredAmount = claim.CoveredAmount,
                PatientResponsibility = claim.PatientResponsibility,
                Status = claim.Status.ToString(),
                StatusReason = claim.StatusReason,
                ProcessedDate = claim.ProcessedDate,
                Provider = claim.Provider != null ? new ProviderSummaryDto
                {
                    Id = claim.Provider.Id,
                    Name = claim.Provider.Name,
                    Specialty = claim.Provider.Specialty,
                    PracticeName = claim.Provider.PracticeName
                } : null
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("recent")]
    public async Task<IActionResult> GetRecentClaims([FromQuery] int count = 5)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);
            var claims = await _claimService.GetRecentClaimsAsync(userId, count);
            
            return Ok(claims.Select(c => new ClaimDto
            {
                Id = c.Id,
                ClaimNumber = c.ClaimNumber,
                ServiceDate = c.ServiceDate,
                ClaimType = c.ClaimType.ToString(),
                ProviderName = c.Provider?.Name,
                BilledAmount = c.BilledAmount,
                CoveredAmount = c.CoveredAmount,
                PatientResponsibility = c.PatientResponsibility,
                Status = c.Status.ToString(),
                StatusReason = c.StatusReason,
                ProcessedDate = c.ProcessedDate
            }));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost]
    public async Task<IActionResult> SubmitClaim([FromBody] SubmitClaimRequest request)
    {
        try
        {
            // Comprehensive input validation
            if (request == null)
                return BadRequest(new { message = "Request cannot be null" });

            if (string.IsNullOrWhiteSpace(request.ClaimType))
                return BadRequest(new { message = "Claim type is required" });

            if (request.BilledAmount <= 0)
                return BadRequest(new { message = "Billed amount must be greater than 0" });

            if (request.BilledAmount > 1000000) // Max reasonable amount
                return BadRequest(new { message = "Billed amount exceeds maximum allowed value" });

            // Service date validation
            if (request.ServiceDate > DateTime.UtcNow)
                return BadRequest(new { message = "Service date cannot be in the future" });

            if (request.ServiceDate < DateTime.UtcNow.AddYears(-2))
                return BadRequest(new { message = "Service date cannot be more than 2 years in the past" });

            // Validate optional fields if provided
            if (!string.IsNullOrWhiteSpace(request.DiagnosisCode) && request.DiagnosisCode.Length > 20)
                return BadRequest(new { message = "Diagnosis code is too long" });

            if (!string.IsNullOrWhiteSpace(request.ProcedureCode) && request.ProcedureCode.Length > 20)
                return BadRequest(new { message = "Procedure code is too long" });

            if (!string.IsNullOrWhiteSpace(request.Description) && request.Description.Length > 500)
                return BadRequest(new { message = "Description is too long" });

            // Provider validation
            if (request.ProviderId.HasValue && request.ProviderId.Value <= 0)
                return BadRequest(new { message = "Invalid provider ID" });

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            // Validate claim type enum
            if (!Enum.TryParse<BlueKC.API.Models.ClaimType>(request.ClaimType, out var claimType))
                return BadRequest(new { message = $"Invalid claim type: {request.ClaimType}" });

            // Generate a cryptographically secure unique claim number
            using var rng = System.Security.Cryptography.RandomNumberGenerator.Create();
            var bytes = new byte[4];
            rng.GetBytes(bytes);
            var randomNumber = BitConverter.ToUInt32(bytes, 0) % 9000 + 1000; // Ensures 4-digit number
            var claimNumber = $"CLM-{DateTime.UtcNow:yyyyMMdd}-{randomNumber}";

            var claim = new BlueKC.API.Models.Claim
            {
                ClaimNumber = claimNumber,
                UserId = userId,
                ProviderId = request.ProviderId,
                ServiceDate = request.ServiceDate,
                ClaimType = claimType,
                DiagnosisCode = request.DiagnosisCode?.Trim(),
                ProcedureCode = request.ProcedureCode?.Trim(),
                BilledAmount = request.BilledAmount,
                Status = BlueKC.API.Models.ClaimStatus.Pending,
                StatusReason = request.Description?.Trim()
            };

            var result = await _claimService.CreateAsync(claim);
            
            return Ok(new ClaimDto
            {
                Id = result.Id,
                ClaimNumber = result.ClaimNumber,
                ServiceDate = result.ServiceDate,
                ClaimType = result.ClaimType.ToString(),
                ProviderName = result.Provider?.Name,
                BilledAmount = result.BilledAmount,
                CoveredAmount = result.CoveredAmount,
                PatientResponsibility = result.PatientResponsibility,
                Status = result.Status.ToString(),
                StatusReason = result.StatusReason,
                ProcessedDate = result.ProcessedDate
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}

public class SubmitClaimRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Provider ID must be greater than 0")]
    public int? ProviderId { get; set; }
    
    [Required(ErrorMessage = "Service date is required")]
    public DateTime ServiceDate { get; set; }
    
    [Required(ErrorMessage = "Claim type is required")]
    [StringLength(50, ErrorMessage = "Claim type cannot exceed 50 characters")]
    public string ClaimType { get; set; } = string.Empty;
    
    [StringLength(20, ErrorMessage = "Diagnosis code cannot exceed 20 characters")]
    public string? DiagnosisCode { get; set; }
    
    [StringLength(20, ErrorMessage = "Procedure code cannot exceed 20 characters")]
    public string? ProcedureCode { get; set; }
    
    [Required(ErrorMessage = "Billed amount is required")]
    [Range(0.01, 1000000, ErrorMessage = "Billed amount must be between 0.01 and 1,000,000")]
    public decimal BilledAmount { get; set; }
    
    [StringLength(500, ErrorMessage = "Description cannot exceed 500 characters")]
    public string? Description { get; set; }
}

public class ClaimDto
{
    public int Id { get; set; }
    public string ClaimNumber { get; set; } = string.Empty;
    public DateTime ServiceDate { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string? ProviderName { get; set; }
    public decimal BilledAmount { get; set; }
    public decimal? CoveredAmount { get; set; }
    public decimal? PatientResponsibility { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? StatusReason { get; set; }
    public DateTime? ProcessedDate { get; set; }
}

public class ClaimDetailDto : ClaimDto
{
    public DateTime SubmittedDate { get; set; }
    public string? DiagnosisCode { get; set; }
    public string? ProcedureCode { get; set; }
    public ProviderSummaryDto? Provider { get; set; }
}

public class ProviderSummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Specialty { get; set; }
    public string? PracticeName { get; set; }
}
