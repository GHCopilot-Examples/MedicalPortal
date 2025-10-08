using Microsoft.EntityFrameworkCore;
using Xunit;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Services
{
    public class ProviderServiceTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly ProviderService _providerService;

        public ProviderServiceTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _providerService = new ProviderService(_context);

            // Seed test data
            SeedTestData();
        }

        private void SeedTestData()
        {
            var providers = new List<HealthcareProvider>
            {
                new HealthcareProvider
                {
                    Id = 1,
                    Name = "Blue Cross Medical Center",
                    Address = "123 Healthcare Blvd, Kansas City, MO 64111",
                    PhoneNumber = "(816) 555-0100",
                    Email = "info@bluemedical.com",
                    Specialty = "Family Medicine",
                    IsActive = true,
                    NetworkTier = "Tier 1",
                    AcceptsInsurance = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-30),
                    UpdatedAt = DateTime.UtcNow.AddDays(-5)
                },
                new HealthcareProvider
                {
                    Id = 2,
                    Name = "KC Heart Specialists",
                    Address = "456 Cardiology Way, Kansas City, MO 64112",
                    PhoneNumber = "(816) 555-0200",
                    Email = "appointments@kcheartspec.com",
                    Specialty = "Cardiology",
                    IsActive = true,
                    NetworkTier = "Tier 2",
                    AcceptsInsurance = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-60),
                    UpdatedAt = DateTime.UtcNow.AddDays(-10)
                },
                new HealthcareProvider
                {
                    Id = 3,
                    Name = "Inactive Provider",
                    Address = "789 Closed St, Kansas City, MO 64113",
                    PhoneNumber = "(816) 555-0300",
                    Email = "inactive@provider.com",
                    Specialty = "General Practice",
                    IsActive = false,
                    NetworkTier = "Out-of-Network",
                    AcceptsInsurance = false,
                    CreatedAt = DateTime.UtcNow.AddDays(-90),
                    UpdatedAt = DateTime.UtcNow.AddDays(-1)
                }
            };

            _context.HealthcareProviders.AddRange(providers);
            _context.SaveChanges();
        }

        [Fact]
        public async Task GetAllProvidersAsync_ReturnsAllProviders()
        {
            // Act
            var result = await _providerService.GetAllProvidersAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(3);
            result.Should().Contain(p => p.Name == "Blue Cross Medical Center");
            result.Should().Contain(p => p.Name == "KC Heart Specialists");
            result.Should().Contain(p => p.Name == "Inactive Provider");
        }

        [Fact]
        public async Task GetActiveProvidersAsync_ReturnsOnlyActiveProviders()
        {
            // Act
            var result = await _providerService.GetActiveProvidersAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(2);
            result.Should().OnlyContain(p => p.IsActive == true);
            result.Should().Contain(p => p.Name == "Blue Cross Medical Center");
            result.Should().Contain(p => p.Name == "KC Heart Specialists");
            result.Should().NotContain(p => p.Name == "Inactive Provider");
        }

        [Fact]
        public async Task GetProviderByIdAsync_ValidId_ReturnsProvider()
        {
            // Arrange
            var providerId = 1;

            // Act
            var result = await _providerService.GetProviderByIdAsync(providerId);

            // Assert
            result.Should().NotBeNull();
            result!.Id.Should().Be(providerId);
            result.Name.Should().Be("Blue Cross Medical Center");
            result.Specialty.Should().Be("Family Medicine");
            result.IsActive.Should().BeTrue();
        }

        [Fact]
        public async Task GetProviderByIdAsync_InvalidId_ReturnsNull()
        {
            // Arrange
            var invalidId = 999;

            // Act
            var result = await _providerService.GetProviderByIdAsync(invalidId);

            // Assert
            result.Should().BeNull();
        }

        [Fact]
        public async Task GetProvidersBySpecialtyAsync_ValidSpecialty_ReturnsMatchingProviders()
        {
            // Arrange
            var specialty = "Cardiology";

            // Act
            var result = await _providerService.GetProvidersBySpecialtyAsync(specialty);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(1);
            result.First().Specialty.Should().Be(specialty);
            result.First().Name.Should().Be("KC Heart Specialists");
        }

        [Fact]
        public async Task GetProvidersBySpecialtyAsync_NonExistentSpecialty_ReturnsEmptyList()
        {
            // Arrange
            var specialty = "Dermatology";

            // Act
            var result = await _providerService.GetProvidersBySpecialtyAsync(specialty);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeEmpty();
        }

        [Fact]
        public async Task CreateProviderAsync_ValidProvider_CreatesAndReturnsProvider()
        {
            // Arrange
            var newProvider = new HealthcareProvider
            {
                Name = "New Medical Practice",
                Address = "999 New Street, Kansas City, MO 64114",
                PhoneNumber = "(816) 555-0999",
                Email = "info@newmedical.com",
                Specialty = "Orthopedics",
                IsActive = true,
                NetworkTier = "Tier 1",
                AcceptsInsurance = true
            };

            // Act
            var result = await _providerService.CreateProviderAsync(newProvider);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().BeGreaterThan(0);
            result.Name.Should().Be("New Medical Practice");
            result.Specialty.Should().Be("Orthopedics");
            result.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
            result.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));

            // Verify in database
            var savedProvider = await _context.HealthcareProviders.FindAsync(result.Id);
            savedProvider.Should().NotBeNull();
            savedProvider!.Name.Should().Be("New Medical Practice");
        }

        [Fact]
        public async Task CreateProviderAsync_NullProvider_ThrowsArgumentNullException()
        {
            // Arrange
            HealthcareProvider nullProvider = null!;

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentNullException>(
                () => _providerService.CreateProviderAsync(nullProvider));
        }

        [Fact]
        public async Task UpdateProviderAsync_ValidProvider_UpdatesProvider()
        {
            // Arrange
            var existingProvider = await _context.HealthcareProviders.FindAsync(1);
            existingProvider!.Name = "Updated Medical Center";
            existingProvider.Specialty = "Updated Specialty";
            existingProvider.NetworkTier = "Tier 3";

            // Act
            var result = await _providerService.UpdateProviderAsync(existingProvider);

            // Assert
            result.Should().NotBeNull();
            result.Name.Should().Be("Updated Medical Center");
            result.Specialty.Should().Be("Updated Specialty");
            result.NetworkTier.Should().Be("Tier 3");
            result.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));

            // Verify in database
            var updatedProvider = await _context.HealthcareProviders.FindAsync(1);
            updatedProvider!.Name.Should().Be("Updated Medical Center");
            updatedProvider.Specialty.Should().Be("Updated Specialty");
        }

        [Fact]
        public async Task UpdateProviderAsync_NullProvider_ThrowsArgumentNullException()
        {
            // Arrange
            HealthcareProvider nullProvider = null!;

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentNullException>(
                () => _providerService.UpdateProviderAsync(nullProvider));
        }

        [Fact]
        public async Task UpdateProviderAsync_NonExistentProvider_ThrowsDbUpdateConcurrencyException()
        {
            // Arrange
            var nonExistentProvider = new HealthcareProvider
            {
                Id = 999,
                Name = "Non-existent Provider",
                Address = "123 Fake St",
                PhoneNumber = "(555) 000-0000",
                Email = "fake@provider.com",
                Specialty = "Fake Specialty",
                IsActive = true
            };

            // Act & Assert
            await Assert.ThrowsAsync<DbUpdateConcurrencyException>(
                () => _providerService.UpdateProviderAsync(nonExistentProvider));
        }

        [Fact]
        public async Task DeleteProviderAsync_ValidId_DeletesProvider()
        {
            // Arrange
            var providerId = 3; // Use inactive provider for deletion
            var initialCount = await _context.HealthcareProviders.CountAsync();

            // Act
            var result = await _providerService.DeleteProviderAsync(providerId);

            // Assert
            result.Should().BeTrue();

            // Verify deletion
            var deletedProvider = await _context.HealthcareProviders.FindAsync(providerId);
            deletedProvider.Should().BeNull();

            var finalCount = await _context.HealthcareProviders.CountAsync();
            finalCount.Should().Be(initialCount - 1);
        }

        [Fact]
        public async Task DeleteProviderAsync_InvalidId_ReturnsFalse()
        {
            // Arrange
            var invalidId = 999;
            var initialCount = await _context.HealthcareProviders.CountAsync();

            // Act
            var result = await _providerService.DeleteProviderAsync(invalidId);

            // Assert
            result.Should().BeFalse();

            // Verify no deletion occurred
            var finalCount = await _context.HealthcareProviders.CountAsync();
            finalCount.Should().Be(initialCount);
        }

        [Fact]
        public async Task DeactivateProviderAsync_ValidId_DeactivatesProvider()
        {
            // Arrange
            var providerId = 1;

            // Act
            var result = await _providerService.DeactivateProviderAsync(providerId);

            // Assert
            result.Should().BeTrue();

            // Verify deactivation
            var deactivatedProvider = await _context.HealthcareProviders.FindAsync(providerId);
            deactivatedProvider!.IsActive.Should().BeFalse();
            deactivatedProvider.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
        }

        [Fact]
        public async Task DeactivateProviderAsync_InvalidId_ReturnsFalse()
        {
            // Arrange
            var invalidId = 999;

            // Act
            var result = await _providerService.DeactivateProviderAsync(invalidId);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task ActivateProviderAsync_ValidId_ActivatesProvider()
        {
            // Arrange
            var providerId = 3; // Inactive provider

            // Act
            var result = await _providerService.ActivateProviderAsync(providerId);

            // Assert
            result.Should().BeTrue();

            // Verify activation
            var activatedProvider = await _context.HealthcareProviders.FindAsync(providerId);
            activatedProvider!.IsActive.Should().BeTrue();
            activatedProvider.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
        }

        [Fact]
        public async Task ActivateProviderAsync_InvalidId_ReturnsFalse()
        {
            // Arrange
            var invalidId = 999;

            // Act
            var result = await _providerService.ActivateProviderAsync(invalidId);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task SearchProvidersAsync_ByName_ReturnsMatchingProviders()
        {
            // Arrange
            var searchTerm = "Blue Cross";

            // Act
            var result = await _providerService.SearchProvidersAsync(searchTerm);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(1);
            result.First().Name.Should().Contain("Blue Cross");
        }

        [Fact]
        public async Task SearchProvidersAsync_BySpecialty_ReturnsMatchingProviders()
        {
            // Arrange
            var searchTerm = "Cardiology";

            // Act
            var result = await _providerService.SearchProvidersAsync(searchTerm);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(1);
            result.First().Specialty.Should().Be("Cardiology");
        }

        [Fact]
        public async Task SearchProvidersAsync_NoMatches_ReturnsEmptyList()
        {
            // Arrange
            var searchTerm = "NonExistentProvider";

            // Act
            var result = await _providerService.SearchProvidersAsync(searchTerm);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeEmpty();
        }

        [Fact]
        public async Task GetProvidersByNetworkTierAsync_ValidTier_ReturnsMatchingProviders()
        {
            // Arrange
            var networkTier = "Tier 1";

            // Act
            var result = await _providerService.GetProvidersByNetworkTierAsync(networkTier);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(1);
            result.First().NetworkTier.Should().Be(networkTier);
            result.First().Name.Should().Be("Blue Cross Medical Center");
        }

        [Fact]
        public async Task GetProvidersByNetworkTierAsync_InvalidTier_ReturnsEmptyList()
        {
            // Arrange
            var networkTier = "NonExistentTier";

            // Act
            var result = await _providerService.GetProvidersByNetworkTierAsync(networkTier);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeEmpty();
        }

        [Fact]
        public async Task GetProvidersAcceptingInsuranceAsync_ReturnsOnlyInsuranceAcceptingProviders()
        {
            // Act
            var result = await _providerService.GetProvidersAcceptingInsuranceAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(2);
            result.Should().OnlyContain(p => p.AcceptsInsurance == true);
            result.Should().Contain(p => p.Name == "Blue Cross Medical Center");
            result.Should().Contain(p => p.Name == "KC Heart Specialists");
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}
