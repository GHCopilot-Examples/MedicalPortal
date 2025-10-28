# API Overview

This document provides an overview of the Medical Portal REST API.

## Base URL

```
http://localhost:5000/api
```

For production:
```
https://your-domain.com/api
```

## Authentication

Most API endpoints require authentication using JWT (JSON Web Tokens).

### How to Authenticate

1. **Obtain a JWT token** by calling the `/api/auth/login` endpoint with valid credentials
2. **Include the token** in the `Authorization` header of subsequent requests:

```http
Authorization: Bearer <your-jwt-token>
```

### Token Structure

The JWT token contains the following claims:
- `sub` (NameIdentifier): User ID
- `email`: User's email address
- `role`: User's role (Member, Provider, Admin)
- `exp`: Token expiration time

### Endpoints Requiring Authentication

All endpoints require authentication **except**:
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/providers` (all provider endpoints are public for directory access)
- `GET /api/claims/demo` (demo endpoint for testing)

## Request/Response Format

### Content Type

All requests and responses use JSON format:

```
Content-Type: application/json
```

### Standard Request Format

```json
{
  "field1": "value1",
  "field2": "value2"
}
```

### Standard Response Formats

#### Success Response (200/201)
```json
{
  "id": 123,
  "field1": "value1",
  "field2": "value2",
  "createdAt": "2024-10-28T14:00:00Z"
}
```

#### Error Response (400/401/403/404/500)
```json
{
  "message": "Descriptive error message"
}
```

## HTTP Status Codes

| Code | Description | When Used |
|------|-------------|-----------|
| 200 | OK | Successful GET, PUT, DELETE request |
| 201 | Created | Successful POST request creating a resource |
| 400 | Bad Request | Invalid request body or parameters |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Unexpected server error |

## API Endpoints Summary

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/login` | Authenticate user and get JWT token | No |
| POST | `/register` | Register new user account | No |

### Claims (`/api/claims`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get user's claims | Yes |
| GET | `/demo` | Get all claims (demo) | No |
| GET | `/{id}` | Get specific claim details | Yes |
| GET | `/recent?count=5` | Get recent claims | Yes |
| POST | `/` | Submit new claim | Yes |

### Providers (`/api/providers`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all providers | No |
| GET | `/{id}` | Get specific provider | No |
| GET | `/search?specialty=&city=&name=` | Search providers | No |
| GET | `/specialties` | Get list of specialties | No |
| GET | `/cities` | Get list of cities | No |

### Appointments (`/api/appointments`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get user's appointments | Yes |
| POST | `/` | Book new appointment | Yes |
| DELETE | `/{id}` | Cancel appointment | Yes |

## Common Data Types

### DateTime Format
All dates and times use ISO 8601 format:
```
2024-10-28T14:30:00Z
```

### Decimal/Currency Format
All monetary values use decimal with 2 decimal places:
```json
{
  "amount": 125.50
}
```

### Enums

#### UserRole
- `Member`: Regular member/patient
- `Provider`: Healthcare provider
- `Admin`: System administrator

#### ClaimType
- `Medical`: Medical services
- `Dental`: Dental services
- `Vision`: Vision services
- `Pharmacy`: Prescription medication

#### ClaimStatus
- `Pending`: Claim submitted, awaiting review
- `Approved`: Claim approved for payment
- `Paid`: Claim payment processed
- `Denied`: Claim denied
- `UnderReview`: Claim is being reviewed

#### NetworkStatus
- `InNetwork`: Provider is in insurance network
- `OutOfNetwork`: Provider is out of network
- `Preferred`: Preferred provider with better rates

#### AppointmentStatus
- `Scheduled`: Appointment is scheduled
- `Completed`: Appointment completed
- `Cancelled`: Appointment cancelled
- `NoShow`: Patient didn't show up

## Rate Limiting

Currently, there is no rate limiting implemented. For production deployments, consider implementing rate limiting based on:
- IP address
- User ID
- API key

Recommended limits:
- 100 requests per minute per user
- 1000 requests per hour per user

## Versioning

The current API is version 1.0. Future versions will be indicated in the URL path:
```
/api/v2/endpoint
```

## CORS (Cross-Origin Resource Sharing)

The API supports CORS for frontend applications. Allowed origins are configured in the backend application settings.

Development origins:
- `http://localhost:3000` (Landing Page)
- `http://localhost:5173` (Portal Frontend)

## Error Handling Best Practices

When consuming the API:

1. **Always check HTTP status codes** before parsing response
2. **Handle common errors** (401, 403, 404, 500)
3. **Parse error messages** from the `message` field in error responses
4. **Implement retry logic** for 500 errors with exponential backoff
5. **Log errors** for debugging and monitoring

Example error handling (JavaScript):
```javascript
try {
  const response = await fetch('/api/claims', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Request failed');
  }
  
  const data = await response.json();
  return data;
} catch (error) {
  console.error('API Error:', error);
  // Handle error appropriately
}
```

## Health Checks

### Backend API Health Check
```http
GET /api/health
```

Response:
```json
{
  "status": "healthy",
  "service": "backend-api",
  "timestamp": "2024-10-28T14:00:00Z"
}
```

### Analytics Service Health Check
```http
GET http://localhost:8001/health
```

### ML Predictions Service Health Check
```http
GET http://localhost:8002/health
```

## Testing the API

### Using cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@email.com","password":"Password123!"}'

# Get claims (with token)
curl -X GET http://localhost:5000/api/claims \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

1. Import the API endpoints
2. Set up environment variables for base URL and token
3. Use the Authorization tab to set Bearer token
4. Execute requests and view responses

### Using Swagger/OpenAPI (Future Enhancement)

Consider adding Swagger/OpenAPI documentation for interactive API testing.

## Additional Resources

- [Authentication API Documentation](./AUTH_API.md)
- [Claims API Documentation](./CLAIMS_API.md)
- [Providers API Documentation](./PROVIDERS_API.md)
- [Appointments API Documentation](./APPOINTMENTS_API.md)
- [Analytics Service Documentation](../services/ANALYTICS_SERVICE.md)
- [ML Predictions Service Documentation](../services/ML_PREDICTIONS_SERVICE.md)
