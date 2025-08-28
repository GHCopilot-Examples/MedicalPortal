using Xunit;
using Moq;
using Microsoft.EntityFrameworkCore;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;
using Microsoft.Extensions.Configuration;

namespace MonasHealthCompany.Tests.Services;

public class AuthServiceTests : IDisposable
{
    private readonly ApplicationDbContext _context;
    private readonly Mock<IConfiguration> _mockConfiguration;
    private readonly AuthService _authService;

    public AuthServiceTests()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        
        _context = new ApplicationDbContext(options);
        _mockConfiguration = new Mock<IConfiguration>();
        
        // Setup JWT configuration
        _mockConfiguration.Setup(x => x["Jwt:Key"]).Returns("test-key-with-at-least-32-characters-for-hmac-sha256");
        _mockConfiguration.Setup(x => x["Jwt:Issuer"]).Returns("TestIssuer");
        _mockConfiguration.Setup(x => x["Jwt:Audience"]).Returns("TestAudience");
        _mockConfiguration.Setup(x => x["Jwt:ExpireMinutes"]).Returns("60");
        
        _authService = new AuthService(_context, _mockConfiguration.Object);
    }

    [Fact]
    public async Task RegisterAsync_NewUser_CreatesUserSuccessfully()
    {
        // Arrange
        var user = new User
        {
            Email = "newuser@test.com",
            FirstName = "John",
            LastName = "Doe",
            Role = UserRole.Member
        };
        var password = "testpassword123";

        // Act
        var result = await _authService.RegisterAsync(user, password);

        // Assert
        result.Should().NotBeNull();
        result.Email.Should().Be(user.Email);
        result.PasswordHash.Should().NotBeNullOrEmpty();
        result.MemberId.Should().NotBeNullOrEmpty();
        result.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));

        // Verify user was saved to database
        var savedUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == user.Email);
        savedUser.Should().NotBeNull();
    }

    [Fact]
    public async Task RegisterAsync_DuplicateEmail_ThrowsInvalidOperationException()
    {
        // Arrange
        var existingUser = new User
        {
            Email = "existing@test.com",
            FirstName = "Jane",
            LastName = "Doe",
            PasswordHash = "hashedpassword",
            Role = UserRole.Member,
            MemberId = "BKC123456789",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        _context.Users.Add(existingUser);
        await _context.SaveChangesAsync();

        var newUser = new User
        {
            Email = "existing@test.com", // Same email
            FirstName = "John",
            LastName = "Smith",
            Role = UserRole.Member
        };

        // Act & Assert
        await FluentActions.Invoking(() => _authService.RegisterAsync(newUser, "password"))
            .Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("User with this email already exists");
    }

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsToken()
    {
        // Arrange
        var password = "testpassword123";
        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(password);
        
        var user = new User
        {
            Email = "test@login.com",
            FirstName = "Test",
            LastName = "User",
            PasswordHash = hashedPassword,
            Role = UserRole.Member,
            MemberId = "BKC987654321",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Act
        var token = await _authService.LoginAsync(user.Email, password);

        // Assert
        token.Should().NotBeNullOrEmpty();
    }

    [Fact]
    public async Task LoginAsync_InvalidPassword_ThrowsUnauthorizedAccessException()
    {
        // Arrange
        var user = new User
        {
            Email = "test@invalid.com",
            FirstName = "Test",
            LastName = "User",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("correctpassword"),
            Role = UserRole.Member,
            MemberId = "BKC111111111",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Act & Assert
        await FluentActions.Invoking(() => _authService.LoginAsync(user.Email, "wrongpassword"))
            .Should().ThrowAsync<UnauthorizedAccessException>()
            .WithMessage("Invalid email or password");
    }

    [Fact]
    public async Task LoginAsync_UserNotFound_ThrowsUnauthorizedAccessException()
    {
        // Act & Assert
        await FluentActions.Invoking(() => _authService.LoginAsync("nonexistent@test.com", "password"))
            .Should().ThrowAsync<UnauthorizedAccessException>()
            .WithMessage("Invalid email or password");
    }

    [Fact]
    public void GenerateJwtToken_ValidUser_ReturnsValidToken()
    {
        // Arrange
        var user = new User
        {
            Id = 1,
            Email = "test@jwt.com",
            FirstName = "Test",
            LastName = "User",
            Role = UserRole.Member,
            MemberId = "BKC123456789"
        };

        // Act
        var token = _authService.GenerateJwtToken(user);

        // Assert
        token.Should().NotBeNullOrEmpty();
        token.Split('.').Should().HaveCount(3); // JWT has 3 parts
    }

    [Fact]
    public void VerifyPassword_CorrectPassword_ReturnsTrue()
    {
        // Arrange
        var password = "testpassword";
        var hashedPassword = _authService.HashPassword(password);

        // Act
        var result = _authService.VerifyPassword(password, hashedPassword);

        // Assert
        result.Should().BeTrue();
    }

    [Fact]
    public void VerifyPassword_IncorrectPassword_ReturnsFalse()
    {
        // Arrange
        var password = "testpassword";
        var hashedPassword = _authService.HashPassword(password);

        // Act
        var result = _authService.VerifyPassword("wrongpassword", hashedPassword);

        // Assert
        result.Should().BeFalse();
    }

    [Fact]
    public void HashPassword_ValidPassword_ReturnsHashedPassword()
    {
        // Arrange
        var password = "testpassword";

        // Act
        var hashedPassword = _authService.HashPassword(password);

        // Assert
        hashedPassword.Should().NotBeNullOrEmpty();
        hashedPassword.Should().NotBe(password);
        hashedPassword.Length.Should().BeGreaterThan(50); // BCrypt hashes are typically 60 chars
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
