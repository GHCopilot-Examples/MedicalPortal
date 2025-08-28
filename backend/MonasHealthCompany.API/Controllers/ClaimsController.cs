using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.API.Controllers;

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
            // Validate the request
            if (request == null)
                return BadRequest(new { message = "Request cannot be null" });

            if (string.IsNullOrEmpty(request.ClaimType))
                return BadRequest(new { message = "Claim type is required" });

            if (request.BilledAmount <= 0)
                return BadRequest(new { message = "Billed amount must be greater than 0" });

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            // Validate claim type enum
            if (!Enum.TryParse<ClaimType>(request.ClaimType, out var claimType))
                return BadRequest(new { message = $"Invalid claim type: {request.ClaimType}" });

            // Generate a unique claim number
            var claimNumber = $"CLM-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}";

            var claim = new MonasHealthCompany.API.Models.Claim
            {
                ClaimNumber = claimNumber,
                UserId = userId,
                ProviderId = request.ProviderId,
                ServiceDate = request.ServiceDate,
                ClaimType = claimType,
                DiagnosisCode = request.DiagnosisCode,
                ProcedureCode = request.ProcedureCode,
                BilledAmount = request.BilledAmount,
                Status = ClaimStatus.Pending,
                StatusReason = request.Description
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
    public int? ProviderId { get; set; }
    public DateTime ServiceDate { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string? DiagnosisCode { get; set; }
    public string? ProcedureCode { get; set; }
    public decimal BilledAmount { get; set; }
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
