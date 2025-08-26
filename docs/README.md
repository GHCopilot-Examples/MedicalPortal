# BlueKC Healthcare Portal - Complete Documentation

## Table of Contents

1. [Application Overview](#application-overview)
2. [Architecture and Components](#architecture-and-components)
3. [Frontend Documentation](#frontend-documentation)
4. [Backend API Documentation](#backend-api-documentation)  
5. [Python Services Documentation](#python-services-documentation)
6. [Database Documentation](#database-documentation)
7. [Setup and Deployment](#setup-and-deployment)
8. [Testing Guide](#testing-guide)

---

## Application Overview

The BlueKC Healthcare Portal is a comprehensive healthcare insurance management system built with modern web technologies. It provides healthcare insurance members with tools to manage their claims, find providers, schedule appointments, and track their healthcare expenses.

### Key Features
- **Member Authentication** - Secure login system with role-based access
- **Claims Management** - Submit, track, and manage insurance claims
- **Provider Directory** - Search and discover healthcare providers
- **Appointment Scheduling** - Book and manage healthcare appointments  
- **Analytics Dashboard** - Personalized health insights and statistics
- **ML-Powered Features** - Risk assessment, cost predictions, and recommendations

### Technology Stack
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: C# .NET 9 Web API + Entity Framework Core
- **Python Services**: Flask + scikit-learn for analytics and ML
- **Database**: MySQL 8.0
- **Security**: JWT authentication, container scanning with Trivy

---

## Architecture and Components

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Landing Page   │    │  Frontend App   │    │  Backend API    │
│  (Port 3000)    │    │  (Port 5173)    │    │  (Port 5000)    │
│  Marketing Site │    │  Main Portal    │    │  REST API       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
         ┌─────────────────────────────────────────────────┐
         │                                                 │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Analytics      │    │  ML Predictions │    │  MySQL Database │
│  Service        │    │  Service        │    │  (Port 3306)    │
│  (Port 8001)    │    │  (Port 8002)    │    │  Data Storage   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Component Structure

```
bluekc_demo/
├── landingPage/                  # Marketing landing page
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── sections/             # Page sections (Hero, Services, About)
│   │   └── App.tsx               # Main landing page app
├── frontend/                     # Main portal application  
│   ├── src/
│   │   ├── components/           # UI components (Layout)
│   │   ├── pages/                # Page components (Dashboard, Claims, etc.)
│   │   ├── services/             # API communication
│   │   └── App.tsx               # Main portal app
├── backend/BlueKC.API/           # C# .NET Web API
│   ├── Controllers/              # API endpoints
│   ├── Services/                 # Business logic
│   ├── Models/                   # Data models
│   └── Data/                     # Database context
├── python-services/              # Analytics & ML services
│   ├── analytics/                # Claims analytics service
│   └── ml-predictions/           # Machine learning service
└── database/                     # Database scripts
    └── init-scripts/             # Schema and seed data
```

---

## Documentation Index

### 📖 Detailed Documentation

#### [Frontend Documentation](./Frontend-Documentation.md)
Complete guide to the React/TypeScript frontend application including:
- **Landing Page**: Marketing site with hero section and service highlights
- **Portal Application**: Main healthcare management interface
- **Core Components**: Login, Dashboard, Claims, Providers, Appointments
- **UI Elements**: Detailed breakdown of each interface component
- **State Management**: Authentication and data flow
- **Styling System**: Tailwind CSS configuration and design tokens

#### [Backend API Documentation](./Backend-API-Documentation.md)
Comprehensive guide to the .NET Web API backend including:
- **Authentication System**: JWT-based security with role management
- **API Endpoints**: Complete REST API documentation with examples
- **Data Models**: Entity relationships and database schemas
- **Service Layer**: Business logic implementation
- **Error Handling**: Standardized error responses and validation
- **Security Features**: Authorization, data protection, and HIPAA compliance

#### [Python Services Documentation](./Python-Services-Documentation.md)
Machine learning and analytics services documentation including:
- **Analytics Service**: Claims analytics, cost trends, and reporting
- **ML Predictions Service**: Risk assessment, cost prediction, and recommendations
- **API Endpoints**: Complete service endpoint documentation
- **ML Algorithms**: Risk scoring models and prediction algorithms
- **Data Processing**: ETL processes and data transformation
- **Performance Optimization**: Caching and query optimization

#### [Database Documentation](./Database-Documentation.md)
Complete database schema and architecture documentation including:
- **Schema Design**: Table structures, relationships, and constraints
- **Data Models**: Entity definitions and business logic
- **Query Optimization**: Indexes, performance tuning, and best practices
- **Security**: Access control, encryption, and audit trails
- **Sample Data**: Demo accounts and test scenarios
- **Backup/Recovery**: Database maintenance and disaster recovery

#### [Setup & Deployment Documentation](./Setup-Deployment-Documentation.md)
Complete setup and deployment guide including:
- **Quick Start**: One-command development setup
- **Development Workflow**: Individual service management
- **Production Deployment**: Docker, Azure, and Kubernetes configurations
- **Environment Configuration**: Settings management and secrets
- **Monitoring & Logging**: Health checks and observability setup
- **Troubleshooting**: Common issues and debug procedures

#### [Testing Documentation](./Testing-Documentation.md)
Comprehensive testing strategy and implementation including:
- **Unit Testing**: Component and service-level tests
- **Integration Testing**: API and database integration tests
- **End-to-End Testing**: Complete user journey automation
- **Performance Testing**: Load testing and optimization
- **CI/CD Integration**: Automated testing pipelines
- **Quality Gates**: Coverage thresholds and quality metrics

---

## Quick Reference

### 🚀 Getting Started
```bash
# Clone and start the application
git clone https://github.com/GHCopilot-Examples/AzureDevOps.git
cd AzureDevOps
npm run dev
```

### 🔑 Demo Accounts
- **Member**: john.doe@email.com / Password123!
- **Provider**: jane.smith@email.com / Password123!
- **Admin**: admin@bluekc.com / Password123!

### 🌐 Service URLs
- **Landing Page**: http://localhost:3000
- **Frontend Portal**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/swagger
- **Analytics Service**: http://localhost:8001
- **ML Service**: http://localhost:8002
- **Database**: localhost:3306

### 🏗️ Architecture Overview
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Landing Page   │    │  Frontend App   │    │  Backend API    │
│  (React)        │    │  (React/TS)     │    │  (.NET Core)    │
│  Port 3000      │    │  Port 5173      │    │  Port 5000      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Analytics      │    │  ML Predictions │    │  MySQL Database │
│  (Python/Flask) │    │  (Python/Flask) │    │  (MySQL 8.0)    │
│  Port 8001      │    │  Port 8002      │    │  Port 3306      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 📊 Key Features
- **🏥 Claims Management**: Submit, track, and manage insurance claims
- **🔍 Provider Directory**: Search and discover healthcare providers
- **📅 Appointment Scheduling**: Book and manage healthcare appointments
- **📈 Analytics Dashboard**: Personalized health insights and statistics
- **🤖 ML-Powered Features**: Risk assessment, cost predictions, and recommendations
- **🔒 Security**: JWT authentication, RBAC, and HIPAA compliance
- **🐳 Containerization**: Docker deployment and orchestration
- **✅ Testing**: Comprehensive unit, integration, and E2E testing

### 🛠️ Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: .NET 9, Entity Framework Core, MySQL
- **Python Services**: Flask, scikit-learn, pandas, numpy
- **Database**: MySQL 8.0 with optimized schemas
- **Security**: JWT tokens, BCrypt password hashing
- **Testing**: Vitest, xUnit, pytest, Playwright
- **DevOps**: Docker, GitHub Actions, Azure deployment

---

## Code Examples

### Frontend Component Example
```typescript
// Dashboard component with real-time data
const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null)
  const [claims, setClaims] = useState<Claim[]>([])
  
  useEffect(() => {
    fetchUserData()
    fetchRecentClaims()
  }, [])

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <WelcomeHeader user={user} />
        <StatisticsCards claims={claims} />
        <RecentActivity />
        <HealthInsights />
      </div>
    </div>
  )
}
```

### Backend API Example
```csharp
[HttpPost("claims")]
[Authorize]
public async Task<IActionResult> SubmitClaim([FromBody] SubmitClaimRequest request)
{
    try
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var claim = new Claim
        {
            ClaimNumber = GenerateClaimNumber(),
            UserId = int.Parse(userId),
            ServiceDate = request.ServiceDate,
            ClaimType = Enum.Parse<ClaimType>(request.ClaimType),
            BilledAmount = request.BilledAmount,
            Status = ClaimStatus.Pending
        };

        var result = await _claimService.CreateAsync(claim);
        return Ok(MapToClaimDto(result));
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Failed to submit claim for user {UserId}", userId);
        return BadRequest(new { message = "Failed to submit claim" });
    }
}
```

### Python ML Service Example
```python
@app.route('/ml/risk-assessment/<int:user_id>', methods=['GET'])
def assess_user_risk(user_id):
    try:
        # Get user's claims data
        user_claims = get_user_claims_data(user_id)
        
        if not user_claims:
            return jsonify({
                'user_id': user_id,
                'risk_score': 0.1,
                'risk_level': 'Low',
                'recommendations': ['No sufficient data for risk assessment']
            })
        
        # Calculate risk factors
        risk_score = calculate_risk_score(user_claims)
        risk_level = determine_risk_level(risk_score)
        recommendations = generate_recommendations(user_claims, risk_score)
        
        return jsonify({
            'user_id': user_id,
            'risk_score': round(risk_score, 3),
            'risk_level': risk_level,
            'recommendations': recommendations,
            'confidence': 0.85
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

### Database Schema Example
```sql
CREATE TABLE claims (
    id INT PRIMARY KEY AUTO_INCREMENT,
    claim_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    provider_id INT,
    service_date DATE NOT NULL,
    claim_type ENUM('medical', 'prescription', 'dental', 'vision') DEFAULT 'medical',
    billed_amount DECIMAL(10,2) NOT NULL,
    covered_amount DECIMAL(10,2),
    patient_responsibility DECIMAL(10,2),
    status ENUM('pending', 'approved', 'denied', 'processing', 'paid') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE SET NULL,
    INDEX idx_user_claims (user_id, status),
    INDEX idx_service_date (service_date)
);
```

---

## Contributing

### Development Setup
1. Fork the repository
2. Clone your fork locally
3. Run `npm run dev` to start all services
4. Make your changes
5. Run tests with `npm test`
6. Submit a pull request

### Code Standards
- **TypeScript**: Strict mode enabled
- **C#**: Follow .NET coding conventions
- **Python**: PEP 8 style guide
- **Testing**: Minimum 90% code coverage
- **Documentation**: Update docs for new features

### Reporting Issues
Please use the GitHub issue tracker to report bugs or request features. Include:
- Detailed description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, browser, etc.)

---

**BlueKC Healthcare Portal** - A comprehensive healthcare insurance management system built with modern web technologies and best practices.