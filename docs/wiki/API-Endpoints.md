# API Endpoints Documentation

The Blue KC Healthcare Portal provides a comprehensive RESTful API built with .NET 9 Web API and Entity Framework Core. This document details all available endpoints with examples and code references.

## Base URL
- **Development**: `http://localhost:5000/api`
- **Production**: `https://yourdomain.com/api`

## Authentication

All protected endpoints require JWT authentication via the Authorization header:
```
Authorization: Bearer <jwt-token>
```

**Reference Files:**
- Auth Controller: [`/backend/BlueKC.API/Controllers/AuthController.cs`](../../backend/BlueKC.API/Controllers/AuthController.cs)
- JWT Service: [`/backend/BlueKC.API/Services/`](../../backend/BlueKC.API/Services/)

---

## Authentication Endpoints

### POST /api/auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john.doe@email.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "john.doe@email.com",
    "firstName": "John",
    "lastName": "Doe",
    "memberId": "MBR001",
    "role": "Member"
  }
}
```

**Code Reference:**
```csharp
[HttpPost("login")]
public async Task<IActionResult> Login([FromBody] LoginRequest request)
{
    var token = await _authService.LoginAsync(request.Email, request.Password);
    var user = await _authService.GetUserByEmailAsync(request.Email);
    
    return Ok(new LoginResponse { Token = token, User = userDto });
}
```

### POST /api/auth/register
Register new user account.

**Request Body:**
```json
{
  "email": "newuser@email.com",
  "password": "Password123!",
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "555-123-4567",
  "dateOfBirth": "1990-05-15",
  "address": "123 Main St, Kansas City, MO 64111"
}
```

**Response:** Same as login response with JWT token.

---

## Claims Endpoints

**Controller Reference:** [`/backend/BlueKC.API/Controllers/ClaimsController.cs`](../../backend/BlueKC.API/Controllers/ClaimsController.cs)

### GET /api/claims
Retrieve user's claims with optional filtering.

**Query Parameters:**
- `status` (optional): Filter by claim status
- `page` (optional): Page number for pagination
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "claims": [
    {
      "id": 1,
      "claimNumber": "CLM-2024-001",
      "serviceDate": "2024-01-15T00:00:00Z",
      "submissionDate": "2024-01-16T10:30:00Z",
      "claimAmount": 450.00,
      "approvedAmount": 360.00,
      "status": "Approved",
      "serviceDescription": "Annual Physical Exam",
      "provider": {
        "id": 1,
        "name": "Dr. Sarah Johnson",
        "specialty": "Family Medicine",
        "practiceName": "Kansas City Family Care"
      }
    }
  ],
  "totalCount": 25,
  "page": 1,
  "totalPages": 3
}
```

### GET /api/claims/{id}
Retrieve specific claim details.

**Response:**
```json
{
  "id": 1,
  "claimNumber": "CLM-2024-001",
  "serviceDate": "2024-01-15T00:00:00Z",
  "submissionDate": "2024-01-16T10:30:00Z",
  "claimAmount": 450.00,
  "approvedAmount": 360.00,
  "copayAmount": 25.00,
  "deductibleAmount": 65.00,
  "status": "Approved",
  "statusDate": "2024-01-18T14:22:00Z",
  "serviceDescription": "Annual Physical Exam",
  "diagnosisCodes": ["Z00.00"],
  "procedureCodes": ["99397"],
  "notes": "Routine annual physical examination",
  "provider": {
    "id": 1,
    "name": "Dr. Sarah Johnson",
    "specialty": "Family Medicine",
    "practiceName": "Kansas City Family Care",
    "npi": "1234567890"
  }
}
```

### POST /api/claims
Submit new insurance claim.

**Request Body:**
```json
{
  "providerId": 1,
  "serviceDate": "2024-01-15",
  "claimAmount": 450.00,
  "serviceDescription": "Annual Physical Exam",
  "diagnosisCodes": ["Z00.00"],
  "procedureCodes": ["99397"],
  "attachments": []
}
```

---

## Provider Endpoints

**Controller Reference:** [`/backend/BlueKC.API/Controllers/ProvidersController.cs`](../../backend/BlueKC.API/Controllers/ProvidersController.cs)

### GET /api/providers
Retrieve healthcare providers with search and filtering.

**Query Parameters:**
- `search` (optional): Search by provider name
- `specialty` (optional): Filter by medical specialty
- `location` (optional): Filter by location/zip code
- `acceptingPatients` (optional): Filter providers accepting new patients

**Response:**
```json
{
  "providers": [
    {
      "id": 1,
      "name": "Dr. Sarah Johnson",
      "specialty": "Family Medicine",
      "practiceName": "Kansas City Family Care",
      "address": "1234 Main Street, Kansas City, MO 64111",
      "phone": "(816) 555-0123",
      "rating": 4.8,
      "acceptingNewPatients": true,
      "distance": 2.3,
      "networkStatus": "In-Network"
    }
  ],
  "totalCount": 150
}
```

### GET /api/providers/{id}
Retrieve specific provider details.

**Response:**
```json
{
  "id": 1,
  "name": "Dr. Sarah Johnson",
  "specialty": "Family Medicine",
  "practiceName": "Kansas City Family Care",
  "address": "1234 Main Street, Kansas City, MO 64111",
  "phone": "(816) 555-0123",
  "email": "contact@kcfamilycare.com",
  "website": "https://kcfamilycare.com",
  "rating": 4.8,
  "reviewCount": 127,
  "acceptingNewPatients": true,
  "languages": ["English", "Spanish"],
  "hospitalAffiliations": ["Saint Luke's Hospital", "Research Medical Center"],
  "education": "University of Missouri School of Medicine",
  "certifications": ["Board Certified Family Medicine"],
  "insurancesAccepted": ["Blue KC", "Anthem", "Cigna"],
  "officeHours": {
    "monday": "8:00 AM - 5:00 PM",
    "tuesday": "8:00 AM - 5:00 PM",
    "wednesday": "8:00 AM - 5:00 PM",
    "thursday": "8:00 AM - 5:00 PM",
    "friday": "8:00 AM - 4:00 PM"
  }
}
```

---

## Appointment Endpoints

**Controller Reference:** [`/backend/BlueKC.API/Controllers/AppointmentsController.cs`](../../backend/BlueKC.API/Controllers/AppointmentsController.cs)

### GET /api/appointments
Retrieve user's appointments.

**Query Parameters:**
- `status` (optional): Filter by appointment status
- `fromDate` (optional): Filter appointments from date
- `toDate` (optional): Filter appointments to date

**Response:**
```json
{
  "appointments": [
    {
      "id": 1,
      "appointmentDate": "2024-02-15T10:00:00Z",
      "durationMinutes": 30,
      "appointmentType": "Consultation",
      "reason": "Annual checkup",
      "status": "Confirmed",
      "notes": "Bring insurance card and ID",
      "provider": {
        "id": 1,
        "name": "Dr. Sarah Johnson",
        "specialty": "Family Medicine",
        "practiceName": "Kansas City Family Care"
      }
    }
  ]
}
```

### POST /api/appointments
Book new appointment.

**Request Body:**
```json
{
  "providerId": 1,
  "appointmentDate": "2024-02-15T10:00:00Z",
  "durationMinutes": 30,
  "appointmentType": "Consultation",
  "reason": "Annual checkup"
}
```

**Response:**
```json
{
  "id": 1,
  "appointmentDate": "2024-02-15T10:00:00Z",
  "status": "Confirmed",
  "confirmationNumber": "APT-2024-001"
}
```

### DELETE /api/appointments/{id}
Cancel appointment.

**Response:**
```json
{
  "message": "Appointment cancelled successfully",
  "status": "Cancelled"
}
```

---

## Data Models

**Model Reference:** [`/backend/BlueKC.API/Models/`](../../backend/BlueKC.API/Models/)

### User Model
```csharp
public class User
{
    public int Id { get; set; }
    public string Email { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string? MemberId { get; set; }
    public UserRole Role { get; set; }
    public DateTime CreatedAt { get; set; }
}

public enum UserRole { Member, Provider, Admin }
```

### Claim Model
```csharp
public class Claim
{
    public int Id { get; set; }
    public string ClaimNumber { get; set; }
    public DateTime ServiceDate { get; set; }
    public decimal ClaimAmount { get; set; }
    public decimal? ApprovedAmount { get; set; }
    public ClaimStatus Status { get; set; }
    public string ServiceDescription { get; set; }
    public int UserId { get; set; }
    public int ProviderId { get; set; }
}
```

### HealthcareProvider Model
```csharp
public class HealthcareProvider
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string? Specialty { get; set; }
    public string? PracticeName { get; set; }
    public string Address { get; set; }
    public string Phone { get; set; }
    public decimal Rating { get; set; }
    public bool AcceptingNewPatients { get; set; }
}
```

### Appointment Model
```csharp
public class Appointment
{
    public int Id { get; set; }
    public DateTime AppointmentDate { get; set; }
    public int DurationMinutes { get; set; }
    public string? AppointmentType { get; set; }
    public string? Reason { get; set; }
    public AppointmentStatus Status { get; set; }
    public int UserId { get; set; }
    public int ProviderId { get; set; }
}
```

---

## Error Handling

### Standard Error Response
```json
{
  "message": "Error description",
  "statusCode": 400,
  "details": "Additional error details if available"
}
```

### HTTP Status Codes
- **200 OK**: Successful request
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Access denied
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

---

## API Testing

### Demo Accounts
```json
{
  "member": {
    "email": "john.doe@email.com",
    "password": "Password123!"
  },
  "provider": {
    "email": "jane.smith@email.com",
    "password": "Password123!"
  }
}
```

### Swagger Documentation
When running in development mode, API documentation is available at:
`http://localhost:5000/swagger`

---

*See also: [Database Schema](Database-Schema.md), [Authentication Documentation](Authentication-Documentation.md)*