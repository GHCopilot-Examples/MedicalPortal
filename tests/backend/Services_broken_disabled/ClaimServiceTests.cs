using Microsoft.EntityFrameworkCore;
using Xunit;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Services;

public class ClaimServiceTests : IDisposable
{
    private readonly ApplicationDbContext _context;
    private readonly ClaimService _claimService;

    public ClaimServiceTests()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        
        _context = new ApplicationDbContext(options);
        _claimService = new ClaimService(_context);
        
        // Seed test data
        SeedTestData();
    }

    private void SeedTestData()
    {
        var users = new List<User>
        {
            new User
            {
                Id = 1,
                Email = "user1@test.com",
                FirstName = "John",
                LastName = "Doe",
                Role = UserRole.Member,
                MemberId = "BKC123456789",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new User
            {
                Id = 2,
                Email = "user2@test.com",
                FirstName = "Jane",
                LastName = "Smith",
                Role = UserRole.Member,
                MemberId = "BKC987654321",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        var providers = new List<HealthcareProvider>
        {
            new HealthcareProvider
            {
                Id = 1,
                Name = "Dr. Test Provider",
                Specialty = "Family Medicine",
                Address = "123 Test St",
                Phone = "555-0123",
                IsInNetwork = true
            }
        };

        var insurancePlans = new List<InsurancePlan>
        {
            new InsurancePlan
            {
                Id = 1,
                Name = "Basic Plan",
                Type = "HMO",
                Deductible = 1000,
                OutOfPocketMax = 5000,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        _context.Users.AddRange(users);
        _context.HealthcareProviders.AddRange(providers);
        _context.InsurancePlans.AddRange(insurancePlans);
        _context.SaveChanges();
    }

    [Fact]
    public async Task CreateAsync_ValidClaim_CreatesClaimSuccessfully()
    {
        // Arrange
        var claim = new Claim
        {
            UserId = 1,
            ProviderId = 1,
            ServiceDate = DateTime.UtcNow.AddDays(-1),
            ClaimType = ClaimType.Medical,
            BilledAmount = 150.00m,
            Description = "Annual physical examination",
            Status = ClaimStatus.Pending
        };

        // Act
        var result = await _claimService.CreateAsync(claim);

        // Assert
        result.Should().NotBeNull();
        result.Id.Should().BeGreaterThan(0);
        result.ClaimNumber.Should().NotBeNullOrEmpty();
        result.ClaimNumber.Should().StartWith("CLM-");
        result.SubmittedDate.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
        result.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
        result.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));

        // Verify claim was saved to database
        var savedClaim = await _context.Claims.FindAsync(result.Id);
        savedClaim.Should().NotBeNull();
        savedClaim!.BilledAmount.Should().Be(claim.BilledAmount);
        savedClaim.Description.Should().Be(claim.Description);
    }

    [Fact]
    public async Task GetByUserIdAsync_ExistingUser_ReturnsUserClaims()
    {
        // Arrange
        var claims = new List<Claim>
        {
            new Claim
            {
                UserId = 1,
                ProviderId = 1,
                ServiceDate = DateTime.UtcNow.AddDays(-5),
                ClaimType = ClaimType.Medical,
                BilledAmount = 100.00m,
                Status = ClaimStatus.Approved,
                ClaimNumber = "CLM-2024-001",
                SubmittedDate = DateTime.UtcNow.AddDays(-5),
                CreatedAt = DateTime.UtcNow.AddDays(-5),
                UpdatedAt = DateTime.UtcNow.AddDays(-5)
            },
            new Claim
            {
                UserId = 1,
                ProviderId = 1,
                ServiceDate = DateTime.UtcNow.AddDays(-10),
                ClaimType = ClaimType.Prescription,
                BilledAmount = 50.00m,
                Status = ClaimStatus.Pending,
                ClaimNumber = "CLM-2024-002",
                SubmittedDate = DateTime.UtcNow.AddDays(-10),
                CreatedAt = DateTime.UtcNow.AddDays(-10),
                UpdatedAt = DateTime.UtcNow.AddDays(-10)
            },
            new Claim
            {
                UserId = 2, // Different user
                ProviderId = 1,
                ServiceDate = DateTime.UtcNow.AddDays(-3),
                ClaimType = ClaimType.Medical,
                BilledAmount = 200.00m,
                Status = ClaimStatus.Approved,
                ClaimNumber = "CLM-2024-003",
                SubmittedDate = DateTime.UtcNow.AddDays(-3),
                CreatedAt = DateTime.UtcNow.AddDays(-3),
                UpdatedAt = DateTime.UtcNow.AddDays(-3)
            }
        };

        _context.Claims.AddRange(claims);
        await _context.SaveChangesAsync();

        // Act
        var result = await _claimService.GetByUserIdAsync(1);

        // Assert
        result.Should().HaveCount(2); // Only claims for user 1
        result.Should().OnlyContain(c => c.UserId == 1);
        result.Should().BeInDescendingOrder(c => c.ServiceDate); // Ordered by service date
    }

    [Fact]
    public async Task GetByIdAsync_ExistingClaim_ReturnsClaim()
    {
        // Arrange
        var claim = new Claim
        {
            UserId = 1,
            ProviderId = 1,
            ServiceDate = DateTime.UtcNow.AddDays(-1),
            ClaimType = ClaimType.Medical,
            BilledAmount = 150.00m,
            Status = ClaimStatus.Pending,
            ClaimNumber = "CLM-2024-TEST",
            SubmittedDate = DateTime.UtcNow.AddDays(-1),
            CreatedAt = DateTime.UtcNow.AddDays(-1),
            UpdatedAt = DateTime.UtcNow.AddDays(-1)
        };

        _context.Claims.Add(claim);
        await _context.SaveChangesAsync();

        // Act
        var result = await _claimService.GetByIdAsync(claim.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Id.Should().Be(claim.Id);
        result.BilledAmount.Should().Be(claim.BilledAmount);
        result.ClaimNumber.Should().Be(claim.ClaimNumber);
        result.User.Should().NotBeNull(); // Should include user
        result.Provider.Should().NotBeNull(); // Should include provider
    }

    [Fact]
    public async Task GetByIdAsync_NonExistentClaim_ReturnsNull()
    {
        // Act
        var result = await _claimService.GetByIdAsync(999);

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task UpdateAsync_ExistingClaim_UpdatesClaimSuccessfully()
    {
        // Arrange
        var claim = new Claim
        {
            UserId = 1,
            ProviderId = 1,
            ServiceDate = DateTime.UtcNow.AddDays(-1),
            ClaimType = ClaimType.Medical,
            BilledAmount = 150.00m,
            Status = ClaimStatus.Pending,
            ClaimNumber = "CLM-2024-UPDATE",
            SubmittedDate = DateTime.UtcNow.AddDays(-1),
            CreatedAt = DateTime.UtcNow.AddDays(-1),
            UpdatedAt = DateTime.UtcNow.AddDays(-1)
        };

        _context.Claims.Add(claim);
        await _context.SaveChangesAsync();

        // Modify the claim
        claim.Status = ClaimStatus.Approved;
        claim.CoveredAmount = 120.00m;
        claim.PatientResponsibility = 30.00m;

        // Act
        var result = await _claimService.UpdateAsync(claim);

        // Assert
        result.Should().NotBeNull();
        result.Status.Should().Be(ClaimStatus.Approved);
        result.CoveredAmount.Should().Be(120.00m);
        result.PatientResponsibility.Should().Be(30.00m);
        result.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));

        // Verify changes were saved
        var updatedClaim = await _context.Claims.FindAsync(claim.Id);
        updatedClaim!.Status.Should().Be(ClaimStatus.Approved);
        updatedClaim.CoveredAmount.Should().Be(120.00m);
    }

    [Fact]
    public async Task DeleteAsync_ExistingClaim_DeletesClaimSuccessfully()
    {
        // Arrange
        var claim = new Claim
        {
            UserId = 1,
            ProviderId = 1,
            ServiceDate = DateTime.UtcNow.AddDays(-1),
            ClaimType = ClaimType.Medical,
            BilledAmount = 150.00m,
            Status = ClaimStatus.Pending,
            ClaimNumber = "CLM-2024-DELETE",
            SubmittedDate = DateTime.UtcNow.AddDays(-1),
            CreatedAt = DateTime.UtcNow.AddDays(-1),
            UpdatedAt = DateTime.UtcNow.AddDays(-1)
        };

        _context.Claims.Add(claim);
        await _context.SaveChangesAsync();

        // Act
        var result = await _claimService.DeleteAsync(claim.Id);

        // Assert
        result.Should().BeTrue();

        // Verify claim was deleted
        var deletedClaim = await _context.Claims.FindAsync(claim.Id);
        deletedClaim.Should().BeNull();
    }

    [Fact]
    public async Task DeleteAsync_NonExistentClaim_ReturnsFalse()
    {
        // Act
        var result = await _claimService.DeleteAsync(999);

        // Assert
        result.Should().BeFalse();
    }

    [Fact]
    public async Task GetRecentClaimsAsync_WithLimit_ReturnsLimitedClaims()
    {
        // Arrange
        var claims = new List<Claim>();
        for (int i = 1; i <= 15; i++)
        {
            claims.Add(new Claim
            {
                UserId = 1,
                ProviderId = 1,
                ServiceDate = DateTime.UtcNow.AddDays(-i),
                ClaimType = ClaimType.Medical,
                BilledAmount = 100.00m + i,
                Status = ClaimStatus.Approved,
                ClaimNumber = $"CLM-2024-{i:D3}",
                SubmittedDate = DateTime.UtcNow.AddDays(-i),
                CreatedAt = DateTime.UtcNow.AddDays(-i),
                UpdatedAt = DateTime.UtcNow.AddDays(-i)
            });
        }

        _context.Claims.AddRange(claims);
        await _context.SaveChangesAsync();

        // Act
        var result = await _claimService.GetRecentClaimsAsync(1, 5);

        // Assert
        result.Should().HaveCount(5);
        result.Should().BeInDescendingOrder(c => c.ServiceDate);
        result.First().ServiceDate.Should().BeCloseTo(DateTime.UtcNow.AddDays(-1), TimeSpan.FromHours(1));
    }

    [Fact]
    public async Task GetAllAsync_WithMultipleUsers_ReturnsAllClaims()
    {
        // Arrange
        var claims = new List<Claim>
        {
            new Claim
            {
                UserId = 1,
                ProviderId = 1,
                ServiceDate = DateTime.UtcNow.AddDays(-1),
                ClaimType = ClaimType.Medical,
                BilledAmount = 100.00m,
                Status = ClaimStatus.Approved,
                ClaimNumber = "CLM-2024-ALL1",
                SubmittedDate = DateTime.UtcNow.AddDays(-1),
                CreatedAt = DateTime.UtcNow.AddDays(-1),
                UpdatedAt = DateTime.UtcNow.AddDays(-1)
            },
            new Claim
            {
                UserId = 2,
                ProviderId = 1,
                ServiceDate = DateTime.UtcNow.AddDays(-2),
                ClaimType = ClaimType.Prescription,
                BilledAmount = 50.00m,
                Status = ClaimStatus.Pending,
                ClaimNumber = "CLM-2024-ALL2",
                SubmittedDate = DateTime.UtcNow.AddDays(-2),
                CreatedAt = DateTime.UtcNow.AddDays(-2),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            }
        };

        _context.Claims.AddRange(claims);
        await _context.SaveChangesAsync();

        // Act
        var result = await _claimService.GetAllAsync();

        // Assert
        result.Should().HaveCountGreaterOrEqualTo(2);
        result.Should().Contain(c => c.UserId == 1);
        result.Should().Contain(c => c.UserId == 2);
        result.Should().BeInDescendingOrder(c => c.ServiceDate);
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
