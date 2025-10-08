using Xunit;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Integration;

public class ClaimServiceIntegrationTests : DatabaseTestBase
{
    private ClaimService _claimService = null!;

    public override async Task InitializeAsync()
    {
        await base.InitializeAsync();
        
        // Context is now available
        _claimService = new ClaimService(Context);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllClaims()
    {
        // Arrange
        var user = await CreateTestUser("claims@example.com");
        await CreateTestClaim(user.Id);
        await CreateTestClaim(user.Id);

        // Act
        var result = await _claimService.GetAllAsync();

        // Assert
        result.Should().NotBeNull();
        result.Should().HaveCountGreaterThanOrEqualTo(2);
    }

    [Fact]
    public async Task GetByIdAsync_ExistingClaim_ReturnsClaim()
    {
        // Arrange
        var user = await CreateTestUser("claimbyid@example.com");
        var claim = await CreateTestClaim(user.Id);

        // Act
        var result = await _claimService.GetByIdAsync(claim.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Id.Should().Be(claim.Id);
        result.ClaimNumber.Should().Be(claim.ClaimNumber);
    }

    [Fact]
    public async Task GetByIdAsync_NonExistentClaim_ReturnsNull()
    {
        // Arrange
        var nonExistentId = 999999;

        // Act
        var result = await _claimService.GetByIdAsync(nonExistentId);

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task GetByUserIdAsync_ReturnUserClaims()
    {
        // Arrange
        var user1 = await CreateTestUser("user1@example.com");
        var user2 = await CreateTestUser("user2@example.com");
        await CreateTestClaim(user1.Id);
        await CreateTestClaim(user1.Id);
        await CreateTestClaim(user2.Id);

        // Act
        var result = await _claimService.GetByUserIdAsync(user1.Id);

        // Assert
        result.Should().NotBeNull();
        result.Should().HaveCountGreaterThanOrEqualTo(2);
        result.Should().OnlyContain(c => c.UserId == user1.Id);
    }

    [Fact]
    public async Task CreateAsync_NewClaim_CreatesSuccessfully()
    {
        // Arrange
        var user = await CreateTestUser("newclaim@example.com");
        var provider = await CreateTestProvider("Claim Test Provider");
        var newClaim = new Claim
        {
            ClaimNumber = $"NEW{DateTime.UtcNow.Ticks}",
            UserId = user.Id,
            ProviderId = provider.Id, // Use actual provider ID
            ServiceDate = DateTime.UtcNow.AddDays(-3),
            SubmittedDate = DateTime.UtcNow.AddDays(-1),
            BilledAmount = 250.00m,
            Status = ClaimStatus.Pending,
            ClaimType = ClaimType.Medical
        };

        // Act
        var result = await _claimService.CreateAsync(newClaim);

        // Assert
        result.Should().NotBeNull();
        result.Id.Should().BeGreaterThan(0);
        result.ClaimNumber.Should().Be(newClaim.ClaimNumber);
        result.BilledAmount.Should().Be(250.00m);
    }

    [Fact]
    public async Task UpdateAsync_ExistingClaim_UpdatesSuccessfully()
    {
        // Arrange
        var user = await CreateTestUser("updateclaim@example.com");
        var claim = await CreateTestClaim(user.Id);
        claim.Status = ClaimStatus.Approved;
        claim.BilledAmount = 300.00m;

        // Act
        var result = await _claimService.UpdateAsync(claim);

        // Assert
        result.Should().NotBeNull();
        result.Status.Should().Be(ClaimStatus.Approved);
        result.BilledAmount.Should().Be(300.00m);
    }

    [Fact]
    public async Task DeleteAsync_ExistingClaim_DeletesSuccessfully()
    {
        // Arrange
        var user = await CreateTestUser("deleteclaim@example.com");
        var claim = await CreateTestClaim(user.Id);

        // Act
        var result = await _claimService.DeleteAsync(claim.Id);

        // Assert
        result.Should().BeTrue();
        var deletedClaim = await _claimService.GetByIdAsync(claim.Id);
        deletedClaim.Should().BeNull();
    }

    [Fact]
    public async Task DeleteAsync_NonExistentClaim_ReturnsFalse()
    {
        // Arrange
        var nonExistentId = 999999;

        // Act
        var result = await _claimService.DeleteAsync(nonExistentId);

        // Assert
        result.Should().BeFalse();
    }
}
