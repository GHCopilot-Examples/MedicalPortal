using Xunit;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;
using Microsoft.Extensions.Configuration;

namespace MonasHealthCompany.Tests.Integration;

public class AuthServiceIntegrationTests : DatabaseTestBase
{
    private readonly AuthService _authService;

    public AuthServiceIntegrationTests()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Key"] = "MonasHealth-Super-Secret-JWT-Key-2024-Demo-Application-For-Testing",
                ["Jwt:Issuer"] = "MonasHealthCompany.API",
                ["Jwt:Audience"] = "MonasHealthCompany.Frontend",
                ["Jwt:ExpireMinutes"] = "60"
            })
            .Build();

        _authService = new AuthService(Context, configuration);
    }

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsJwtToken()
    {
        // Arrange
        var user = await CreateTestUser("login@example.com");
        var password = "Password123!";

        // Act
        var token = await _authService.LoginAsync(user.Email, password);

        // Assert
        token.Should().NotBeNullOrEmpty();
        token.Split('.').Should().HaveCount(3); // JWT has 3 parts
    }

    [Fact]
    public async Task LoginAsync_InvalidPassword_ThrowsUnauthorizedException()
    {
        // Arrange
        var user = await CreateTestUser("invalid@example.com");
        var wrongPassword = "WrongPassword123!";

        // Act & Assert
        await Assert.ThrowsAsync<UnauthorizedAccessException>(
            async () => await _authService.LoginAsync(user.Email, wrongPassword));
    }

    [Fact]
    public async Task LoginAsync_NonExistentUser_ThrowsUnauthorizedException()
    {
        // Arrange
        var email = "nonexistent@example.com";
        var password = "Password123!";

        // Act & Assert
        await Assert.ThrowsAsync<UnauthorizedAccessException>(
            async () => await _authService.LoginAsync(email, password));
    }

    [Fact]
    public async Task RegisterAsync_NewUser_CreatesUserSuccessfully()
    {
        // Arrange
        var newUser = new User
        {
            Email = $"newuser{DateTime.UtcNow.Ticks}@example.com",
            FirstName = "New",
            LastName = "User",
            Role = UserRole.Member
        };
        var password = "Password123!";

        // Act
        var result = await _authService.RegisterAsync(newUser, password);

        // Assert
        result.Should().NotBeNull();
        result.Id.Should().BeGreaterThan(0);
        result.Email.Should().Be(newUser.Email);
        result.PasswordHash.Should().NotBeNullOrEmpty();
        result.MemberId.Should().NotBeNullOrEmpty();
        result.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(5));
    }

    [Fact]
    public async Task RegisterAsync_DuplicateEmail_ThrowsInvalidOperationException()
    {
        // Arrange
        var existingUser = await CreateTestUser("duplicate@example.com");
        var newUser = new User
        {
            Email = existingUser.Email,
            FirstName = "Duplicate",
            LastName = "User",
            Role = UserRole.Member
        };
        var password = "Password123!";

        // Act & Assert
        await Assert.ThrowsAsync<InvalidOperationException>(
            async () => await _authService.RegisterAsync(newUser, password));
    }

    [Fact]
    public async Task GetUserByEmailAsync_ExistingUser_ReturnsUser()
    {
        // Arrange
        var user = await CreateTestUser("getuser@example.com");

        // Act
        var result = await _authService.GetUserByEmailAsync(user.Email);

        // Assert
        result.Should().NotBeNull();
        result!.Email.Should().Be(user.Email);
        result.FirstName.Should().Be(user.FirstName);
    }

    [Fact]
    public async Task GetUserByEmailAsync_NonExistentUser_ReturnsNull()
    {
        // Arrange
        var email = "nonexistent@example.com";

        // Act
        var result = await _authService.GetUserByEmailAsync(email);

        // Assert
        result.Should().BeNull();
    }

}
