using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using MonasHealthCompany.API.Services;

namespace MonasHealthCompany.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProvidersController : ControllerBase
{
    private readonly IProviderService _providerService;

    public ProvidersController(IProviderService providerService)
    {
        _providerService = providerService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetProviders()
    {
        try
        {
            var providers = await _providerService.GetAllAsync();
            return Ok(providers.Select(p => new ProviderDto
            {
                Id = p.Id,
                Npi = p.Npi,
                Name = p.Name,
                Specialty = p.Specialty,
                PracticeName = p.PracticeName,
                Address = p.Address,
                City = p.City,
                State = p.State,
                ZipCode = p.ZipCode,
                Phone = p.Phone,
                Email = p.Email,
                NetworkStatus = p.NetworkStatus.ToString(),
                AcceptingPatients = p.AcceptingPatients,
                Rating = p.Rating
            }));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProvider(int id)
    {
        try
        {
            var provider = await _providerService.GetByIdAsync(id);
            if (provider == null)
                return NotFound();

            return Ok(new ProviderDto
            {
                Id = provider.Id,
                Npi = provider.Npi,
                Name = provider.Name,
                Specialty = provider.Specialty,
                PracticeName = provider.PracticeName,
                Address = provider.Address,
                City = provider.City,
                State = provider.State,
                ZipCode = provider.ZipCode,
                Phone = provider.Phone,
                Email = provider.Email,
                NetworkStatus = provider.NetworkStatus.ToString(),
                AcceptingPatients = provider.AcceptingPatients,
                Rating = provider.Rating
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchProviders(
        [FromQuery] string? specialty = null,
        [FromQuery] string? city = null,
        [FromQuery] string? name = null)
    {
        try
        {
            var providers = await _providerService.SearchAsync(specialty, city, name);
            return Ok(providers.Select(p => new ProviderDto
            {
                Id = p.Id,
                Npi = p.Npi,
                Name = p.Name,
                Specialty = p.Specialty,
                PracticeName = p.PracticeName,
                Address = p.Address,
                City = p.City,
                State = p.State,
                ZipCode = p.ZipCode,
                Phone = p.Phone,
                Email = p.Email,
                NetworkStatus = p.NetworkStatus.ToString(),
                AcceptingPatients = p.AcceptingPatients,
                Rating = p.Rating
            }));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("specialties")]
    public async Task<IActionResult> GetSpecialties()
    {
        try
        {
            var providers = await _providerService.GetAllAsync();
            var specialties = providers
                .Where(p => !string.IsNullOrEmpty(p.Specialty))
                .Select(p => p.Specialty!)
                .Distinct()
                .OrderBy(s => s)
                .ToList();

            return Ok(specialties);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("cities")]
    public async Task<IActionResult> GetCities()
    {
        try
        {
            var providers = await _providerService.GetAllAsync();
            var cities = providers
                .Where(p => !string.IsNullOrEmpty(p.City))
                .Select(p => $"{p.City}, {p.State}")
                .Distinct()
                .OrderBy(c => c)
                .ToList();

            return Ok(cities);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}

public class ProviderDto
{
    public int Id { get; set; }
    public string Npi { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Specialty { get; set; }
    public string? PracticeName { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string NetworkStatus { get; set; } = string.Empty;
    public bool AcceptingPatients { get; set; }
    public decimal? Rating { get; set; }
}
