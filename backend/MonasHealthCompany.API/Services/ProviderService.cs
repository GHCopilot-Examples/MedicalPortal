using Microsoft.EntityFrameworkCore;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.API.Services;

public class ProviderService : IProviderService
{
    private readonly ApplicationDbContext _context;

    public ProviderService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<HealthcareProvider>> GetAllAsync()
    {
        return await _context.HealthcareProviders
            .OrderBy(p => p.Name)
            .ToListAsync();
    }

    public async Task<HealthcareProvider?> GetByIdAsync(int id)
    {
        return await _context.HealthcareProviders
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<HealthcareProvider>> SearchAsync(string? specialty = null, string? city = null, string? name = null)
    {
        var query = _context.HealthcareProviders.AsQueryable();

        if (!string.IsNullOrEmpty(specialty))
        {
            query = query.Where(p => p.Specialty != null && p.Specialty.ToLower().Contains(specialty.ToLower()));
        }

        if (!string.IsNullOrEmpty(city))
        {
            query = query.Where(p => p.City != null && p.City.ToLower().Contains(city.ToLower()));
        }

        if (!string.IsNullOrEmpty(name))
        {
            query = query.Where(p => p.Name.ToLower().Contains(name.ToLower()) || 
                                   (p.PracticeName != null && p.PracticeName.ToLower().Contains(name.ToLower())));
        }

        return await query
            .Where(p => p.AcceptingPatients)
            .OrderByDescending(p => p.Rating)
            .ThenBy(p => p.Name)
            .ToListAsync();
    }

    public async Task<HealthcareProvider> CreateAsync(HealthcareProvider provider)
    {
        provider.CreatedAt = DateTime.UtcNow;
        provider.UpdatedAt = DateTime.UtcNow;

        _context.HealthcareProviders.Add(provider);
        await _context.SaveChangesAsync();
        return provider;
    }

    public async Task<HealthcareProvider> UpdateAsync(HealthcareProvider provider)
    {
        provider.UpdatedAt = DateTime.UtcNow;
        
        _context.HealthcareProviders.Update(provider);
        await _context.SaveChangesAsync();
        return provider;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var provider = await _context.HealthcareProviders.FindAsync(id);
        if (provider == null)
            return false;

        _context.HealthcareProviders.Remove(provider);
        await _context.SaveChangesAsync();
        return true;
    }
}
