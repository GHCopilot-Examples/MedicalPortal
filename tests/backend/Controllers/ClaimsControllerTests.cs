using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using FluentAssertions;
using MonasHealthCompany.API.Controllers;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace MonasHealthCompany.Tests.Controllers;

public class ClaimsControllerTests
{
    private readonly Mock<IClaimService> _mockClaimService;
    private readonly ClaimsController _controller;

    public ClaimsControllerTests()
    {
        _mockClaimService = new Mock<IClaimService>();
        _controller = new ClaimsController(_mockClaimService.Object);
        
        // Setup user context for authorization
        var claims = new List<System.Security.Claims.Claim>
        {
            new(ClaimTypes.NameIdentifier, "1")
        };
        var identity = new ClaimsIdentity(claims, "Test");
        var principal = new ClaimsPrincipal(identity);
        _controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext { User = principal }
        };
    }

    [Fact]
    public async Task GetClaims_ReturnsListOfClaims()
    {
        // Arrange
        var expectedClaims = new List<MonasHealthCompany.API.Models.Claim>
        {
            new() { Id = 1, ClaimNumber = "CL001", Status = ClaimStatus.Pending, BilledAmount = 150.00m },
            new() { Id = 2, ClaimNumber = "CL002", Status = ClaimStatus.Approved, BilledAmount = 275.50m }
        };

        _mockClaimService.Setup(x => x.GetByUserIdAsync(1))
            .ReturnsAsync(expectedClaims);

        // Act
        var result = await _controller.GetClaims();

        // Assert
        result.Should().BeOfType<OkObjectResult>();
    }

    [Fact]
    public async Task GetClaim_ExistingId_ReturnsClaim()
    {
        // Arrange
        var claimId = 1;
        var expectedClaim = new MonasHealthCompany.API.Models.Claim
        { 
            Id = claimId,
            UserId = 1, // Important: must match the authenticated user ID
            ClaimNumber = "CL001", 
            Status = ClaimStatus.Approved, 
            BilledAmount = 150.00m,
            ServiceDate = DateTime.Now.AddDays(-30)
        };

        _mockClaimService.Setup(x => x.GetByIdAsync(claimId))
            .ReturnsAsync(expectedClaim);

        // Act
        var result = await _controller.GetClaim(claimId);

        // Assert
        result.Should().BeOfType<OkObjectResult>();
    }

    [Fact]
    public async Task GetClaim_NonExistentId_ReturnsNotFound()
    {
        // Arrange
        var claimId = 999;
        _mockClaimService.Setup(x => x.GetByIdAsync(claimId))
            .ReturnsAsync((MonasHealthCompany.API.Models.Claim?)null);

        // Act
        var result = await _controller.GetClaim(claimId);

        // Assert
        result.Should().BeOfType<NotFoundResult>();
    }
}
