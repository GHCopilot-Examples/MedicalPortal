# Testing Guide

## Testing Overview
The BlueKC Healthcare Portal includes comprehensive testing across all layers of the application, from unit tests to end-to-end integration tests. This guide covers testing strategies, frameworks, and examples for each component.

## Testing Strategy

### Testing Pyramid
```
                    /\
                   /  \
                  / E2E \
                 /______\
                /        \
               /Integration\
              /____________\
             /              \
            /   Unit Tests   \
           /________________\
```

- **Unit Tests**: Individual component/function testing
- **Integration Tests**: API endpoints and database interactions
- **End-to-End Tests**: Complete user workflows

### Test Coverage Goals
- **Unit Tests**: >90% code coverage
- **Integration Tests**: All API endpoints
- **E2E Tests**: Critical user journeys

---

## Frontend Testing

### Testing Framework Setup
The frontend uses **Vitest** and **React Testing Library** for comprehensive testing.

#### Configuration (`frontend/vitest.config.ts`)
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*'
      ]
    }
  },
})
```

#### Test Setup (`frontend/src/test/setup.ts`)
```typescript
import '@testing-library/jest-dom'
import { expect, afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// Mock fetch globally
global.fetch = vi.fn()

// Cleanup after each test
afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: 'http://localhost:3000',
    assign: vi.fn(),
    replace: vi.fn(),
  },
  writable: true
})
```

### Component Testing

#### Login Component Test (`frontend/src/test/Login.test.tsx`)
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Login from '../pages/Login'

const mockOnLogin = vi.fn()

describe('Login Component', () => {
  beforeEach(() => {
    mockOnLogin.mockClear()
  })

  it('renders login form with all elements', () => {
    render(<Login onLogin={mockOnLogin} />)
    
    expect(screen.getByRole('heading', { name: /health insurance kansas city/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('displays demo accounts information', () => {
    render(<Login onLogin={mockOnLogin} />)
    
    expect(screen.getByText(/demo accounts/i)).toBeInTheDocument()
    expect(screen.getByText(/john.doe@email.com/i)).toBeInTheDocument()
    expect(screen.getByText(/Password123!/i)).toBeInTheDocument()
  })

  it('toggles password visibility', async () => {
    render(<Login onLogin={mockOnLogin} />)
    
    const passwordInput = screen.getByLabelText(/password/i)
    const toggleButton = screen.getByLabelText(/show password/i)
    
    expect(passwordInput).toHaveAttribute('type', 'password')
    
    fireEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'text')
    
    fireEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('calls onLogin with correct credentials', async () => {
    render(<Login onLogin={mockOnLogin} />)
    
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /sign in/i })
    
    fireEvent.change(emailInput, { target: { value: 'john.doe@email.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Password123!' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockOnLogin).toHaveBeenCalledWith('john.doe@email.com', 'Password123!')
    })
  })

  it('displays error message when login fails', () => {
    const errorMessage = 'Invalid credentials'
    render(<Login onLogin={mockOnLogin} error={errorMessage} />)
    
    expect(screen.getByText(errorMessage)).toBeInTheDocument()
  })

  it('disables form elements during loading', () => {
    render(<Login onLogin={mockOnLogin} isLoading={true} />)
    
    expect(screen.getByLabelText(/email/i)).toBeDisabled()
    expect(screen.getByLabelText(/password/i)).toBeDisabled()
    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
  })
})
```

#### Dashboard Component Test (`frontend/src/test/Dashboard.test.tsx`)
```typescript
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Dashboard from '../pages/Dashboard'

describe('Dashboard Component', () => {
  it('renders welcome header', () => {
    render(<Dashboard />)
    
    expect(screen.getByText(/welcome to blue kc/i)).toBeInTheDocument()
    expect(screen.getByText(/health insurance kansas city portal/i)).toBeInTheDocument()
  })

  it('displays system status as online', () => {
    render(<Dashboard />)
    
    expect(screen.getByText(/system status/i)).toBeInTheDocument()
    expect(screen.getByText(/online/i)).toBeInTheDocument()
  })

  it('shows member ID and status', () => {
    render(<Dashboard />)
    
    expect(screen.getByText(/member id/i)).toBeInTheDocument()
    expect(screen.getByText(/BKC-2024-001/i)).toBeInTheDocument()
    expect(screen.getByText(/gold member/i)).toBeInTheDocument()
  })

  it('displays statistics cards', () => {
    render(<Dashboard />)
    
    expect(screen.getByText(/total claims/i)).toBeInTheDocument()
    expect(screen.getByText(/deductible/i)).toBeInTheDocument()
    expect(screen.getByText(/upcoming visit/i)).toBeInTheDocument()
  })

  it('shows recent activity section', () => {
    render(<Dashboard />)
    
    expect(screen.getByText(/recent activity/i)).toBeInTheDocument()
    expect(screen.getByText(/lab work/i)).toBeInTheDocument()
    expect(screen.getByText(/specialist visit/i)).toBeInTheDocument()
  })

  it('displays health insights', () => {
    render(<Dashboard />)
    
    expect(screen.getByText(/health insights/i)).toBeInTheDocument()
    expect(screen.getByText(/plan updates available/i)).toBeInTheDocument()
  })
})
```

### API Integration Testing

#### Claims API Test (`frontend/src/test/api/claims.test.ts`)
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchClaims, submitClaim } from '../services/claimsService'

// Mock fetch
global.fetch = vi.fn()

describe('Claims API Service', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('fetchClaims', () => {
    it('fetches claims successfully', async () => {
      const mockClaims = [
        {
          id: 1,
          claimNumber: 'CLM-2024-001',
          serviceDate: '2024-03-15',
          status: 'approved',
          billedAmount: 150.00
        }
      ]

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaims
      })

      localStorage.setItem('token', 'mock-jwt-token')
      
      const result = await fetchClaims()
      
      expect(fetch).toHaveBeenCalledWith('http://localhost:5000/api/claims', {
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
          'Content-Type': 'application/json'
        }
      })
      expect(result).toEqual(mockClaims)
    })

    it('handles fetch error', async () => {
      ;(fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 401
      })

      localStorage.setItem('token', 'invalid-token')
      
      await expect(fetchClaims()).rejects.toThrow()
    })
  })

  describe('submitClaim', () => {
    it('submits claim successfully', async () => {
      const claimData = {
        providerId: 1,
        serviceDate: '2024-12-01',
        claimType: 'medical',
        billedAmount: 275.50,
        description: 'Annual physical'
      }

      const mockResponse = {
        id: 2,
        claimNumber: 'CLM-2024-002',
        ...claimData,
        status: 'pending'
      }

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      localStorage.setItem('token', 'mock-jwt-token')
      
      const result = await submitClaim(claimData)
      
      expect(fetch).toHaveBeenCalledWith('http://localhost:5000/api/claims', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(claimData)
      })
      expect(result).toEqual(mockResponse)
    })
  })
})
```

### Running Frontend Tests
```bash
# Run all tests
cd frontend && npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test Login.test.tsx

# Run tests with UI
npm run test:ui
```

---

## Backend Testing

### Testing Framework Setup
The backend uses **xUnit**, **Moq**, and **Microsoft.AspNetCore.Mvc.Testing** for comprehensive testing.

#### Test Project Structure
```
backend/
├── BlueKC.API/                 # Main application
├── BlueKC.API.Tests/           # Test project
│   ├── Controllers/            # Controller tests
│   ├── Services/              # Service tests
│   ├── Integration/           # Integration tests
│   └── Helpers/               # Test utilities
└── BlueKC.API.Tests.csproj    # Test project file
```

#### Test Project Configuration (`BlueKC.API.Tests.csproj`)
```xml
<Project Sdk="Microsoft.NET.Sdk.Web">

  <PropertyGroup>
    <TargetFramework>net9.0</TargetFramework>
    <Nullable>enable</Nullable>
    <IsPackable>false</IsPackable>
    <IsTestProject>true</IsTestProject>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.AspNetCore.Mvc.Testing" Version="9.0.0" />
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.8.0" />
    <PackageReference Include="Moq" Version="4.20.70" />
    <PackageReference Include="xunit" Version="2.4.2" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.4.5" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.InMemory" Version="9.0.0" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="../BlueKC.API/BlueKC.API.csproj" />
  </ItemGroup>

</Project>
```

### Unit Testing

#### Service Unit Tests (`Tests/Services/ClaimServiceTests.cs`)
```csharp
using Xunit;
using Moq;
using Microsoft.EntityFrameworkCore;
using BlueKC.API.Services;
using BlueKC.API.Data;
using BlueKC.API.Models;

namespace BlueKC.API.Tests.Services
{
    public class ClaimServiceTests
    {
        private ApplicationDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            
            return new ApplicationDbContext(options);
        }

        [Fact]
        public async Task GetByUserIdAsync_ReturnsUserClaims()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var service = new ClaimService(context);
            
            var user = new User
            {
                Id = 1,
                Email = "test@test.com",
                FirstName = "Test",
                LastName = "User"
            };
            
            var claims = new List<Claim>
            {
                new Claim
                {
                    Id = 1,
                    ClaimNumber = "CLM-TEST-001",
                    UserId = 1,
                    ServiceDate = DateTime.Today,
                    BilledAmount = 150.00m,
                    Status = ClaimStatus.Approved
                },
                new Claim
                {
                    Id = 2,
                    ClaimNumber = "CLM-TEST-002", 
                    UserId = 1,
                    ServiceDate = DateTime.Today.AddDays(-1),
                    BilledAmount = 200.00m,
                    Status = ClaimStatus.Pending
                }
            };
            
            context.Users.Add(user);
            context.Claims.AddRange(claims);
            await context.SaveChangesAsync();

            // Act
            var result = await service.GetByUserIdAsync(1);

            // Assert
            Assert.Equal(2, result.Count());
            Assert.All(result, claim => Assert.Equal(1, claim.UserId));
        }

        [Fact]
        public async Task CreateAsync_GeneratesClaimNumber()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var service = new ClaimService(context);
            
            var claim = new Claim
            {
                UserId = 1,
                ServiceDate = DateTime.Today,
                ClaimType = ClaimType.Medical,
                BilledAmount = 275.50m
            };

            // Act
            var result = await service.CreateAsync(claim);

            // Assert
            Assert.NotNull(result.ClaimNumber);
            Assert.StartsWith("CLM-", result.ClaimNumber);
            Assert.Equal(ClaimStatus.Pending, result.Status);
            Assert.True(result.CreatedAt > DateTime.MinValue);
        }

        [Fact]
        public async Task GetRecentClaimsAsync_ReturnsLimitedResults()
        {
            // Arrange
            using var context = GetInMemoryDbContext();
            var service = new ClaimService(context);
            
            // Create 10 claims
            var claims = Enumerable.Range(1, 10).Select(i => new Claim
            {
                Id = i,
                ClaimNumber = $"CLM-TEST-{i:000}",
                UserId = 1,
                ServiceDate = DateTime.Today.AddDays(-i),
                BilledAmount = 100.00m * i,
                Status = ClaimStatus.Approved
            });
            
            context.Claims.AddRange(claims);
            await context.SaveChangesAsync();

            // Act
            var result = await service.GetRecentClaimsAsync(1, 5);

            // Assert
            Assert.Equal(5, result.Count());
            // Should be ordered by service date descending (most recent first)
            var orderedResult = result.OrderByDescending(c => c.ServiceDate);
            Assert.Equal(result, orderedResult);
        }
    }
}
```

#### Controller Unit Tests (`Tests/Controllers/ClaimsControllerTests.cs`)
```csharp
using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using BlueKC.API.Controllers;
using BlueKC.API.Services;
using BlueKC.API.Models;

namespace BlueKC.API.Tests.Controllers
{
    public class ClaimsControllerTests
    {
        private readonly Mock<IClaimService> _mockClaimService;
        private readonly ClaimsController _controller;

        public ClaimsControllerTests()
        {
            _mockClaimService = new Mock<IClaimService>();
            _controller = new ClaimsController(_mockClaimService.Object);
            
            // Mock user context
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, "1"),
                new Claim(ClaimTypes.Email, "test@test.com")
            };
            var identity = new ClaimsIdentity(claims, "TestAuthentication");
            var principal = new ClaimsPrincipal(identity);
            
            _controller.ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = principal }
            };
        }

        [Fact]
        public async Task GetClaims_ReturnsOkWithClaims()
        {
            // Arrange
            var mockClaims = new List<BlueKC.API.Models.Claim>
            {
                new BlueKC.API.Models.Claim
                {
                    Id = 1,
                    ClaimNumber = "CLM-TEST-001",
                    UserId = 1,
                    ServiceDate = DateTime.Today,
                    ClaimType = ClaimType.Medical,
                    BilledAmount = 150.00m,
                    Status = ClaimStatus.Approved
                }
            };

            _mockClaimService.Setup(s => s.GetByUserIdAsync(1))
                .ReturnsAsync(mockClaims);

            // Act
            var result = await _controller.GetClaims();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var claimDtos = Assert.IsAssignableFrom<IEnumerable<ClaimDto>>(okResult.Value);
            Assert.Single(claimDtos);
        }

        [Fact]
        public async Task SubmitClaim_ValidRequest_ReturnsOkWithClaim()
        {
            // Arrange
            var request = new SubmitClaimRequest
            {
                ProviderId = 1,
                ServiceDate = DateTime.Today,
                ClaimType = "Medical",
                BilledAmount = 275.50m,
                Description = "Test claim"
            };

            var mockClaim = new BlueKC.API.Models.Claim
            {
                Id = 1,
                ClaimNumber = "CLM-TEST-001",
                UserId = 1,
                ProviderId = request.ProviderId,
                ServiceDate = request.ServiceDate,
                ClaimType = ClaimType.Medical,
                BilledAmount = request.BilledAmount,
                Status = ClaimStatus.Pending
            };

            _mockClaimService.Setup(s => s.CreateAsync(It.IsAny<BlueKC.API.Models.Claim>()))
                .ReturnsAsync(mockClaim);

            // Act
            var result = await _controller.SubmitClaim(request);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var claimDto = Assert.IsType<ClaimDto>(okResult.Value);
            Assert.Equal("CLM-TEST-001", claimDto.ClaimNumber);
            Assert.Equal(275.50m, claimDto.BilledAmount);
        }

        [Fact]
        public async Task SubmitClaim_InvalidClaimType_ReturnsBadRequest()
        {
            // Arrange
            var request = new SubmitClaimRequest
            {
                ClaimType = "InvalidType",
                BilledAmount = 100.00m,
                ServiceDate = DateTime.Today
            };

            // Act
            var result = await _controller.SubmitClaim(request);

            // Assert
            var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
            Assert.Contains("Invalid claim type", badRequestResult.Value.ToString());
        }

        [Fact]
        public async Task SubmitClaim_NullRequest_ReturnsBadRequest()
        {
            // Act
            var result = await _controller.SubmitClaim(null);

            // Assert
            var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
            Assert.Contains("Request cannot be null", badRequestResult.Value.ToString());
        }
    }
}
```

### Integration Testing

#### Web Application Factory (`Tests/Helpers/TestWebApplicationFactory.cs`)
```csharp
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using BlueKC.API.Data;

namespace BlueKC.API.Tests.Helpers
{
    public class TestWebApplicationFactory<TStartup> : WebApplicationFactory<TStartup> where TStartup : class
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureServices(services =>
            {
                // Remove the app's ApplicationDbContext registration
                var descriptor = services.SingleOrDefault(
                    d => d.ServiceType == typeof(DbContextOptions<ApplicationDbContext>));

                if (descriptor != null)
                {
                    services.Remove(descriptor);
                }

                // Add ApplicationDbContext using an in-memory database for testing
                services.AddDbContext<ApplicationDbContext>(options =>
                {
                    options.UseInMemoryDatabase("InMemoryDbForTesting");
                });

                // Build the service provider
                var sp = services.BuildServiceProvider();

                // Create a scope to obtain a reference to the database context
                using var scope = sp.CreateScope();
                var scopedServices = scope.ServiceProvider;
                var db = scopedServices.GetRequiredService<ApplicationDbContext>();
                var logger = scopedServices.GetRequiredService<ILogger<TestWebApplicationFactory<TStartup>>>();

                // Ensure the database is created
                db.Database.EnsureCreated();

                try
                {
                    // Seed the database with test data
                    SeedTestData(db);
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "An error occurred seeding the database with test messages. Error: {Message}", ex.Message);
                }
            });
        }

        private static void SeedTestData(ApplicationDbContext context)
        {
            context.Users.AddRange(
                new User
                {
                    Id = 1,
                    Email = "test@test.com",
                    FirstName = "Test",
                    LastName = "User",
                    MemberId = "TEST-001",
                    Role = UserRole.Member
                }
            );

            context.HealthcareProviders.AddRange(
                new HealthcareProvider
                {
                    Id = 1,
                    Npi = "1234567890",
                    Name = "Dr. Test Provider",
                    Specialty = "Family Medicine",
                    AcceptingPatients = true,
                    NetworkStatus = NetworkStatus.InNetwork
                }
            );

            context.SaveChanges();
        }
    }
}
```

#### Integration Tests (`Tests/Integration/ClaimsIntegrationTests.cs`)
```csharp
using System.Net.Http.Json;
using System.Text;
using Xunit;
using Microsoft.AspNetCore.Mvc.Testing;
using BlueKC.API.Tests.Helpers;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;

namespace BlueKC.API.Tests.Integration
{
    public class ClaimsIntegrationTests : IClassFixture<TestWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;
        private readonly TestWebApplicationFactory<Program> _factory;

        public ClaimsIntegrationTests(TestWebApplicationFactory<Program> factory)
        {
            _factory = factory;
            _client = _factory.CreateClient();
        }

        private string GenerateJwtToken(int userId = 1, string email = "test@test.com")
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes("test-secret-key-for-jwt-tokens-32-chars");
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new System.Security.Claims.Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                    new System.Security.Claims.Claim(ClaimTypes.Email, email)
                }),
                Expires = DateTime.UtcNow.AddHours(1),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        [Fact]
        public async Task GetClaims_WithValidToken_ReturnsOk()
        {
            // Arrange
            var token = GenerateJwtToken();
            _client.DefaultRequestHeaders.Authorization = 
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);

            // Act
            var response = await _client.GetAsync("/api/claims");

            // Assert
            response.EnsureSuccessStatusCode();
            var claims = await response.Content.ReadFromJsonAsync<ClaimDto[]>();
            Assert.NotNull(claims);
        }

        [Fact]
        public async Task SubmitClaim_ValidData_ReturnsCreated()
        {
            // Arrange
            var token = GenerateJwtToken();
            _client.DefaultRequestHeaders.Authorization = 
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);

            var claimRequest = new SubmitClaimRequest
            {
                ProviderId = 1,
                ServiceDate = DateTime.Today,
                ClaimType = "Medical",
                BilledAmount = 275.50m,
                Description = "Integration test claim"
            };

            // Act
            var response = await _client.PostAsJsonAsync("/api/claims", claimRequest);

            // Assert
            response.EnsureSuccessStatusCode();
            var claim = await response.Content.ReadFromJsonAsync<ClaimDto>();
            Assert.NotNull(claim);
            Assert.Equal(275.50m, claim.BilledAmount);
            Assert.Equal("Medical", claim.ClaimType);
        }

        [Fact]
        public async Task GetClaims_WithoutToken_ReturnsUnauthorized()
        {
            // Act
            var response = await _client.GetAsync("/api/claims");

            // Assert
            Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
        }
    }
}
```

### Running Backend Tests
```bash
# Run all tests
cd backend && dotnet test

# Run tests with coverage
dotnet test --collect:"XPlat Code Coverage"

# Run specific test class
dotnet test --filter "FullyQualifiedName~ClaimServiceTests"

# Run tests with detailed output
dotnet test --logger:console --verbosity normal
```

---

## Python Services Testing

### Testing Framework Setup
Python services use **pytest**, **pytest-asyncio**, and **httpx** for testing.

#### Test Configuration (`python-services/analytics/conftest.py`)
```python
import pytest
import asyncio
from unittest.mock import Mock, patch
import mysql.connector
from app import app

@pytest.fixture
def client():
    """Test client fixture"""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

@pytest.fixture
def mock_db_connection():
    """Mock database connection"""
    mock_connection = Mock()
    mock_cursor = Mock()
    mock_connection.cursor.return_value = mock_cursor
    return mock_connection, mock_cursor

@pytest.fixture
def sample_claims_data():
    """Sample claims data for testing"""
    return [
        {
            'id': 1,
            'claim_number': 'CLM-2024-001',
            'user_id': 1,
            'billed_amount': 150.00,
            'service_date': '2024-03-15',
            'status': 'approved'
        },
        {
            'id': 2,
            'claim_number': 'CLM-2024-002',
            'user_id': 1,
            'billed_amount': 300.00,
            'service_date': '2024-03-20',
            'status': 'pending'
        }
    ]
```

#### Analytics Service Tests (`python-services/analytics/test_analytics.py`)
```python
import pytest
from unittest.mock import patch, Mock
import json
from app import app

class TestAnalyticsService:
    
    def test_health_check(self, client):
        """Test health check endpoint"""
        response = client.get('/health')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert data['service'] == 'analytics'
        assert 'timestamp' in data

    @patch('app.get_db_connection')
    def test_claims_summary_success(self, mock_get_db, client, mock_db_connection, sample_claims_data):
        """Test successful claims summary retrieval"""
        mock_connection, mock_cursor = mock_db_connection
        mock_get_db.return_value = mock_connection
        
        # Mock database queries
        mock_cursor.fetchone.side_effect = [
            {'total_claims': 2},  # Total claims count
            {'total_billed': 450.00, 'total_covered': 360.00, 'total_patient_responsibility': 90.00}  # Amounts
        ]
        mock_cursor.fetchall.side_effect = [
            [{'status': 'approved', 'count': 1}, {'status': 'pending', 'count': 1}],  # Claims by status
            [{'month': '2024-03', 'claim_count': 2, 'total_amount': 450.00}],  # Monthly trend
            [{'specialty': 'Family Medicine', 'claim_count': 2, 'avg_amount': 225.00}]  # Top specialties
        ]
        
        response = client.get('/analytics/claims-summary')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['total_claims'] == 2
        assert len(data['claims_by_status']) == 2
        assert data['amounts']['total_billed'] == 450.00

    @patch('app.get_db_connection')
    def test_claims_summary_db_error(self, mock_get_db, client):
        """Test claims summary with database error"""
        mock_get_db.return_value = None
        
        response = client.get('/analytics/claims-summary')
        assert response.status_code == 500
        
        data = json.loads(response.data)
        assert 'error' in data

    @patch('app.get_db_connection')
    def test_user_insights(self, mock_get_db, client, mock_db_connection):
        """Test user insights endpoint"""
        mock_connection, mock_cursor = mock_db_connection
        mock_get_db.return_value = mock_connection
        
        # Mock user summary query
        mock_cursor.fetchone.return_value = {
            'total_claims': 5,
            'total_billed': 1250.00,
            'total_covered': 1000.00,
            'total_out_of_pocket': 250.00,
            'avg_claim_amount': 250.00
        }
        
        # Mock other queries
        mock_cursor.fetchall.side_effect = [
            [{'claim_type': 'medical', 'count': 3, 'total_amount': 900.00}],  # Claims by type
            [{'month': '2024-03', 'claim_count': 2, 'total_amount': 500.00}],  # Timeline
            [{'provider_name': 'Dr. Test', 'specialty': 'Family Medicine', 'visit_count': 2}]  # Providers
        ]
        
        response = client.get('/analytics/user-insights/123')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['user_id'] == 123
        assert data['summary']['total_claims'] == 5
        assert len(data['claims_by_type']) == 1

class TestCostTrends:
    
    @patch('app.get_db_connection')
    def test_cost_trends_with_predictions(self, mock_get_db, client, mock_db_connection):
        """Test cost trends with prediction generation"""
        mock_connection, mock_cursor = mock_db_connection
        mock_get_db.return_value = mock_connection
        
        # Mock cost trends data
        cost_trends = [
            {'month': '2024-01', 'avg_cost': 200.00, 'min_cost': 50.00, 'max_cost': 500.00, 'claim_count': 10},
            {'month': '2024-02', 'avg_cost': 220.00, 'min_cost': 60.00, 'max_cost': 600.00, 'claim_count': 12},
            {'month': '2024-03', 'avg_cost': 240.00, 'min_cost': 70.00, 'max_cost': 700.00, 'claim_count': 15}
        ]
        
        specialty_costs = [
            {'specialty': 'Cardiology', 'avg_cost': 500.00, 'claim_count': 20},
            {'specialty': 'Family Medicine', 'avg_cost': 200.00, 'claim_count': 50}
        ]
        
        mock_cursor.fetchall.side_effect = [cost_trends, specialty_costs]
        
        response = client.get('/analytics/cost-trends')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert len(data['cost_trends']) == 3
        assert len(data['cost_by_specialty']) == 2
        assert len(data['predictions']) == 6  # 6 months of predictions
```

#### ML Service Tests (`python-services/ml-predictions/test_ml.py`)
```python
import pytest
from unittest.mock import patch, Mock
import json
from app import app
import pandas as pd

class TestMLPredictions:
    
    @patch('app.get_db_connection')
    def test_risk_assessment_with_data(self, mock_get_db, client, mock_db_connection):
        """Test risk assessment with sufficient user data"""
        mock_connection, mock_cursor = mock_db_connection
        mock_get_db.return_value = mock_connection
        
        # Mock user claims data
        user_claims = [
            {
                'id': 1,
                'billed_amount': 500.00,
                'service_date': '2024-11-01',
                'specialty': 'Cardiology',
                'age': 45
            },
            {
                'id': 2,
                'billed_amount': 1200.00,
                'service_date': '2024-10-15',
                'specialty': 'Orthopedics',
                'age': 45
            }
        ]
        
        mock_cursor.fetchall.return_value = user_claims
        
        response = client.get('/ml/risk-assessment/123')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['user_id'] == 123
        assert 'risk_score' in data
        assert 'risk_level' in data
        assert 'recommendations' in data
        assert data['confidence'] == 0.85

    @patch('app.get_db_connection')
    def test_risk_assessment_no_data(self, mock_get_db, client, mock_db_connection):
        """Test risk assessment with no user data"""
        mock_connection, mock_cursor = mock_db_connection
        mock_get_db.return_value = mock_connection
        mock_cursor.fetchall.return_value = []
        
        response = client.get('/ml/risk-assessment/999')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['user_id'] == 999
        assert data['risk_score'] == 0.1
        assert data['risk_level'] == 'Low'
        assert 'No sufficient data' in data['recommendations'][0]

    def test_claim_outcome_prediction_valid(self, client):
        """Test claim outcome prediction with valid data"""
        claim_data = {
            'claim_type': 'medical',
            'billed_amount': 850.00,
            'diagnosis_code': 'Z00.00',
            'procedure_code': '99213'
        }
        
        response = client.post('/ml/claim-outcome-prediction', 
                             data=json.dumps(claim_data),
                             content_type='application/json')
        
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert 'predicted_outcome' in data
        assert 'approval_probability' in data
        assert data['confidence'] == 0.78

    def test_claim_outcome_prediction_invalid(self, client):
        """Test claim outcome prediction with missing fields"""
        claim_data = {
            'claim_type': 'medical',
            # Missing required fields
        }
        
        response = client.post('/ml/claim-outcome-prediction',
                             data=json.dumps(claim_data),
                             content_type='application/json')
        
        assert response.status_code == 400
        
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Missing required field' in data['error']

    @patch('app.get_db_connection')
    def test_cost_prediction(self, mock_get_db, client, mock_db_connection):
        """Test cost prediction for user"""
        mock_connection, mock_cursor = mock_db_connection
        mock_get_db.return_value = mock_connection
        
        # Mock historical claims data
        historical_data = [
            {
                'billed_amount': 200.00,
                'service_date': '2024-09-01',
                'claim_type': 'medical',
                'specialty': 'Family Medicine',
                'age': 35,
                'service_month': 9
            },
            {
                'billed_amount': 300.00,
                'service_date': '2024-10-01', 
                'claim_type': 'medical',
                'specialty': 'Cardiology',
                'age': 35,
                'service_month': 10
            }
        ]
        
        mock_cursor.fetchall.return_value = historical_data
        
        response = client.get('/ml/cost-prediction/123')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['user_id'] == 123
        assert 'predictions' in data
        assert 'next_month' in data['predictions']
        assert 'next_quarter' in data['predictions']
        assert 'next_year' in data['predictions']
        assert data['confidence'] == 0.75
```

### Running Python Tests
```bash
# Run tests for analytics service
cd python-services/analytics
pytest

# Run tests with coverage
pytest --cov=app

# Run tests for ML service
cd python-services/ml-predictions  
pytest

# Run specific test
pytest test_ml.py::TestMLPredictions::test_risk_assessment_with_data

# Run tests with verbose output
pytest -v
```

---

## End-to-End Testing

### E2E Testing Setup
Use **Playwright** for comprehensive end-to-end testing across the entire application.

#### E2E Test Configuration (`e2e/playwright.config.ts`)
```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
```

#### Complete User Journey Tests (`e2e/tests/user-journey.spec.ts`)
```typescript
import { test, expect } from '@playwright/test'

test.describe('Complete User Journey', () => {
  test('user can login, view dashboard, submit claim, and book appointment', async ({ page }) => {
    // 1. Navigate to landing page
    await page.goto('/')
    await expect(page.getByText('From here. For wherever you are.')).toBeVisible()
    
    // 2. Click Member Login
    await page.getByRole('button', { name: 'Member Login' }).click()
    await expect(page).toHaveURL(/.*login/)
    
    // 3. Login with demo account
    await page.getByLabel('Email').fill('john.doe@email.com')
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    
    // 4. Verify dashboard loads
    await expect(page).toHaveURL(/.*dashboard/)
    await expect(page.getByText('Welcome to Blue KC')).toBeVisible()
    await expect(page.getByText('BKC-2024-001')).toBeVisible()
    
    // 5. Navigate to Claims
    await page.getByRole('link', { name: 'Claims' }).click()
    await expect(page).toHaveURL(/.*claims/)
    await expect(page.getByText('Claims Management')).toBeVisible()
    
    // 6. Submit new claim
    await page.getByRole('button', { name: 'Submit New Claim' }).click()
    
    // Fill claim form
    await page.getByLabel('Healthcare Provider').selectOption('1')
    await page.getByLabel('Service Date').fill('2024-12-01')
    await page.getByLabel('Claim Type').selectOption('Medical')
    await page.getByLabel('Billed Amount').fill('275.50')
    await page.getByLabel('Description').fill('Annual physical examination')
    
    await page.getByRole('button', { name: 'Submit Claim' }).click()
    await expect(page.getByText('Claim submitted successfully')).toBeVisible()
    
    // 7. Navigate to Providers
    await page.getByRole('link', { name: 'Providers' }).click()
    await expect(page).toHaveURL(/.*providers/)
    await expect(page.getByText('Provider Directory')).toBeVisible()
    
    // 8. Search for provider
    await page.getByPlaceholder('Search by name, specialty').fill('Dr. Sarah Johnson')
    await expect(page.getByText('Dr. Sarah Johnson')).toBeVisible()
    
    // 9. Book appointment
    await page.getByRole('button', { name: 'Book Appointment' }).first().click()
    await expect(page).toHaveURL(/.*appointments/)
    
    // Fill appointment form (should be pre-populated from provider selection)
    await page.getByLabel('Date').fill('2024-12-15')
    await page.getByLabel('Time').fill('14:30')
    await page.getByLabel('Reason for Visit').fill('Follow-up consultation')
    
    await page.getByRole('button', { name: 'Book Appointment' }).click()
    await expect(page.getByText('Appointment booked successfully')).toBeVisible()
    
    // 10. Verify appointment appears in list
    await expect(page.getByText('Dr. Sarah Johnson')).toBeVisible()
    await expect(page.getByText('Follow-up consultation')).toBeVisible()
    
    // 11. Logout
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL(/.*login/)
  })
  
  test('provider search and filtering works correctly', async ({ page }) => {
    // Login
    await page.goto('/login')
    await page.getByLabel('Email').fill('john.doe@email.com')
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    
    // Navigate to providers
    await page.getByRole('link', { name: 'Providers' }).click()
    
    // Test search functionality
    await page.getByPlaceholder('Search by name, specialty').fill('Cardiology')
    await expect(page.getByText('Dr. Michael Chen')).toBeVisible()
    
    // Test specialty filtering
    await page.getByLabel('Filter providers by specialty').selectOption('Cardiology')
    await expect(page.getByText('Dr. Michael Chen')).toBeVisible()
    
    // Clear filters
    await page.getByLabel('Filter providers by specialty').selectOption('all')
    await page.getByPlaceholder('Search by name, specialty').fill('')
    
    // Verify all providers are shown
    await expect(page.getByText('Dr. Sarah Johnson')).toBeVisible()
    await expect(page.getByText('Dr. Michael Chen')).toBeVisible()
  })

  test('claims workflow with status tracking', async ({ page }) => {
    // Login and navigate to claims
    await page.goto('/login')
    await page.getByLabel('Email').fill('john.doe@email.com')
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.getByRole('link', { name: 'Claims' }).click()
    
    // Verify existing claims are displayed
    await expect(page.getByText('CLM-2024-001001')).toBeVisible()
    await expect(page.getByText('Approved')).toBeVisible()
    
    // Test search functionality
    await page.getByPlaceholder('Search claims').fill('CLM-2024-001001')
    await expect(page.getByText('CLM-2024-001001')).toBeVisible()
    
    // Test status filtering
    await page.getByLabel('All Statuses').selectOption('approved')
    await expect(page.getByText('Approved')).toBeVisible()
    
    // Clear search
    await page.getByPlaceholder('Search claims').fill('')
    await page.getByLabel('All Statuses').selectOption('all')
  })
})
```

#### Performance Tests (`e2e/tests/performance.spec.ts`)
```typescript
import { test, expect } from '@playwright/test'

test.describe('Performance Tests', () => {
  test('dashboard loads within acceptable time', async ({ page }) => {
    const startTime = Date.now()
    
    await page.goto('/login')
    await page.getByLabel('Email').fill('john.doe@email.com')
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    
    await expect(page.getByText('Welcome to Blue KC')).toBeVisible()
    
    const loadTime = Date.now() - startTime
    expect(loadTime).toBeLessThan(5000) // Should load within 5 seconds
  })
  
  test('claims page handles large datasets', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('john.doe@email.com')
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    
    const startTime = Date.now()
    await page.getByRole('link', { name: 'Claims' }).click()
    await expect(page.getByText('Claims Management')).toBeVisible()
    
    const loadTime = Date.now() - startTime
    expect(loadTime).toBeLessThan(3000) // Should load within 3 seconds
  })
})
```

### Running E2E Tests
```bash
# Install Playwright browsers
npx playwright install

# Run all E2E tests
npx playwright test

# Run tests in headed mode
npx playwright test --headed

# Run specific test file
npx playwright test user-journey.spec.ts

# Run tests with debug mode
npx playwright test --debug

# Generate test report
npx playwright show-report
```

---

## Continuous Integration

### GitHub Actions Workflow (`.github/workflows/test.yml`)
```yaml
name: Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  frontend-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: frontend/package-lock.json
    
    - name: Install dependencies
      working-directory: ./frontend
      run: npm ci
    
    - name: Run tests
      working-directory: ./frontend
      run: npm run test:coverage
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./frontend/coverage/lcov.info
        flags: frontend

  backend-tests:
    runs-on: ubuntu-latest
    
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: BlueKC_Root_2024!
          MYSQL_DATABASE: bluekc_demo_test
          MYSQL_USER: bluekc_user
          MYSQL_PASSWORD: BlueKC_User_2024!
        ports:
          - 3306:3306
        options: >-
          --health-cmd="mysqladmin ping -h localhost"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v4
      with:
        dotnet-version: '9.0.x'
    
    - name: Restore dependencies
      working-directory: ./backend
      run: dotnet restore
    
    - name: Build
      working-directory: ./backend
      run: dotnet build --no-restore
    
    - name: Test
      working-directory: ./backend
      run: dotnet test --no-build --verbosity normal --collect:"XPlat Code Coverage"
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./backend/TestResults/*/coverage.cobertura.xml
        flags: backend

  python-tests:
    runs-on: ubuntu-latest
    
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: BlueKC_Root_2024!
          MYSQL_DATABASE: bluekc_demo_test
          MYSQL_USER: bluekc_user
          MYSQL_PASSWORD: BlueKC_User_2024!
        ports:
          - 3306:3306
    
    strategy:
      matrix:
        service: [analytics, ml-predictions]
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.9'
    
    - name: Install dependencies
      working-directory: ./python-services/${{ matrix.service }}
      run: |
        pip install -r requirements.txt
        pip install pytest pytest-cov
    
    - name: Run tests
      working-directory: ./python-services/${{ matrix.service }}
      run: pytest --cov=app
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./python-services/${{ matrix.service }}/coverage.xml
        flags: python-${{ matrix.service }}

  e2e-tests:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Install Playwright Browsers
      run: npx playwright install --with-deps
    
    - name: Start services
      run: |
        npm run dev &
        sleep 30  # Wait for services to start
    
    - name: Run Playwright tests
      run: npx playwright test
    
    - name: Upload Playwright Report
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: playwright-report
        path: playwright-report/
        retention-days: 30
```

### Test Quality Gates
```yaml
# .github/workflows/quality-gates.yml
name: Quality Gates

on:
  pull_request:
    branches: [ main ]

jobs:
  quality-check:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: SonarCloud Scan
      uses: SonarSource/sonarcloud-github-action@master
      env:
        GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
    
    - name: Quality Gate check
      id: sonarqube-quality-gate-check
      uses: sonarqube-quality-gate-action@master
      timeout-minutes: 5
      env:
        SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
    
    - name: Check coverage threshold
      run: |
        if [ "$(echo "${{ steps.test.outputs.coverage }}" | cut -d'%' -f1)" -lt "90" ]; then
          echo "Coverage is below 90% threshold"
          exit 1
        fi
```

---

*Testing documentation complete. The comprehensive documentation package is now ready for GitHub Wiki integration.*