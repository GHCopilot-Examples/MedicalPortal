using Xunit;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Integration;

public class ProviderServiceIntegrationTests : DatabaseTestBase
{
    private ProviderService _providerService = null!;

    public override async Task InitializeAsync()
    {
        await base.InitializeAsync();
        
        // Context is now available
        _providerService = new ProviderService(Context);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProviders()
    {
        // Arrange
        await CreateTestProvider("Provider A");
        await CreateTestProvider("Provider B");

        // Act
        var result = await _providerService.GetAllAsync();

        // Assert
        result.Should().NotBeNull();
        result.Should().HaveCountGreaterThanOrEqualTo(2);
        result.Select(p => p.Name).Should().Contain(new[] { "Provider A", "Provider B" });
    }

    [Fact]
    public async Task GetByIdAsync_ExistingProvider_ReturnsProvider()
    {
        // Arrange
        var provider = await CreateTestProvider("Test Provider");

        // Act
        var result = await _providerService.GetByIdAsync(provider.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Id.Should().Be(provider.Id);
        result.Name.Should().Be("Test Provider");
    }

    [Fact]
    public async Task GetByIdAsync_NonExistentProvider_ReturnsNull()
    {
        // Arrange
        var nonExistentId = 999999;

        // Act
        var result = await _providerService.GetByIdAsync(nonExistentId);

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task SearchAsync_BySpecialty_ReturnsMatchingProviders()
    {
        // Arrange
        var randomNpi = new Random().Next(1000000000, 1999999999);
        var cardiologist = new HealthcareProvider
        {
            Npi = randomNpi.ToString(),
            Name = "Dr. Heart",
            Specialty = "Cardiology",
            City = "Test City",
            State = "TS",
            AcceptingPatients = true,
            Rating = 4.5m
        };
        Context.HealthcareProviders.Add(cardiologist);
        await Context.SaveChangesAsync();

        // Act
        var result = await _providerService.SearchAsync(specialty: "Cardiology");

        // Assert
        result.Should().NotBeNull();
        result.Should().Contain(p => p.Name == "Dr. Heart");
    }

    [Fact]
    public async Task SearchAsync_ByCity_ReturnsMatchingProviders()
    {
        // Arrange
        var randomNpi = new Random().Next(1000000000, 1999999999);
        var provider = new HealthcareProvider
        {
            Npi = randomNpi.ToString(),
            Name = "City Doctor",
            Specialty = "General Practice",
            City = "Boston",
            State = "MA",
            AcceptingPatients = true,
            Rating = 4.0m
        };
        Context.HealthcareProviders.Add(provider);
        await Context.SaveChangesAsync();

        // Act
        var result = await _providerService.SearchAsync(city: "Boston");

        // Assert
        result.Should().NotBeNull();
        result.Should().Contain(p => p.City == "Boston");
    }

    [Fact]
    public async Task SearchAsync_ByName_ReturnsMatchingProviders()
    {
        // Arrange
        var randomNpi = new Random().Next(1000000000, 1999999999);
        var provider = new HealthcareProvider
        {
            Npi = randomNpi.ToString(),
            Name = "Dr. Unique Name",
            Specialty = "General Practice",
            City = "Test City",
            State = "TS",
            AcceptingPatients = true,
            Rating = 4.2m
        };
        Context.HealthcareProviders.Add(provider);
        await Context.SaveChangesAsync();

        // Act
        var result = await _providerService.SearchAsync(name: "Unique");

        // Assert
        result.Should().NotBeNull();
        result.Should().Contain(p => p.Name.Contains("Unique"));
    }

    [Fact]
    public async Task CreateAsync_NewProvider_CreatesSuccessfully()
    {
        // Arrange
        var randomNpi = new Random().Next(1000000000, 1999999999);
        var timestamp = DateTime.UtcNow.Ticks.ToString().Substring(0, 10);
        var newProvider = new HealthcareProvider
        {
            Npi = randomNpi.ToString(),
            Name = $"New Provider {timestamp}",
            Specialty = "Pediatrics",
            Address = "456 New St",
            City = "New City",
            State = "NC",
            ZipCode = "54321",
            Phone = "555-0200",
            Rating = 4.8m,
            AcceptingPatients = true
        };

        // Act
        var result = await _providerService.CreateAsync(newProvider);

        // Assert
        result.Should().NotBeNull();
        result.Id.Should().BeGreaterThan(0);
        result.Name.Should().Be(newProvider.Name);
        result.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(5));
    }

    [Fact]
    public async Task UpdateAsync_ExistingProvider_UpdatesSuccessfully()
    {
        // Arrange
        var provider = await CreateTestProvider("Original Name");
        var createdAt = provider.CreatedAt;
        
        // Reload from database to get fresh entity
        provider = (await _providerService.GetByIdAsync(provider.Id))!;
        provider.Name = "Updated Name";
        provider.Rating = 5.0m;
        await Task.Delay(100); // Ensure timestamp difference

        // Act
        var result = await _providerService.UpdateAsync(provider);

        // Assert
        result.Should().NotBeNull();
        result.Name.Should().Be("Updated Name");
        result.Rating.Should().Be(5.0m);
        result.CreatedAt.Should().Be(createdAt);
    }

    [Fact]
    public async Task DeleteAsync_ExistingProvider_DeletesSuccessfully()
    {
        // Arrange
        var provider = await CreateTestProvider("To Delete");

        // Act
        var result = await _providerService.DeleteAsync(provider.Id);

        // Assert
        result.Should().BeTrue();
        var deletedProvider = await _providerService.GetByIdAsync(provider.Id);
        deletedProvider.Should().BeNull();
    }

    [Fact]
    public async Task DeleteAsync_NonExistentProvider_ReturnsFalse()
    {
        // Arrange
        var nonExistentId = 999999;

        // Act
        var result = await _providerService.DeleteAsync(nonExistentId);

        // Assert
        result.Should().BeFalse();
    }
}
