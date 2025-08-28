using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using FluentAssertions;
using MonasHealthCompany.API.Controllers;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Controllers;

public class AuthControllerTests
{
    private readonly Mock<IAuthService> _mockAuthService;
    private readonly AuthController _controller;

    public AuthControllerTests()
    {
        _mockAuthService = new Mock<IAuthService>();
        _controller = new AuthController(_mockAuthService.Object);
    }

    [Fact]
    public async Task Login_ValidCredentials_ReturnsOkWithToken()
    {
        // Arrange
        var request = new LoginRequest { Email = "test@example.com", Password = "password123" };
        var expectedToken = "test-jwt-token";
        var user = new User 
        { 
            Id = 1, 
            Email = "test@example.com", 
            FirstName = "John", 
            LastName = "Doe",
            Role = UserRole.Member,
            MemberId = "BKC123456789"
        };

        _mockAuthService.Setup(x => x.LoginAsync(request.Email, request.Password))
            .ReturnsAsync(expectedToken);
        _mockAuthService.Setup(x => x.GetUserByEmailAsync(request.Email))
            .ReturnsAsync(user);

        // Act
        var result = await _controller.Login(request);

        // Assert
        result.Should().BeOfType<OkObjectResult>();
        var okResult = (OkObjectResult)result;
        var response = okResult.Value as LoginResponse;
        response.Should().NotBeNull();
        response!.Token.Should().Be(expectedToken);
        response.User.Email.Should().Be(user.Email);
    }

    [Fact]
    public async Task Login_InvalidCredentials_ReturnsUnauthorized()
    {
        // Arrange
        var request = new LoginRequest { Email = "test@example.com", Password = "wrongpassword" };
        
        _mockAuthService.Setup(x => x.LoginAsync(request.Email, request.Password))
            .ThrowsAsync(new UnauthorizedAccessException("Invalid credentials"));

        // Act
        var result = await _controller.Login(request);

        // Assert
        result.Should().BeOfType<UnauthorizedObjectResult>();
    }
}