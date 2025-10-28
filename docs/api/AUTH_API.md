# Authentication API

The Authentication API handles user authentication, registration, and JWT token generation.

## Base Path

```
/api/auth
```

## Endpoints

### POST /api/auth/login

Authenticate a user and receive a JWT token.

#### Authentication Required
No

#### Request Body

```json
{
  "email": "string",
  "password": "string"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | User's email address |
| password | string | Yes | User's password |

#### Example Request

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@email.com",
    "password": "Password123!"
  }'
```

#### Success Response (200 OK)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "john.doe@email.com",
    "firstName": "John",
    "lastName": "Doe",
    "memberId": "MEM-001234",
    "role": "Member"
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| token | string | JWT authentication token (valid for configured duration) |
| user.id | integer | Unique user identifier |
| user.email | string | User's email address |
| user.firstName | string | User's first name |
| user.lastName | string | User's last name |
| user.memberId | string | Insurance member ID |
| user.role | string | User role (Member, Provider, Admin) |

#### Error Responses

**401 Unauthorized** - Invalid credentials
```json
{
  "message": "Invalid email or password"
}
```

**400 Bad Request** - Invalid request format
```json
{
  "message": "Email and password are required"
}
```

---

### POST /api/auth/register

Register a new user account.

#### Authentication Required
No

#### Request Body

```json
{
  "email": "string",
  "password": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string (optional)",
  "dateOfBirth": "datetime (optional)",
  "address": "string (optional)"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | User's email address (must be unique) |
| password | string | Yes | User's password (min 8 characters recommended) |
| firstName | string | Yes | User's first name |
| lastName | string | Yes | User's last name |
| phone | string | No | User's phone number |
| dateOfBirth | datetime | No | User's date of birth (ISO 8601 format) |
| address | string | No | User's address |

#### Example Request

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane.smith@email.com",
    "password": "SecurePass123!",
    "firstName": "Jane",
    "lastName": "Smith",
    "phone": "555-0123",
    "dateOfBirth": "1990-05-15T00:00:00Z",
    "address": "123 Main St, Seattle, WA 98101"
  }'
```

#### Success Response (200 OK)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "email": "jane.smith@email.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "memberId": "MEM-002345",
    "role": "Member"
  }
}
```

The response includes an authentication token, allowing the user to immediately access protected endpoints without logging in again.

#### Error Responses

**400 Bad Request** - Email already exists
```json
{
  "message": "User with this email already exists"
}
```

**400 Bad Request** - Invalid request data
```json
{
  "message": "Email, password, firstName, and lastName are required"
}
```

## Data Models

### LoginRequest

```typescript
interface LoginRequest {
  email: string;
  password: string;
}
```

### RegisterRequest

```typescript
interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: Date;
  address?: string;
}
```

### LoginResponse

```typescript
interface LoginResponse {
  token: string;
  user: UserDto;
}
```

### UserDto

```typescript
interface UserDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  memberId: string;
  role: string;  // "Member" | "Provider" | "Admin"
}
```

## Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant AuthService
    participant Database
    
    Client->>API: POST /api/auth/login
    API->>AuthService: LoginAsync(email, password)
    AuthService->>Database: Get user by email
    Database-->>AuthService: User data
    AuthService->>AuthService: Verify password (BCrypt)
    AuthService->>AuthService: Generate JWT token
    AuthService-->>API: Token + User
    API-->>Client: LoginResponse (200)
```

## Security Considerations

### Password Requirements

While not enforced by the API currently, it's recommended to implement:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Password Storage

- Passwords are **never** stored in plain text
- BCrypt hashing algorithm is used for password hashing
- Each password has a unique salt

### JWT Token Security

- Tokens are signed using a secret key (configured in `appsettings.json`)
- Tokens contain only non-sensitive user information
- Token expiration should be configured appropriately (e.g., 24 hours)
- Tokens should be stored securely on the client (e.g., httpOnly cookies or secure storage)

### Best Practices for Clients

1. **Store tokens securely**
   - Use httpOnly cookies for web applications
   - Use secure storage APIs for mobile apps
   - Never store tokens in localStorage (XSS vulnerability)

2. **Handle token expiration**
   - Check for 401 responses
   - Implement token refresh or re-login flow
   - Clear stored tokens on logout

3. **Protect credentials**
   - Never log passwords
   - Use HTTPS for all authentication requests
   - Clear password fields after submission

4. **Implement rate limiting**
   - Prevent brute force attacks
   - Limit login attempts per user/IP

## Example Usage

### JavaScript/TypeScript

```typescript
// Login function
async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Login failed');
  }

  const data: LoginResponse = await response.json();
  
  // Store token securely
  sessionStorage.setItem('authToken', data.token);
  
  return data;
}

// Register function
async function register(userData: RegisterRequest): Promise<LoginResponse> {
  const response = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Registration failed');
  }

  const data: LoginResponse = await response.json();
  
  // Store token securely
  sessionStorage.setItem('authToken', data.token);
  
  return data;
}

// Use the authentication token in subsequent requests
async function makeAuthenticatedRequest(url: string) {
  const token = sessionStorage.getItem('authToken');
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return response.json();
}
```

### React Hook Example

```typescript
import { useState } from 'react';

export function useAuth() {
  const [user, setUser] = useState<UserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const data: LoginResponse = await response.json();
    setToken(data.token);
    setUser(data.user);
    sessionStorage.setItem('authToken', data.token);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem('authToken');
  };

  return { user, token, login, logout };
}
```

## Testing

### Manual Testing with cURL

```bash
# Test login with valid credentials
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@email.com","password":"Password123!"}'

# Test login with invalid credentials
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@email.com","password":"wrongpassword"}'

# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"newuser@email.com",
    "password":"NewPass123!",
    "firstName":"New",
    "lastName":"User"
  }'
```

## Related Documentation

- [API Overview](./API_OVERVIEW.md)
- [Claims API](./CLAIMS_API.md)
- [Security Architecture](../architecture/SECURITY.md)
