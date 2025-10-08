using Microsoft.EntityFrameworkCore;
using Xunit;
using FluentAssertions;
using MonasHealthCompany.API.Services;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;
using BCrypt.Net;

namespace MonasHealthCompany.Tests.Services
{
    public class UserServiceTests : IDisposable
    {
        private readonly ApplicationDbContext _context;
        private readonly UserService _userService;

        public UserServiceTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDbContext(options);
            _userService = new UserService(_context);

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
                    Username = "johndoe",
                    Email = "john.doe@example.com",
                    PasswordHash = BCrypt.HashPassword("SecurePassword123!"),
                    FirstName = "John",
                    LastName = "Doe",
                    DateOfBirth = new DateTime(1985, 5, 15),
                    PhoneNumber = "(816) 555-0101",
                    Address = "123 Main St, Kansas City, MO 64111",
                    Role = UserRole.Member,
                    MemberId = "BKC123456789",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-30),
                    UpdatedAt = DateTime.UtcNow.AddDays(-5)
                },
                new User
                {
                    Id = 2,
                    Username = "janesmith",
                    Email = "jane.smith@example.com",
                    PasswordHash = BCrypt.HashPassword("AnotherPassword456!"),
                    FirstName = "Jane",
                    LastName = "Smith",
                    DateOfBirth = new DateTime(1990, 8, 22),
                    PhoneNumber = "(816) 555-0102",
                    Address = "456 Oak Ave, Kansas City, MO 64112",
                    Role = UserRole.Provider,
                    MemberId = "BKC987654321",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-60),
                    UpdatedAt = DateTime.UtcNow.AddDays(-10)
                },
                new User
                {
                    Id = 3,
                    Username = "adminuser",
                    Email = "admin@monashealth.com",
                    PasswordHash = BCrypt.HashPassword("AdminPassword789!"),
                    FirstName = "Admin",
                    LastName = "User",
                    DateOfBirth = new DateTime(1980, 1, 1),
                    PhoneNumber = "(816) 555-0103",
                    Address = "789 Admin Blvd, Kansas City, MO 64113",
                    Role = UserRole.Administrator,
                    MemberId = "BKC000000001",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-90),
                    UpdatedAt = DateTime.UtcNow.AddDays(-15)
                },
                new User
                {
                    Id = 4,
                    Username = "inactiveuser",
                    Email = "inactive@example.com",
                    PasswordHash = BCrypt.HashPassword("InactivePassword!"),
                    FirstName = "Inactive",
                    LastName = "User",
                    DateOfBirth = new DateTime(1995, 12, 31),
                    PhoneNumber = "(816) 555-0104",
                    Address = "999 Inactive St, Kansas City, MO 64114",
                    Role = UserRole.Member,
                    MemberId = "BKC111111111",
                    IsActive = false,
                    CreatedAt = DateTime.UtcNow.AddDays(-120),
                    UpdatedAt = DateTime.UtcNow.AddDays(-1)
                }
            };

            _context.Users.AddRange(users);
            _context.SaveChanges();
        }

        [Fact]
        public async Task GetAllUsersAsync_ReturnsAllUsers()
        {
            // Act
            var result = await _userService.GetAllUsersAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(4);
            result.Should().Contain(u => u.Username == "johndoe");
            result.Should().Contain(u => u.Username == "janesmith");
            result.Should().Contain(u => u.Username == "adminuser");
            result.Should().Contain(u => u.Username == "inactiveuser");
        }

        [Fact]
        public async Task GetActiveUsersAsync_ReturnsOnlyActiveUsers()
        {
            // Act
            var result = await _userService.GetActiveUsersAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(3);
            result.Should().OnlyContain(u => u.IsActive == true);
            result.Should().Contain(u => u.Username == "johndoe");
            result.Should().Contain(u => u.Username == "janesmith");
            result.Should().Contain(u => u.Username == "adminuser");
            result.Should().NotContain(u => u.Username == "inactiveuser");
        }

        [Fact]
        public async Task GetUserByIdAsync_ValidId_ReturnsUser()
        {
            // Arrange
            var userId = 1;

            // Act
            var result = await _userService.GetUserByIdAsync(userId);

            // Assert
            result.Should().NotBeNull();
            result!.Id.Should().Be(userId);
            result.Username.Should().Be("johndoe");
            result.Email.Should().Be("john.doe@example.com");
            result.FirstName.Should().Be("John");
            result.LastName.Should().Be("Doe");
            result.Role.Should().Be(UserRole.Member);
        }

        [Fact]
        public async Task GetUserByIdAsync_InvalidId_ReturnsNull()
        {
            // Arrange
            var invalidId = 999;

            // Act
            var result = await _userService.GetUserByIdAsync(invalidId);

            // Assert
            result.Should().BeNull();
        }

        [Fact]
        public async Task GetUserByEmailAsync_ValidEmail_ReturnsUser()
        {
            // Arrange
            var email = "jane.smith@example.com";

            // Act
            var result = await _userService.GetUserByEmailAsync(email);

            // Assert
            result.Should().NotBeNull();
            result!.Email.Should().Be(email);
            result.Username.Should().Be("janesmith");
            result.Role.Should().Be(UserRole.Provider);
        }

        [Fact]
        public async Task GetUserByEmailAsync_InvalidEmail_ReturnsNull()
        {
            // Arrange
            var invalidEmail = "nonexistent@example.com";

            // Act
            var result = await _userService.GetUserByEmailAsync(invalidEmail);

            // Assert
            result.Should().BeNull();
        }

        [Fact]
        public async Task GetUserByUsernameAsync_ValidUsername_ReturnsUser()
        {
            // Arrange
            var username = "adminuser";

            // Act
            var result = await _userService.GetUserByUsernameAsync(username);

            // Assert
            result.Should().NotBeNull();
            result!.Username.Should().Be(username);
            result.Email.Should().Be("admin@monashealth.com");
            result.Role.Should().Be(UserRole.Administrator);
        }

        [Fact]
        public async Task GetUserByUsernameAsync_InvalidUsername_ReturnsNull()
        {
            // Arrange
            var invalidUsername = "nonexistentuser";

            // Act
            var result = await _userService.GetUserByUsernameAsync(invalidUsername);

            // Assert
            result.Should().BeNull();
        }

        [Fact]
        public async Task GetUserByMemberIdAsync_ValidMemberId_ReturnsUser()
        {
            // Arrange
            var memberId = "BKC123456789";

            // Act
            var result = await _userService.GetUserByMemberIdAsync(memberId);

            // Assert
            result.Should().NotBeNull();
            result!.MemberId.Should().Be(memberId);
            result.Username.Should().Be("johndoe");
            result.Role.Should().Be(UserRole.Member);
        }

        [Fact]
        public async Task GetUserByMemberIdAsync_InvalidMemberId_ReturnsNull()
        {
            // Arrange
            var invalidMemberId = "BKC000000000";

            // Act
            var result = await _userService.GetUserByMemberIdAsync(invalidMemberId);

            // Assert
            result.Should().BeNull();
        }

        [Fact]
        public async Task CreateUserAsync_ValidUser_CreatesAndReturnsUser()
        {
            // Arrange
            var newUser = new User
            {
                Username = "newuser",
                Email = "new@example.com",
                PasswordHash = BCrypt.HashPassword("NewPassword123!"),
                FirstName = "New",
                LastName = "User",
                DateOfBirth = new DateTime(1992, 3, 10),
                PhoneNumber = "(816) 555-0199",
                Address = "999 New St, Kansas City, MO 64199",
                Role = UserRole.Member,
                MemberId = "BKC999999999"
            };

            // Act
            var result = await _userService.CreateUserAsync(newUser);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().BeGreaterThan(0);
            result.Username.Should().Be("newuser");
            result.Email.Should().Be("new@example.com");
            result.IsActive.Should().BeTrue();
            result.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
            result.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));

            // Verify in database
            var savedUser = await _context.Users.FindAsync(result.Id);
            savedUser.Should().NotBeNull();
            savedUser!.Username.Should().Be("newuser");
            savedUser.IsActive.Should().BeTrue();
        }

        [Fact]
        public async Task CreateUserAsync_NullUser_ThrowsArgumentNullException()
        {
            // Arrange
            User nullUser = null!;

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentNullException>(
                () => _userService.CreateUserAsync(nullUser));
        }

        [Fact]
        public async Task UpdateUserAsync_ValidUser_UpdatesUser()
        {
            // Arrange
            var existingUser = await _context.Users.FindAsync(1);
            existingUser!.FirstName = "Updated John";
            existingUser.LastName = "Updated Doe";
            existingUser.Email = "updated.john@example.com";
            existingUser.PhoneNumber = "(816) 555-9999";

            // Act
            var result = await _userService.UpdateUserAsync(existingUser);

            // Assert
            result.Should().NotBeNull();
            result.FirstName.Should().Be("Updated John");
            result.LastName.Should().Be("Updated Doe");
            result.Email.Should().Be("updated.john@example.com");
            result.PhoneNumber.Should().Be("(816) 555-9999");
            result.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));

            // Verify in database
            var updatedUser = await _context.Users.FindAsync(1);
            updatedUser!.FirstName.Should().Be("Updated John");
            updatedUser.Email.Should().Be("updated.john@example.com");
        }

        [Fact]
        public async Task UpdateUserAsync_NullUser_ThrowsArgumentNullException()
        {
            // Arrange
            User nullUser = null!;

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentNullException>(
                () => _userService.UpdateUserAsync(nullUser));
        }

        [Fact]
        public async Task UpdateUserAsync_NonExistentUser_ThrowsDbUpdateConcurrencyException()
        {
            // Arrange
            var nonExistentUser = new User
            {
                Id = 999,
                Username = "nonexistent",
                Email = "nonexistent@example.com",
                FirstName = "Non",
                LastName = "Existent",
                Role = UserRole.Member
            };

            // Act & Assert
            await Assert.ThrowsAsync<DbUpdateConcurrencyException>(
                () => _userService.UpdateUserAsync(nonExistentUser));
        }

        [Fact]
        public async Task DeleteUserAsync_ValidId_DeletesUser()
        {
            // Arrange
            var userId = 4; // Use inactive user for deletion
            var initialCount = await _context.Users.CountAsync();

            // Act
            var result = await _userService.DeleteUserAsync(userId);

            // Assert
            result.Should().BeTrue();

            // Verify deletion
            var deletedUser = await _context.Users.FindAsync(userId);
            deletedUser.Should().BeNull();

            var finalCount = await _context.Users.CountAsync();
            finalCount.Should().Be(initialCount - 1);
        }

        [Fact]
        public async Task DeleteUserAsync_InvalidId_ReturnsFalse()
        {
            // Arrange
            var invalidId = 999;
            var initialCount = await _context.Users.CountAsync();

            // Act
            var result = await _userService.DeleteUserAsync(invalidId);

            // Assert
            result.Should().BeFalse();

            // Verify no deletion occurred
            var finalCount = await _context.Users.CountAsync();
            finalCount.Should().Be(initialCount);
        }

        [Fact]
        public async Task DeactivateUserAsync_ValidId_DeactivatesUser()
        {
            // Arrange
            var userId = 1;

            // Act
            var result = await _userService.DeactivateUserAsync(userId);

            // Assert
            result.Should().BeTrue();

            // Verify deactivation
            var deactivatedUser = await _context.Users.FindAsync(userId);
            deactivatedUser!.IsActive.Should().BeFalse();
            deactivatedUser.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
        }

        [Fact]
        public async Task DeactivateUserAsync_InvalidId_ReturnsFalse()
        {
            // Arrange
            var invalidId = 999;

            // Act
            var result = await _userService.DeactivateUserAsync(invalidId);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task ActivateUserAsync_ValidId_ActivatesUser()
        {
            // Arrange
            var userId = 4; // Inactive user

            // Act
            var result = await _userService.ActivateUserAsync(userId);

            // Assert
            result.Should().BeTrue();

            // Verify activation
            var activatedUser = await _context.Users.FindAsync(userId);
            activatedUser!.IsActive.Should().BeTrue();
            activatedUser.UpdatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(10));
        }

        [Fact]
        public async Task ActivateUserAsync_InvalidId_ReturnsFalse()
        {
            // Arrange
            var invalidId = 999;

            // Act
            var result = await _userService.ActivateUserAsync(invalidId);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task ChangePasswordAsync_ValidUserAndPassword_ChangesPassword()
        {
            // Arrange
            var userId = 1;
            var oldPassword = "SecurePassword123!";
            var newPassword = "NewSecurePassword456!";

            // Act
            var result = await _userService.ChangePasswordAsync(userId, oldPassword, newPassword);

            // Assert
            result.Should().BeTrue();

            // Verify password was changed
            var user = await _context.Users.FindAsync(userId);
            user.Should().NotBeNull();
            BCrypt.Verify(newPassword, user!.PasswordHash).Should().BeTrue();
            BCrypt.Verify(oldPassword, user.PasswordHash).Should().BeFalse();
        }

        [Fact]
        public async Task ChangePasswordAsync_InvalidOldPassword_ReturnsFalse()
        {
            // Arrange
            var userId = 1;
            var wrongOldPassword = "WrongPassword123!";
            var newPassword = "NewSecurePassword456!";

            // Act
            var result = await _userService.ChangePasswordAsync(userId, wrongOldPassword, newPassword);

            // Assert
            result.Should().BeFalse();

            // Verify password was not changed
            var user = await _context.Users.FindAsync(userId);
            BCrypt.Verify("SecurePassword123!", user!.PasswordHash).Should().BeTrue();
        }

        [Fact]
        public async Task ChangePasswordAsync_InvalidUserId_ReturnsFalse()
        {
            // Arrange
            var invalidUserId = 999;
            var oldPassword = "SomePassword";
            var newPassword = "NewPassword";

            // Act
            var result = await _userService.ChangePasswordAsync(invalidUserId, oldPassword, newPassword);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task GetUsersByRoleAsync_ValidRole_ReturnsMatchingUsers()
        {
            // Arrange
            var role = UserRole.Member;

            // Act
            var result = await _userService.GetUsersByRoleAsync(role);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(2); // johndoe and inactiveuser
            result.Should().OnlyContain(u => u.Role == role);
            result.Should().Contain(u => u.Username == "johndoe");
            result.Should().Contain(u => u.Username == "inactiveuser");
        }

        [Fact]
        public async Task SearchUsersAsync_ByFirstName_ReturnsMatchingUsers()
        {
            // Arrange
            var searchTerm = "John";

            // Act
            var result = await _userService.SearchUsersAsync(searchTerm);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(1);
            result.First().FirstName.Should().Be("John");
            result.First().Username.Should().Be("johndoe");
        }

        [Fact]
        public async Task SearchUsersAsync_ByEmail_ReturnsMatchingUsers()
        {
            // Arrange
            var searchTerm = "admin@monashealth.com";

            // Act
            var result = await _userService.SearchUsersAsync(searchTerm);

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(1);
            result.First().Email.Should().Be("admin@monashealth.com");
            result.First().Username.Should().Be("adminuser");
        }

        [Fact]
        public async Task SearchUsersAsync_NoMatches_ReturnsEmptyList()
        {
            // Arrange
            var searchTerm = "NonExistentUser";

            // Act
            var result = await _userService.SearchUsersAsync(searchTerm);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeEmpty();
        }

        [Fact]
        public async Task ValidatePasswordAsync_ValidCredentials_ReturnsTrue()
        {
            // Arrange
            var userId = 1;
            var password = "SecurePassword123!";

            // Act
            var result = await _userService.ValidatePasswordAsync(userId, password);

            // Assert
            result.Should().BeTrue();
        }

        [Fact]
        public async Task ValidatePasswordAsync_InvalidPassword_ReturnsFalse()
        {
            // Arrange
            var userId = 1;
            var wrongPassword = "WrongPassword123!";

            // Act
            var result = await _userService.ValidatePasswordAsync(userId, wrongPassword);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task ValidatePasswordAsync_InvalidUserId_ReturnsFalse()
        {
            // Arrange
            var invalidUserId = 999;
            var password = "AnyPassword";

            // Act
            var result = await _userService.ValidatePasswordAsync(invalidUserId, password);

            // Assert
            result.Should().BeFalse();
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}
