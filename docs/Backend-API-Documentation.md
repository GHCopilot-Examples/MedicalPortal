# Backend API Documentation

## Overview
The backend is built with C# .NET 9 Web API and Entity Framework Core, providing RESTful endpoints for the healthcare portal. It includes JWT authentication, comprehensive data models, and business logic services.

## Architecture

### Project Structure
```
backend/BlueKC.API/
├── Controllers/          # API endpoint controllers
├── Services/             # Business logic services
├── Models/              # Data models and entities
├── Data/                # Database context and configuration
└── Program.cs           # Application configuration
```

### Technology Stack
- **Framework**: .NET 9 Web API
- **ORM**: Entity Framework Core
- **Database**: MySQL 8.0
- **Authentication**: JWT Bearer tokens
- **Documentation**: Swagger/OpenAPI

---

## Authentication System

### JWT Token Configuration
```csharp
// Program.cs - JWT Configuration
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = false,
            ValidateAudience = false,
            ClockSkew = TimeSpan.Zero
        };
    });
```

### AuthController (`Controllers/AuthController.cs`)

#### Login Endpoint
```csharp
[HttpPost("login")]
public async Task<IActionResult> Login([FromBody] LoginRequest request)
{
    try
    {
        var token = await _authService.LoginAsync(request.Email, request.Password);
        var user = await _authService.GetUserByEmailAsync(request.Email);
        
        return Ok(new LoginResponse 
        { 
            Token = token, 
            User = new UserDto
            {
                Id = user!.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                MemberId = user.MemberId,
                Role = user.Role.ToString()
            }
        });
    }
    catch (UnauthorizedAccessException ex)
    {
        return Unauthorized(new { message = ex.Message });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request Format:**
```json
POST /api/auth/login
Content-Type: application/json

{
  "email": "john.doe@email.com",
  "password": "Password123!"
}
```

**Response Format:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "john.doe@email.com",
    "firstName": "John",
    "lastName": "Doe",
    "memberId": "BKC-2024-001",
    "role": "Member"
  }
}
```

#### Registration Endpoint
```csharp
[HttpPost("register")]
public async Task<IActionResult> Register([FromBody] RegisterRequest request)
{
    try
    {
        var user = new User
        {
            Email = request.Email,
            FirstName = request.FirstName,
            LastName = request.LastName,
            Phone = request.Phone,
            DateOfBirth = request.DateOfBirth,
            Address = request.Address,
            Role = UserRole.Member
        };

        var createdUser = await _authService.RegisterAsync(user, request.Password);
        var token = _authService.GenerateJwtToken(createdUser);

        return Ok(new LoginResponse 
        { 
            Token = token, 
            User = new UserDto
            {
                Id = createdUser.Id,
                Email = createdUser.Email,
                FirstName = createdUser.FirstName,
                LastName = createdUser.LastName,
                MemberId = createdUser.MemberId,
                Role = createdUser.Role.ToString()
            }
        });
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request Format:**
```json
POST /api/auth/register
Content-Type: application/json

{
  "email": "jane.doe@email.com",
  "password": "Password123!",
  "firstName": "Jane",
  "lastName": "Doe",
  "phone": "555-0123",
  "dateOfBirth": "1990-01-15",
  "address": "123 Main St, Kansas City, MO"
}
```

#### Data Transfer Objects
```csharp
public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RegisterRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Address { get; set; }
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public UserDto User { get; set; } = null!;
}

public class UserDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? MemberId { get; set; }
    public string Role { get; set; } = string.Empty;
}
```

---

## Claims Management API

### ClaimsController (`Controllers/ClaimsController.cs`)

#### Get User Claims
```csharp
[HttpGet]
[Authorize]
public async Task<IActionResult> GetClaims()
{
    try
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            return Unauthorized();

        var userId = int.Parse(userIdClaim.Value);
        var claims = await _claimService.GetByUserIdAsync(userId);
        
        return Ok(claims.Select(c => new ClaimDto
        {
            Id = c.Id,
            ClaimNumber = c.ClaimNumber,
            ServiceDate = c.ServiceDate,
            ClaimType = c.ClaimType.ToString(),
            ProviderName = c.Provider?.Name,
            BilledAmount = c.BilledAmount,
            CoveredAmount = c.CoveredAmount,
            PatientResponsibility = c.PatientResponsibility,
            Status = c.Status.ToString(),
            StatusReason = c.StatusReason,
            ProcessedDate = c.ProcessedDate
        }));
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request:**
```http
GET /api/claims
Authorization: Bearer {jwt_token}
```

**Response:**
```json
[
  {
    "id": 1,
    "claimNumber": "CLM-20241201-1234",
    "serviceDate": "2024-11-15T00:00:00",
    "claimType": "Medical",
    "providerName": "Dr. Sarah Johnson",
    "billedAmount": 350.00,
    "coveredAmount": 280.00,
    "patientResponsibility": 70.00,
    "status": "Approved",
    "statusReason": "Claim processed successfully",
    "processedDate": "2024-11-20T10:30:00"
  }
]
```

#### Submit New Claim
```csharp
[HttpPost]
[Authorize]
public async Task<IActionResult> SubmitClaim([FromBody] SubmitClaimRequest request)
{
    try
    {
        // Validate the request
        if (request == null)
            return BadRequest(new { message = "Request cannot be null" });

        if (string.IsNullOrEmpty(request.ClaimType))
            return BadRequest(new { message = "Claim type is required" });

        if (request.BilledAmount <= 0)
            return BadRequest(new { message = "Billed amount must be greater than 0" });

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            return Unauthorized();

        var userId = int.Parse(userIdClaim.Value);

        // Validate claim type enum
        if (!Enum.TryParse<BlueKC.API.Models.ClaimType>(request.ClaimType, out var claimType))
            return BadRequest(new { message = $"Invalid claim type: {request.ClaimType}" });

        // Generate a unique claim number
        var claimNumber = $"CLM-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}";

        var claim = new BlueKC.API.Models.Claim
        {
            ClaimNumber = claimNumber,
            UserId = userId,
            ProviderId = request.ProviderId,
            ServiceDate = request.ServiceDate,
            ClaimType = claimType,
            DiagnosisCode = request.DiagnosisCode,
            ProcedureCode = request.ProcedureCode,
            BilledAmount = request.BilledAmount,
            Status = BlueKC.API.Models.ClaimStatus.Pending,
            StatusReason = request.Description
        };

        var result = await _claimService.CreateAsync(claim);
        
        return Ok(new ClaimDto
        {
            Id = result.Id,
            ClaimNumber = result.ClaimNumber,
            ServiceDate = result.ServiceDate,
            ClaimType = result.ClaimType.ToString(),
            ProviderName = result.Provider?.Name,
            BilledAmount = result.BilledAmount,
            CoveredAmount = result.CoveredAmount,
            PatientResponsibility = result.PatientResponsibility,
            Status = result.Status.ToString(),
            StatusReason = result.StatusReason,
            ProcessedDate = result.ProcessedDate
        });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request:**
```json
POST /api/claims
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "providerId": 1,
  "serviceDate": "2024-12-01",
  "claimType": "Medical",
  "diagnosisCode": "Z00.00",
  "procedureCode": "99213",
  "billedAmount": 275.50,
  "description": "Annual physical examination"
}
```

#### Get Claim Details
```csharp
[HttpGet("{id}")]
[Authorize]
public async Task<IActionResult> GetClaim(int id)
{
    try
    {
        var claim = await _claimService.GetByIdAsync(id);
        if (claim == null)
            return NotFound();

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || claim.UserId != int.Parse(userIdClaim.Value))
            return Forbid();

        return Ok(new ClaimDetailDto
        {
            Id = claim.Id,
            ClaimNumber = claim.ClaimNumber,
            ServiceDate = claim.ServiceDate,
            SubmittedDate = claim.SubmittedDate,
            ClaimType = claim.ClaimType.ToString(),
            DiagnosisCode = claim.DiagnosisCode,
            ProcedureCode = claim.ProcedureCode,
            BilledAmount = claim.BilledAmount,
            CoveredAmount = claim.CoveredAmount,
            PatientResponsibility = claim.PatientResponsibility,
            Status = claim.Status.ToString(),
            StatusReason = claim.StatusReason,
            ProcessedDate = claim.ProcessedDate,
            Provider = claim.Provider != null ? new ProviderSummaryDto
            {
                Id = claim.Provider.Id,
                Name = claim.Provider.Name,
                Specialty = claim.Provider.Specialty,
                PracticeName = claim.Provider.PracticeName
            } : null
        });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

#### Get Recent Claims
```csharp
[HttpGet("recent")]
[Authorize]
public async Task<IActionResult> GetRecentClaims([FromQuery] int count = 5)
{
    try
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            return Unauthorized();

        var userId = int.Parse(userIdClaim.Value);
        var claims = await _claimService.GetRecentClaimsAsync(userId, count);
        
        return Ok(claims.Select(c => new ClaimDto
        {
            Id = c.Id,
            ClaimNumber = c.ClaimNumber,
            ServiceDate = c.ServiceDate,
            ClaimType = c.ClaimType.ToString(),
            ProviderName = c.Provider?.Name,
            BilledAmount = c.BilledAmount,
            CoveredAmount = c.CoveredAmount,
            PatientResponsibility = c.PatientResponsibility,
            Status = c.Status.ToString(),
            StatusReason = c.StatusReason,
            ProcessedDate = c.ProcessedDate
        }));
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request:**
```http
GET /api/claims/recent?count=10
Authorization: Bearer {jwt_token}
```

#### Demo Endpoint (Public)
```csharp
[HttpGet("demo")]
[AllowAnonymous]
public async Task<IActionResult> GetAllClaimsDemo()
{
    try
    {
        var claims = await _claimService.GetAllAsync();
        
        return Ok(claims.Select(c => new ClaimDto
        {
            Id = c.Id,
            ClaimNumber = c.ClaimNumber,
            ServiceDate = c.ServiceDate,
            ClaimType = c.ClaimType.ToString(),
            ProviderName = c.Provider?.Name,
            BilledAmount = c.BilledAmount,
            CoveredAmount = c.CoveredAmount,
            PatientResponsibility = c.PatientResponsibility,
            Status = c.Status.ToString(),
            StatusReason = c.StatusReason,
            ProcessedDate = c.ProcessedDate
        }));
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

#### Data Models
```csharp
public class SubmitClaimRequest
{
    public int? ProviderId { get; set; }
    public DateTime ServiceDate { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string? DiagnosisCode { get; set; }
    public string? ProcedureCode { get; set; }
    public decimal BilledAmount { get; set; }
    public string? Description { get; set; }
}

public class ClaimDto
{
    public int Id { get; set; }
    public string ClaimNumber { get; set; } = string.Empty;
    public DateTime ServiceDate { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string? ProviderName { get; set; }
    public decimal BilledAmount { get; set; }
    public decimal? CoveredAmount { get; set; }
    public decimal? PatientResponsibility { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? StatusReason { get; set; }
    public DateTime? ProcessedDate { get; set; }
}

public class ClaimDetailDto : ClaimDto
{
    public DateTime SubmittedDate { get; set; }
    public string? DiagnosisCode { get; set; }
    public string? ProcedureCode { get; set; }
    public ProviderSummaryDto? Provider { get; set; }
}
```

---

## Providers API

### ProvidersController (`Controllers/ProvidersController.cs`)

#### Get All Providers (Public)
```csharp
[HttpGet]
[AllowAnonymous]
public async Task<IActionResult> GetProviders()
{
    try
    {
        var providers = await _providerService.GetAllAsync();
        return Ok(providers.Select(p => new ProviderDto
        {
            Id = p.Id,
            Npi = p.Npi,
            Name = p.Name,
            Specialty = p.Specialty,
            PracticeName = p.PracticeName,
            Address = p.Address,
            City = p.City,
            State = p.State,
            ZipCode = p.ZipCode,
            Phone = p.Phone,
            Email = p.Email,
            NetworkStatus = p.NetworkStatus.ToString(),
            AcceptingPatients = p.AcceptingPatients,
            Rating = p.Rating
        }));
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request:**
```http
GET /api/providers
```

**Response:**
```json
[
  {
    "id": 1,
    "npi": "1234567890",
    "name": "Dr. Sarah Johnson",
    "specialty": "Cardiology",
    "practiceName": "Heart Care Associates",
    "address": "123 Medical Plaza",
    "city": "Kansas City",
    "state": "MO",
    "zipCode": "64111",
    "phone": "555-0123",
    "email": "sarah.johnson@heartcare.com",
    "networkStatus": "InNetwork",
    "acceptingPatients": true,
    "rating": 4.8
  }
]
```

#### Get Provider by ID
```csharp
[HttpGet("{id}")]
[Authorize]
public async Task<IActionResult> GetProvider(int id)
{
    try
    {
        var provider = await _providerService.GetByIdAsync(id);
        if (provider == null)
            return NotFound();

        return Ok(new ProviderDto
        {
            Id = provider.Id,
            Npi = provider.Npi,
            Name = provider.Name,
            Specialty = provider.Specialty,
            PracticeName = provider.PracticeName,
            Address = provider.Address,
            City = provider.City,
            State = provider.State,
            ZipCode = provider.ZipCode,
            Phone = provider.Phone,
            Email = provider.Email,
            NetworkStatus = provider.NetworkStatus.ToString(),
            AcceptingPatients = provider.AcceptingPatients,
            Rating = provider.Rating
        });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

#### Search Providers
```csharp
[HttpGet("search")]
[Authorize]
public async Task<IActionResult> SearchProviders(
    [FromQuery] string? specialty = null,
    [FromQuery] string? city = null,
    [FromQuery] string? name = null)
{
    try
    {
        var providers = await _providerService.SearchAsync(specialty, city, name);
        return Ok(providers.Select(p => new ProviderDto
        {
            Id = p.Id,
            Npi = p.Npi,
            Name = p.Name,
            Specialty = p.Specialty,
            PracticeName = p.PracticeName,
            Address = p.Address,
            City = p.City,
            State = p.State,
            ZipCode = p.ZipCode,
            Phone = p.Phone,
            Email = p.Email,
            NetworkStatus = p.NetworkStatus.ToString(),
            AcceptingPatients = p.AcceptingPatients,
            Rating = p.Rating
        }));
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request:**
```http
GET /api/providers/search?specialty=Cardiology&city=Kansas City
Authorization: Bearer {jwt_token}
```

#### Get Specialties
```csharp
[HttpGet("specialties")]
[Authorize]
public async Task<IActionResult> GetSpecialties()
{
    try
    {
        var providers = await _providerService.GetAllAsync();
        var specialties = providers
            .Where(p => !string.IsNullOrEmpty(p.Specialty))
            .Select(p => p.Specialty!)
            .Distinct()
            .OrderBy(s => s)
            .ToList();

        return Ok(specialties);
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Response:**
```json
[
  "Cardiology",
  "Dermatology",
  "Internal Medicine",
  "Neurology",
  "Ophthalmology",
  "Orthopedics"
]
```

#### Get Cities
```csharp
[HttpGet("cities")]
[Authorize]
public async Task<IActionResult> GetCities()
{
    try
    {
        var providers = await _providerService.GetAllAsync();
        var cities = providers
            .Where(p => !string.IsNullOrEmpty(p.City))
            .Select(p => $"{p.City}, {p.State}")
            .Distinct()
            .OrderBy(c => c)
            .ToList();

        return Ok(cities);
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

#### Provider Data Model
```csharp
public class ProviderDto
{
    public int Id { get; set; }
    public string Npi { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Specialty { get; set; }
    public string? PracticeName { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string NetworkStatus { get; set; } = string.Empty;
    public bool AcceptingPatients { get; set; }
    public decimal? Rating { get; set; }
}
```

---

## Appointments API

### AppointmentsController (`Controllers/AppointmentsController.cs`)

#### Get User Appointments
```csharp
[HttpGet]
[Authorize]
public async Task<IActionResult> GetAppointments()
{
    try
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            return Unauthorized();

        var userId = int.Parse(userIdClaim.Value);
        var appointments = await _appointmentService.GetByUserIdAsync(userId);
        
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
```

#### Book New Appointment
```csharp
[HttpPost]
[Authorize]
public async Task<IActionResult> CreateAppointment([FromBody] CreateAppointmentRequest request)
{
    try
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            return Unauthorized();

        var userId = int.Parse(userIdClaim.Value);

        var appointment = new Appointment
        {
            UserId = userId,
            ProviderId = request.ProviderId,
            AppointmentDate = request.AppointmentDate,
            DurationMinutes = request.DurationMinutes,
            AppointmentType = request.AppointmentType,
            Reason = request.Reason,
            Status = AppointmentStatus.Confirmed
        };

        var result = await _appointmentService.CreateAsync(appointment);
        
        return Ok(new AppointmentDto
        {
            Id = result.Id,
            AppointmentDate = result.AppointmentDate,
            DurationMinutes = result.DurationMinutes,
            AppointmentType = result.AppointmentType,
            Reason = result.Reason,
            Status = result.Status.ToString(),
            Notes = result.Notes,
            Provider = new ProviderSummaryDto
            {
                Id = result.Provider.Id,
                Name = result.Provider.Name,
                Specialty = result.Provider.Specialty,
                PracticeName = result.Provider.PracticeName
            }
        });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

**Request:**
```json
POST /api/appointments
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "providerId": 1,
  "appointmentDate": "2024-12-15T14:30:00",
  "durationMinutes": 30,
  "appointmentType": "Consultation",
  "reason": "Annual checkup"
}
```

#### Cancel Appointment
```csharp
[HttpDelete("{id}")]
[Authorize]
public async Task<IActionResult> CancelAppointment(int id)
{
    try
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
        if (userIdClaim == null)
            return Unauthorized();

        var userId = int.Parse(userIdClaim.Value);
        var appointment = await _appointmentService.GetByIdAsync(id);
        
        if (appointment == null)
            return NotFound();
            
        if (appointment.UserId != userId)
            return Forbid();

        appointment.Status = AppointmentStatus.Cancelled;
        await _appointmentService.UpdateAsync(appointment);
        
        return Ok(new { message = "Appointment cancelled successfully" });
    }
    catch (Exception ex)
    {
        return BadRequest(new { message = ex.Message });
    }
}
```

#### Data Models
```csharp
public class CreateAppointmentRequest
{
    public int ProviderId { get; set; }
    public DateTime AppointmentDate { get; set; }
    public int DurationMinutes { get; set; }
    public string? AppointmentType { get; set; }
    public string? Reason { get; set; }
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

public class ProviderSummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Specialty { get; set; }
    public string? PracticeName { get; set; }
}
```

---

## Data Models and Entities

### User Entity (`Models/User.cs`)
```csharp
public class User
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? MemberId { get; set; }
    public string? Phone { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Address { get; set; }
    public UserRole Role { get; set; } = UserRole.Member;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public List<Claim> Claims { get; set; } = new();
    public List<MemberEnrollment> MemberEnrollments { get; set; } = new();
    public List<Prescription> Prescriptions { get; set; } = new();
    public List<Appointment> Appointments { get; set; } = new();
}

public enum UserRole
{
    Member,
    Provider,
    Admin
}
```

### Claim Entity (`Models/Claim.cs`)
```csharp
public class Claim
{
    public int Id { get; set; }
    public string ClaimNumber { get; set; } = string.Empty;
    public int UserId { get; set; }
    public int? ProviderId { get; set; }
    public int? PlanId { get; set; }
    public DateTime ServiceDate { get; set; }
    public DateTime SubmittedDate { get; set; } = DateTime.UtcNow;
    public ClaimType ClaimType { get; set; }
    public string? DiagnosisCode { get; set; }
    public string? ProcedureCode { get; set; }
    public decimal BilledAmount { get; set; }
    public decimal? CoveredAmount { get; set; }
    public decimal? PatientResponsibility { get; set; }
    public ClaimStatus Status { get; set; } = ClaimStatus.Pending;
    public string? StatusReason { get; set; }
    public DateTime? ProcessedDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public HealthcareProvider? Provider { get; set; }
    public InsurancePlan? Plan { get; set; }
}

public enum ClaimType
{
    Medical,
    Prescription,
    Dental,
    Vision
}

public enum ClaimStatus
{
    Pending,
    Processing,
    Approved,
    Denied,
    PartiallyApproved
}
```

### HealthcareProvider Entity (`Models/HealthcareProvider.cs`)
```csharp
public class HealthcareProvider
{
    public int Id { get; set; }
    public string Npi { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Specialty { get; set; }
    public string? PracticeName { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public NetworkStatus NetworkStatus { get; set; } = NetworkStatus.InNetwork;
    public bool AcceptingPatients { get; set; } = true;
    public decimal? Rating { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public List<Claim> Claims { get; set; } = new();
    public List<Prescription> Prescriptions { get; set; } = new();
    public List<Appointment> Appointments { get; set; } = new();
}

public enum NetworkStatus
{
    InNetwork,
    OutNetwork
}
```

### Appointment Entity (`Models/Appointment.cs`)
```csharp
public class Appointment
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int ProviderId { get; set; }
    public DateTime AppointmentDate { get; set; }
    public int DurationMinutes { get; set; } = 30;
    public string? AppointmentType { get; set; }
    public string? Reason { get; set; }
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Scheduled;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public HealthcareProvider Provider { get; set; } = null!;
}

public enum AppointmentStatus
{
    Scheduled,
    Confirmed,
    InProgress,
    Completed,
    Cancelled,
    NoShow
}
```

---

## Service Layer

### ClaimService (`Services/ClaimService.cs`)

#### Core Operations
```csharp
public class ClaimService : IClaimService
{
    private readonly ApplicationDbContext _context;

    public ClaimService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Claim>> GetByUserIdAsync(int userId)
    {
        return await _context.Claims
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.ServiceDate)
            .ToListAsync();
    }

    public async Task<Claim?> GetByIdAsync(int id)
    {
        return await _context.Claims
            .Include(c => c.User)
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<Claim> CreateAsync(Claim claim)
    {
        claim.ClaimNumber = GenerateClaimNumber();
        claim.SubmittedDate = DateTime.UtcNow;
        claim.CreatedAt = DateTime.UtcNow;
        claim.UpdatedAt = DateTime.UtcNow;

        _context.Claims.Add(claim);
        await _context.SaveChangesAsync();
        return claim;
    }

    public async Task<IEnumerable<Claim>> GetRecentClaimsAsync(int userId, int count = 10)
    {
        return await _context.Claims
            .Include(c => c.Provider)
            .Include(c => c.Plan)
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.ServiceDate)
            .Take(count)
            .ToListAsync();
    }

    private string GenerateClaimNumber()
    {
        var year = DateTime.Now.Year;
        var random = new Random();
        var number = random.Next(100000, 999999);
        return $"CLM-{year}-{number:D6}";
    }
}
```

### AuthService (`Services/AuthService.cs`)

#### Authentication Logic
```csharp
public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public async Task<string> LoginAsync(string email, string password)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email && u.IsActive);

        if (user == null)
            throw new UnauthorizedAccessException("Invalid email or password");

        if (!BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid email or password");

        return GenerateJwtToken(user);
    }

    public async Task<User> RegisterAsync(User user, string password)
    {
        var existingUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == user.Email);

        if (existingUser != null)
            throw new InvalidOperationException("User with this email already exists");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
        user.MemberId = GenerateMemberId();
        user.CreatedAt = DateTime.UtcNow;
        user.UpdatedAt = DateTime.UtcNow;

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return user;
    }

    public string GenerateJwtToken(User user)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Key"]);
        
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new System.Security.Claims.Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new System.Security.Claims.Claim(ClaimTypes.Email, user.Email),
                new System.Security.Claims.Claim(ClaimTypes.Role, user.Role.ToString())
            }),
            Expires = DateTime.UtcNow.AddDays(7),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), 
                SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    private string GenerateMemberId()
    {
        var year = DateTime.Now.Year;
        var random = new Random();
        var number = random.Next(1000, 9999);
        return $"BKC-{year}-{number:D3}";
    }
}
```

---

## Database Context (`Data/ApplicationDbContext.cs`)

### Entity Configuration
```csharp
public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Claim> Claims { get; set; }
    public DbSet<HealthcareProvider> HealthcareProviders { get; set; }
    public DbSet<InsurancePlan> InsurancePlans { get; set; }
    public DbSet<MemberEnrollment> MemberEnrollments { get; set; }
    public DbSet<Prescription> Prescriptions { get; set; }
    public DbSet<Appointment> Appointments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure table names to match existing database
        modelBuilder.Entity<User>().ToTable("users");
        modelBuilder.Entity<Claim>().ToTable("claims");
        modelBuilder.Entity<HealthcareProvider>().ToTable("healthcare_providers");
        // ... other table configurations

        // Configure relationships
        modelBuilder.Entity<Claim>()
            .HasOne(c => c.User)
            .WithMany(u => u.Claims)
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Claim>()
            .HasOne(c => c.Provider)
            .WithMany(p => p.Claims)
            .HasForeignKey(c => c.ProviderId)
            .OnDelete(DeleteBehavior.SetNull);

        // Configure indexes
        modelBuilder.Entity<User>()
            .HasIndex(e => e.Email)
            .IsUnique();

        modelBuilder.Entity<Claim>()
            .HasIndex(e => e.ClaimNumber)
            .IsUnique();

        // Configure enum conversions
        modelBuilder.Entity<User>()
            .Property(e => e.Role)
            .HasConversion(
                v => v.ToString().ToLower(),
                v => (UserRole)Enum.Parse(typeof(UserRole), v, true));
    }
}
```

---

## Error Handling and Validation

### Global Exception Handling
```csharp
// Program.cs - Global exception middleware
app.UseExceptionHandler(appBuilder =>
{
    appBuilder.Run(async context =>
    {
        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";
        
        var error = context.Features.Get<IExceptionHandlerFeature>();
        if (error != null)
        {
            await context.Response.WriteAsync(JsonSerializer.Serialize(new
            {
                message = "An error occurred processing your request.",
                detail = error.Error.Message
            }));
        }
    });
});
```

### Model Validation
```csharp
// Validation attributes in DTOs
public class SubmitClaimRequest
{
    [Required(ErrorMessage = "Service date is required")]
    public DateTime ServiceDate { get; set; }

    [Required(ErrorMessage = "Claim type is required")]
    [EnumDataType(typeof(ClaimType), ErrorMessage = "Invalid claim type")]
    public string ClaimType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Billed amount is required")]
    [Range(0.01, 999999.99, ErrorMessage = "Billed amount must be greater than 0")]
    public decimal BilledAmount { get; set; }
}
```

### API Response Standards
```csharp
// Standardized error responses
public class ApiResponse<T>
{
    public bool Success { get; set; }
    public T? Data { get; set; }
    public string? Message { get; set; }
    public List<string>? Errors { get; set; }
}

// Usage in controllers
return Ok(new ApiResponse<ClaimDto> 
{ 
    Success = true, 
    Data = claimDto, 
    Message = "Claim submitted successfully" 
});
```

---

*Backend API documentation complete. Next section covers Python Services documentation.*