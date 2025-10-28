using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using MonasHealthCompany.API.Controllers;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.Tests.Controllers;

public class AppointmentsControllerTests : IDisposable
{
    private readonly ApplicationDbContext _context;
    private readonly AppointmentsController _controller;

    public AppointmentsControllerTests()
    {
        // Setup in-memory database
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _controller = new AppointmentsController(_context);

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

        // Seed test data
        SeedTestData();
    }

    private void SeedTestData()
    {
        var provider = new HealthcareProvider
        {
            Id = 1,
            Npi = "1234567890",
            Name = "Dr. Test Provider",
            Specialty = "Family Medicine",
            PracticeName = "Test Practice",
            NetworkStatus = NetworkStatus.InNetwork,
            AcceptingPatients = true
        };

        var appointment = new Appointment
        {
            Id = 1,
            UserId = 1,
            ProviderId = 1,
            AppointmentDate = DateTime.UtcNow.AddDays(7),
            DurationMinutes = 30,
            AppointmentType = "Annual Checkup",
            Reason = "Yearly physical",
            Status = AppointmentStatus.Scheduled,
            Provider = provider
        };

        _context.HealthcareProviders.Add(provider);
        _context.Appointments.Add(appointment);
        _context.SaveChanges();
    }

    [Fact]
    public async Task GetAppointments_ReturnsListOfAppointments()
    {
        // Act
        var result = await _controller.GetAppointments();

        // Assert
        result.Should().BeOfType<OkObjectResult>();
        var okResult = (OkObjectResult)result;
        okResult.Value.Should().NotBeNull();
    }

    [Fact]
    public async Task BookAppointment_ValidRequest_ReturnsOk()
    {
        // Arrange
        var request = new BookAppointmentRequest
        {
            ProviderId = 1,
            AppointmentDate = DateTime.UtcNow.AddDays(14),
            DurationMinutes = 30,
            AppointmentType = "Consultation",
            Reason = "Follow-up visit"
        };

        // Act
        var result = await _controller.BookAppointment(request);

        // Assert
        result.Should().BeOfType<OkObjectResult>();
        var okResult = (OkObjectResult)result;
        var appointment = okResult.Value as AppointmentDto;
        appointment.Should().NotBeNull();
        appointment!.AppointmentType.Should().Be("Consultation");
        appointment.DurationMinutes.Should().Be(30);
    }

    [Fact]
    public async Task BookAppointment_ProviderNotFound_ReturnsBadRequest()
    {
        // Arrange
        var request = new BookAppointmentRequest
        {
            ProviderId = 999, // Non-existent provider
            AppointmentDate = DateTime.UtcNow.AddDays(14),
            DurationMinutes = 30,
            AppointmentType = "Consultation",
            Reason = "Test"
        };

        // Act
        var result = await _controller.BookAppointment(request);

        // Assert
        result.Should().BeOfType<BadRequestObjectResult>();
    }

    [Fact]
    public async Task BookAppointment_ConflictingTimeSlot_ReturnsBadRequest()
    {
        // Arrange - Use same date/time as existing appointment
        var existingAppointment = await _context.Appointments.FirstAsync();
        var request = new BookAppointmentRequest
        {
            ProviderId = 1,
            AppointmentDate = existingAppointment.AppointmentDate,
            DurationMinutes = 30,
            AppointmentType = "Consultation",
            Reason = "Test"
        };

        // Act
        var result = await _controller.BookAppointment(request);

        // Assert
        result.Should().BeOfType<BadRequestObjectResult>();
        var badRequest = (BadRequestObjectResult)result;
        var errorMessage = badRequest.Value?.GetType().GetProperty("message")?.GetValue(badRequest.Value);
        errorMessage.Should().NotBeNull();
        errorMessage!.ToString().Should().Contain("not available");
    }

    [Fact]
    public async Task CancelAppointment_ExistingAppointment_ReturnsOk()
    {
        // Arrange
        var appointmentId = 1;

        // Act
        var result = await _controller.CancelAppointment(appointmentId);

        // Assert
        result.Should().BeOfType<OkObjectResult>();
        
        // Verify the appointment status was updated
        var appointment = await _context.Appointments.FindAsync(appointmentId);
        appointment.Should().NotBeNull();
        appointment!.Status.Should().Be(AppointmentStatus.Cancelled);
    }

    [Fact]
    public async Task CancelAppointment_NonExistentAppointment_ReturnsNotFound()
    {
        // Arrange
        var appointmentId = 999;

        // Act
        var result = await _controller.CancelAppointment(appointmentId);

        // Assert
        result.Should().BeOfType<NotFoundResult>();
    }

    [Fact]
    public async Task CancelAppointment_WrongUser_ReturnsNotFound()
    {
        // Arrange - Create appointment for different user
        var provider = await _context.HealthcareProviders.FirstAsync();
        var otherUserAppointment = new Appointment
        {
            UserId = 999, // Different user
            ProviderId = provider.Id,
            AppointmentDate = DateTime.UtcNow.AddDays(10),
            DurationMinutes = 30,
            Status = AppointmentStatus.Scheduled
        };
        _context.Appointments.Add(otherUserAppointment);
        await _context.SaveChangesAsync();

        // Act
        var result = await _controller.CancelAppointment(otherUserAppointment.Id);

        // Assert
        result.Should().BeOfType<NotFoundResult>();
    }

    public void Dispose()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}
