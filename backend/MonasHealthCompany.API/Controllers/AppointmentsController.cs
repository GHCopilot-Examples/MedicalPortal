using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MonasHealthCompany.API.Data;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppointmentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AppointmentsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAppointments()
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);
            var appointments = await _context.Appointments
                .Include(a => a.Provider)
                .Where(a => a.UserId == userId)
                .OrderBy(a => a.AppointmentDate)
                .ToListAsync();

            return Ok(appointments.Select(a => new AppointmentDto
            {
                Id = a.Id,
                AppointmentDate = a.AppointmentDate,
                DurationMinutes = a.DurationMinutes,
                AppointmentType = a.AppointmentType,
                Reason = a.Reason,
                Status = a.Status.ToString(),
                Notes = a.Notes,
                Provider = new ProviderSummaryDto
                {
                    Id = a.Provider.Id,
                    Name = a.Provider.Name,
                    Specialty = a.Provider.Specialty,
                    PracticeName = a.Provider.PracticeName
                }
            }));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost]
    public async Task<IActionResult> BookAppointment([FromBody] BookAppointmentRequest request)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            // Check if provider exists
            var provider = await _context.HealthcareProviders.FindAsync(request.ProviderId);
            if (provider == null)
                return BadRequest(new { message = "Provider not found" });

            // Check for conflicts (simple check - same provider, same date/time)
            var conflictingAppt = await _context.Appointments
                .Where(a => a.ProviderId == request.ProviderId &&
                           a.AppointmentDate == request.AppointmentDate &&
                           a.Status != AppointmentStatus.Cancelled)
                .FirstOrDefaultAsync();

            if (conflictingAppt != null)
                return BadRequest(new { message = "This time slot is not available" });

            var appointment = new Appointment
            {
                UserId = userId,
                ProviderId = request.ProviderId,
                AppointmentDate = request.AppointmentDate,
                DurationMinutes = request.DurationMinutes,
                AppointmentType = request.AppointmentType,
                Reason = request.Reason,
                Status = AppointmentStatus.Scheduled
            };

            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            // Reload with provider info
            await _context.Entry(appointment)
                .Reference(a => a.Provider)
                .LoadAsync();

            return Ok(new AppointmentDto
            {
                Id = appointment.Id,
                AppointmentDate = appointment.AppointmentDate,
                DurationMinutes = appointment.DurationMinutes,
                AppointmentType = appointment.AppointmentType,
                Reason = appointment.Reason,
                Status = appointment.Status.ToString(),
                Notes = appointment.Notes,
                Provider = new ProviderSummaryDto
                {
                    Id = appointment.Provider.Id,
                    Name = appointment.Provider.Name,
                    Specialty = appointment.Provider.Specialty,
                    PracticeName = appointment.Provider.PracticeName
                }
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> CancelAppointment(int id)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
                return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);

            var appointment = await _context.Appointments
                .Where(a => a.Id == id && a.UserId == userId)
                .FirstOrDefaultAsync();

            if (appointment == null)
                return NotFound();

            appointment.Status = AppointmentStatus.Cancelled;
            appointment.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Appointment cancelled successfully" });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}

public class AppointmentDto
{
    public int Id { get; set; }
    public DateTime AppointmentDate { get; set; }
    public int DurationMinutes { get; set; }
    public string? AppointmentType { get; set; }
    public string? Reason { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public ProviderSummaryDto Provider { get; set; } = null!;
}

public class BookAppointmentRequest
{
    public int ProviderId { get; set; }
    public DateTime AppointmentDate { get; set; }
    public int DurationMinutes { get; set; } = 30;
    public string? AppointmentType { get; set; }
    public string? Reason { get; set; }
}
