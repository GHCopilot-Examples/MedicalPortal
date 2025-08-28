using Microsoft.EntityFrameworkCore;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.API.Services;

public class ClaimService : IClaimService
{
    private readonly ApplicationDbContext _context;

    public ClaimService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Claim>> GetByUserIdAsync(int userId)
    {
        return await _context.Claims
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.ServiceDate)
            .ToListAsync();
    }

    public async Task<Claim?> GetByIdAsync(int id)
    {
        return await _context.Claims
            .Include(c => c.User)
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IEnumerable<Claim>> GetAllAsync()
    {
        return await _context.Claims
            .Include(c => c.User)
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .OrderByDescending(c => c.ServiceDate)
            .ToListAsync();
    }

    public async Task<Claim> CreateAsync(Claim claim)
    {
        claim.ClaimNumber = GenerateClaimNumber();
        claim.SubmittedDate = DateTime.UtcNow;
        claim.CreatedAt = DateTime.UtcNow;
        claim.UpdatedAt = DateTime.UtcNow;

        _context.Claims.Add(claim);
        await _context.SaveChangesAsync();
        return claim;
    }

    public async Task<Claim> UpdateAsync(Claim claim)
    {
        claim.UpdatedAt = DateTime.UtcNow;
        
        _context.Claims.Update(claim);
        await _context.SaveChangesAsync();
        return claim;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var claim = await _context.Claims.FindAsync(id);
        if (claim == null)
            return false;

        _context.Claims.Remove(claim);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<Claim>> GetRecentClaimsAsync(int userId, int count = 10)
    {
        return await _context.Claims
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.ServiceDate)
            .Take(count)
            .ToListAsync();
    }

    private string GenerateClaimNumber()
    {
        var year = DateTime.Now.Year;
        var random = new Random();
        var number = random.Next(100000, 999999);
        return $"CLM-{year}-{number:D6}";
    }
}
