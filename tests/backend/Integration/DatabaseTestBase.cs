using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;
using Xunit;

namespace MonasHealthCompany.Tests.Integration;

public class DatabaseTestBase : IAsyncLifetime
{
    protected ApplicationDbContext Context { get; private set; } = null!;
    protected IConfiguration Configuration { get; private set; } = null!;
    private bool _isCI;

    public DatabaseTestBase()
    {
        // Detect if we're running in CI environment
        _isCI = !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("CI")) ||
                !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("GITHUB_ACTIONS"));
    }

    public virtual async Task InitializeAsync()
    {
        // Create configuration for JWT and other services
        Configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Key"] = Environment.GetEnvironmentVariable("JWT_SECRET_KEY") ?? "MonasHealth-Super-Secret-JWT-Key-2024-Demo-Application-For-Testing",
                ["Jwt:Issuer"] = "MonasHealthCompany.API",
                ["Jwt:Audience"] = "MonasHealthCompany.Frontend",
                ["Jwt:ExpireMinutes"] = "60"
            })
            .Build();
        
        var options = CreateDbContextOptions();
        Context = new ApplicationDbContext(options);

        // Ensure database is created and migrated
        await Context.Database.EnsureCreatedAsync();
        
        // Clean up test data from previous runs
        await CleanupTestDataAsync();
    }

    public async Task DisposeAsync()
    {
        // Clean up test data after test completes
        await CleanupTestDataAsync();
        await Context.DisposeAsync();
    }

    private DbContextOptions<ApplicationDbContext> CreateDbContextOptions()
    {
        var builder = new DbContextOptionsBuilder<ApplicationDbContext>();
        
        // Get connection details from environment variables (for CI) or use local defaults
        var host = Environment.GetEnvironmentVariable("MYSQL_HOST") ?? (_isCI ? "127.0.0.1" : "localhost");
        var port = Environment.GetEnvironmentVariable("MYSQL_PORT") ?? "3306";
        var database = Environment.GetEnvironmentVariable("MYSQL_DATABASE") ?? "monas_health_demo";
        var user = Environment.GetEnvironmentVariable("MYSQL_USER") ?? "root";
        var password = Environment.GetEnvironmentVariable("MYSQL_ROOT_PASSWORD") ?? "rootpassword";
        
        var connectionString = $"Server={host};Port={port};Database={database};User={user};Password={password};";
        
        builder.UseMySql(connectionString, 
            ServerVersion.AutoDetect(connectionString),
            options => options.EnableRetryOnFailure(
                maxRetryCount: 5,
                maxRetryDelay: TimeSpan.FromSeconds(10),
                errorNumbersToAdd: null));

        return builder.Options;
    }

    private async Task CleanupTestDataAsync()
    {
        try
        {
            // Delete test data in correct order (respecting foreign keys)
            Context.Claims.RemoveRange(Context.Claims.Where(c => c.ClaimNumber.StartsWith("TEST")));
            Context.HealthcareProviders.RemoveRange(Context.HealthcareProviders.Where(p => p.Email != null && p.Email.Contains("@healthcare.com")));
            Context.Users.RemoveRange(Context.Users.Where(u => u.Email.Contains("test")));
            
            await Context.SaveChangesAsync();
        }
        catch (Exception)
        {
            // Ignore cleanup errors (database might not exist yet)
        }
    }

    protected async Task<User> CreateTestUser(string email, UserRole role = UserRole.Member)
    {
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("Test123!");
        
        // Generate a shorter member ID (max 20 chars) using random number (6 digits)
        var randomSuffix = new Random().Next(100000, 999999);
        
        var user = new User
        {
            Email = email,
            PasswordHash = passwordHash,
            FirstName = "Test",
            LastName = "User",
            MemberId = $"MEM{randomSuffix}",
            Role = role,
            DateOfBirth = new DateTime(1990, 1, 1),
            Phone = "555-0100",
            Address = "123 Test St",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
            // Don't set UpdatedAt - let MySQL handle it with ON UPDATE CURRENT_TIMESTAMP
        };
        
        Context.Users.Add(user);
        await Context.SaveChangesAsync();
        
        // Reload to get database-generated values
        await Context.Entry(user).ReloadAsync();
        return user;
    }

    protected async Task<HealthcareProvider> CreateTestProvider(string name = "Test Provider")
    {
        // Generate a realistic 10-digit NPI (National Provider Identifier)
        var randomNpi = new Random().Next(1000000000, 1999999999);
        
        var provider = new HealthcareProvider
        {
            Name = name,
            Npi = randomNpi.ToString(),
            Specialty = "General Practice",
            PracticeName = $"{name} Medical Center",
            Address = "123 Test St",
            City = "Boston",
            State = "MA",
            ZipCode = "02101",
            Phone = "555-0100",
            Email = $"{name.ToLower().Replace(" ", "")}@healthcare.com",
            NetworkStatus = NetworkStatus.InNetwork,
            AcceptingPatients = true,
            Rating = 4.5m,
            CreatedAt = DateTime.UtcNow
            // Don't set UpdatedAt - let MySQL handle it with ON UPDATE CURRENT_TIMESTAMP
        };
        
        Context.HealthcareProviders.Add(provider);
        await Context.SaveChangesAsync();
        
        // Reload to get database-generated values
        await Context.Entry(provider).ReloadAsync();
        return provider;
    }

    protected async Task<Claim> CreateTestClaim(int userId)
    {
        var randomNumber = new Random().Next(10000, 99999);
        var claim = new Claim
        {
            ClaimNumber = $"TEST{randomNumber}",
            UserId = userId,
            ServiceDate = DateTime.UtcNow.AddDays(-7),
            SubmittedDate = DateTime.UtcNow,
            ClaimType = ClaimType.Medical,
            BilledAmount = 500.00m,
            Status = ClaimStatus.Pending,
            CreatedAt = DateTime.UtcNow
            // Don't set UpdatedAt - let MySQL handle it with ON UPDATE CURRENT_TIMESTAMP
        };
        
        Context.Claims.Add(claim);
        await Context.SaveChangesAsync();
        
        // Reload to get database-generated values
        await Context.Entry(claim).ReloadAsync();
        return claim;
    }
}
