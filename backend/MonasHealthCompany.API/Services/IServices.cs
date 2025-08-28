using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.API.Services;

public interface IAuthService
{
    Task<string> LoginAsync(string email, string password);
    Task<User> RegisterAsync(User user, string password);
    Task<User?> GetUserByEmailAsync(string email);
    string GenerateJwtToken(User user);
    bool VerifyPassword(string password, string hash);
    string HashPassword(string password);
}

public interface IUserService
{
    Task<User?> GetByIdAsync(int id);
    Task<User?> GetByEmailAsync(string email);
    Task<IEnumerable<User>> GetAllAsync();
    Task<User> CreateAsync(User user);
    Task<User> UpdateAsync(User user);
    Task<bool> DeleteAsync(int id);
}

public interface IClaimService
{
    Task<IEnumerable<Claim>> GetByUserIdAsync(int userId);
    Task<Claim?> GetByIdAsync(int id);
    Task<IEnumerable<Claim>> GetAllAsync();
    Task<Claim> CreateAsync(Claim claim);
    Task<Claim> UpdateAsync(Claim claim);
    Task<bool> DeleteAsync(int id);
    Task<IEnumerable<Claim>> GetRecentClaimsAsync(int userId, int count = 10);
}

public interface IProviderService
{
    Task<IEnumerable<HealthcareProvider>> GetAllAsync();
    Task<HealthcareProvider?> GetByIdAsync(int id);
    Task<IEnumerable<HealthcareProvider>> SearchAsync(string? specialty = null, string? city = null, string? name = null);
    Task<HealthcareProvider> CreateAsync(HealthcareProvider provider);
    Task<HealthcareProvider> UpdateAsync(HealthcareProvider provider);
    Task<bool> DeleteAsync(int id);
}
