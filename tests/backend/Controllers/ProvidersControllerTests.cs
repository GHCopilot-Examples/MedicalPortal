using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using FluentAssertions;
using MonasHealthCompany.API.Controllers;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Controllers;

public class ProvidersControllerTests
{
    private readonly Mock<IProviderService> _mockProviderService;
    private readonly ProvidersController _controller;

    public ProvidersControllerTests()
    {
        _mockProviderService = new Mock<IProviderService>();
        _controller = new ProvidersController(_mockProviderService.Object);
    }

    [Fact]
    public async Task GetProviders_ReturnsListOfProviders()
    {
        // Arrange
        var expectedProviders = new List<HealthcareProvider>
        {
            new HealthcareProvider 
            { 
                Id = 1, 
                Name = "Dr. Smith", 
                Specialty = "Cardiology", 
                City = "Kansas City",
                State = "MO",
                NetworkStatus = NetworkStatus.InNetwork
            },
            new HealthcareProvider 
            { 
                Id = 2, 
                Name = "Dr. Johnson", 
                Specialty = "Dermatology", 
                City = "Overland Park",
                State = "KS",
                NetworkStatus = NetworkStatus.InNetwork
            }
        };

        _mockProviderService.Setup(x => x.GetAllAsync())
            .ReturnsAsync(expectedProviders);

        // Act
        var result = await _controller.GetProviders();

        // Assert
        result.Should().BeOfType<OkObjectResult>();
    }

    [Fact]
    public async Task GetProvider_ExistingId_ReturnsProvider()
    {
        // Arrange
        var providerId = 1;
        var expectedProvider = new HealthcareProvider
        {
            Id = providerId,
            Name = "Dr. Smith",
            Specialty = "Cardiology",
            City = "Kansas City",
            State = "MO",
            NetworkStatus = NetworkStatus.InNetwork,
            Phone = "816-555-0123"
        };

        _mockProviderService.Setup(x => x.GetByIdAsync(providerId))
            .ReturnsAsync(expectedProvider);

        // Act
        var result = await _controller.GetProvider(providerId);

        // Assert
        result.Should().BeOfType<OkObjectResult>();
    }

    [Fact]
    public async Task SearchProviders_BySpecialty_ReturnsFilteredProviders()
    {
        // Arrange
        var specialty = "Cardiology";
        var expectedProviders = new List<HealthcareProvider>
        {
            new HealthcareProvider 
            { 
                Id = 1, 
                Name = "Dr. Smith", 
                Specialty = specialty, 
                City = "Kansas City",
                State = "MO",
                NetworkStatus = NetworkStatus.InNetwork
            }
        };

        _mockProviderService.Setup(x => x.SearchAsync(specialty, null, null))
            .ReturnsAsync(expectedProviders);

        // Act
        var result = await _controller.SearchProviders(specialty);

        // Assert
        result.Should().BeOfType<OkObjectResult>();
    }
}