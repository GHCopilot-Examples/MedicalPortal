# Mona's Health Company Portal

Healthcare insurance management portal with **C#, Python, React, and MySQL**.

🔗 **Repository**: [https://github.com/GHCopilot-Examples/AzureDevOps](https://github.com/GHCopilot-Examples/AzureDevOps)

## Features

- 🏥 Claims management
- 🔍 Provider directory with appointment booking
- 📊 Dashboard and analytics
- 👤 Member authentication
- 🎨 Professional dark theme
- 🔒 Container security scanning with Trivy
- 🐳 Unified Docker deployment

## Architecture Overview

### System Architecture - Layered View

```mermaid
graph TB
    subgraph "🌐 Client Layer"
        LP["🏠 Landing Page<br/>(Port 3000)<br/>React + Vite"]
        FE["🖥️ Portal Frontend<br/>(Port 5173)<br/>React + TypeScript + Tailwind"]
    end
    
    subgraph "🔄 Load Balancer / Reverse Proxy Layer"
        NGINX["🔀 Nginx<br/>Reverse Proxy<br/>(Production)"]
    end
    
    subgraph "⚡ API Gateway Layer"
        API["🔧 .NET Core Web API<br/>(Port 5000)<br/>C# + Entity Framework"]
    end
    
    subgraph "🧠 Microservices Layer"
        direction LR
        ANALYTICS["📊 Analytics Service<br/>(Port 8001)<br/>Python Flask"]
        ML["🤖 ML Predictions<br/>(Port 8002)<br/>Python Scikit-learn"]
    end
    
    subgraph "💾 Data Layer"
        DB["🗄️ MySQL Database<br/>(Port 3306)<br/>Healthcare Data"]
    end
    
    subgraph "🚀 Infrastructure Layer"
        DOCKER["🐳 Docker<br/>Containerization"]
        PULUMI["☁️ Pulumi<br/>Infrastructure as Code"]
        GITHUB["🔄 GitHub Actions<br/>CI/CD Pipeline"]
    end
    
    %% Connections
    LP --> NGINX
    FE --> NGINX
    NGINX --> API
    API --> ANALYTICS
    API --> ML
    API --> DB
    ANALYTICS --> DB
    ML --> DB
    
    %% Styling
    classDef frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px,color:#000
    classDef backend fill:#f3e5f5,stroke:#4a148c,stroke-width:2px,color:#000
    classDef data fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px,color:#000
    classDef infra fill:#fff3e0,stroke:#e65100,stroke-width:2px,color:#000
    classDef proxy fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#000
    
    class LP,FE frontend
    class API,ANALYTICS,ML backend
    class DB data
    class DOCKER,PULUMI,GITHUB infra
    class NGINX proxy
```

### Communication Flow Diagram

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant LP as 🏠 Landing Page
    participant FE as 🖥️ Portal Frontend
    participant API as 🔧 .NET API
    participant AN as 📊 Analytics Service
    participant ML as 🤖 ML Service
    participant DB as 🗄️ MySQL DB
    
    Note over U,DB: Authentication Flow
    U->>LP: 1. Visit landing page
    LP->>FE: 2. Redirect to portal login
    FE->>API: 3. POST /api/auth/login
    API->>DB: 4. Validate credentials
    DB-->>API: 5. User data
    API-->>FE: 6. JWT Token
    FE-->>U: 7. Dashboard access
    
    Note over U,DB: Claims Management Flow
    U->>FE: 8. View claims
    FE->>API: 9. GET /api/claims (with JWT)
    API->>DB: 10. Query claims data
    DB-->>API: 11. Claims records
    API->>AN: 12. GET /analytics/claims-trends
    AN->>DB: 13. Aggregate claims data
    DB-->>AN: 14. Analytics data
    AN-->>API: 15. Claims insights
    API-->>FE: 16. Claims + Analytics
    FE-->>U: 17. Rich claims dashboard
    
    Note over U,DB: ML Predictions Flow
    U->>FE: 18. Request cost predictions
    FE->>API: 19. GET /api/predictions/costs
    API->>ML: 20. POST /predict/claim-costs
    ML->>DB: 21. Historical claims data
    DB-->>ML: 22. Training dataset
    ML-->>API: 23. Cost predictions
    API-->>FE: 24. Predicted costs
    FE-->>U: 25. Cost forecasting display
```

### User Journey Flow

```mermaid
flowchart TD
    START([🎯 User Starts Journey])
    
    subgraph "🏠 Landing Experience"
        LAND[🌟 Landing Page Visit]
        LEARN[📖 Learn About Services]
        CTA[🔘 Call-to-Action Click]
    end
    
    subgraph "🔐 Authentication"
        LOGIN[🔑 Login Form]
        AUTH{✅ Authenticated?}
        REGISTER[📝 Registration]
    end
    
    subgraph "📊 Dashboard Experience"
        DASH[🏥 Healthcare Dashboard]
        PROFILE[👤 Profile Overview]
        QUICKSTATS[📈 Quick Health Stats]
    end
    
    subgraph "🏥 Claims Management"
        CLAIMS[📋 View Claims]
        CLAIMDETAIL[🔍 Claim Details]
        NEWCLAIM[➕ Submit New Claim]
        CLAIMTRACK[📍 Track Claim Status]
    end
    
    subgraph "👨‍⚕️ Provider Services"
        PROVIDERS[🏪 Find Providers]
        PROVIDERSEARCH[🔍 Search & Filter]
        APPOINTMENT[📅 Book Appointment]
        HISTORY[📚 Appointment History]
    end
    
    subgraph "🤖 AI-Powered Features"
        ANALYTICS[📊 Personal Analytics]
        PREDICTIONS[🔮 Cost Predictions]
        INSIGHTS[💡 Health Insights]
        RECOMMENDATIONS[🎯 Recommendations]
    end
    
    %% Main Flow
    START --> LAND
    LAND --> LEARN
    LEARN --> CTA
    CTA --> LOGIN
    LOGIN --> AUTH
    AUTH -->|Yes| DASH
    AUTH -->|No| REGISTER
    REGISTER --> LOGIN
    
    %% Dashboard Flows
    DASH --> PROFILE
    DASH --> QUICKSTATS
    DASH --> CLAIMS
    DASH --> PROVIDERS
    DASH --> ANALYTICS
    
    %% Claims Flow
    CLAIMS --> CLAIMDETAIL
    CLAIMS --> NEWCLAIM
    CLAIMS --> CLAIMTRACK
    
    %% Provider Flow
    PROVIDERS --> PROVIDERSEARCH
    PROVIDERSEARCH --> APPOINTMENT
    APPOINTMENT --> HISTORY
    
    %% AI Flow
    ANALYTICS --> PREDICTIONS
    PREDICTIONS --> INSIGHTS
    INSIGHTS --> RECOMMENDATIONS
    
    %% Styling
    classDef landing fill:#e3f2fd,stroke:#1565c0,stroke-width:3px
    classDef auth fill:#f3e5f5,stroke:#7b1fa2,stroke-width:3px
    classDef dashboard fill:#e8f5e8,stroke:#2e7d32,stroke-width:3px
    classDef claims fill:#fff3e0,stroke:#f57c00,stroke-width:3px
    classDef providers fill:#fce4ec,stroke:#c2185b,stroke-width:3px
    classDef ai fill:#f1f8e9,stroke:#558b2f,stroke-width:3px
    classDef start fill:#ffcdd2,stroke:#d32f2f,stroke-width:4px
    
    class LAND,LEARN,CTA landing
    class LOGIN,AUTH,REGISTER auth
    class DASH,PROFILE,QUICKSTATS dashboard
    class CLAIMS,CLAIMDETAIL,NEWCLAIM,CLAIMTRACK claims
    class PROVIDERS,PROVIDERSEARCH,APPOINTMENT,HISTORY providers
    class ANALYTICS,PREDICTIONS,INSIGHTS,RECOMMENDATIONS ai
    class START start
```

### Technical Architecture - Component Interaction

```mermaid
graph LR
    subgraph "🖥️ Frontend Ecosystem"
        direction TB
        LP[🏠 Landing Page<br/>React + Vite<br/>Port 3000]
        FE[🖥️ Portal App<br/>React + TypeScript<br/>Tailwind CSS<br/>Port 5173]
        
        subgraph "Frontend Services"
            API_CLIENT[🔌 API Client<br/>Axios/Fetch]
            AUTH_SERVICE[🔐 Auth Service<br/>JWT Handling]
            ROUTER[🛣️ React Router<br/>SPA Navigation]
        end
        
        FE --> API_CLIENT
        FE --> AUTH_SERVICE
        FE --> ROUTER
    end
    
    subgraph "🔧 Backend Ecosystem"
        direction TB
        WEB_API[🌐 .NET Core Web API<br/>Port 5000]
        
        subgraph "API Controllers"
            AUTH_CTRL[🔑 Auth Controller<br/>JWT Generation]
            CLAIMS_CTRL[📋 Claims Controller<br/>CRUD Operations]
            PROVIDERS_CTRL[👨‍⚕️ Providers Controller<br/>Directory Management]
            APPT_CTRL[📅 Appointments Controller<br/>Booking System]
        end
        
        subgraph "Business Services"
            AUTH_SVC[🔐 Auth Service<br/>User Management]
            CLAIM_SVC[📋 Claim Service<br/>Business Logic]
            PROVIDER_SVC[🏪 Provider Service<br/>Directory Logic]
            USER_SVC[👤 User Service<br/>Profile Management]
        end
        
        subgraph "Data Access"
            EF_CONTEXT[🗃️ EF Core Context<br/>ApplicationDbContext]
            MODELS[📦 Domain Models<br/>User, Claim, Provider, etc.]
        end
        
        WEB_API --> AUTH_CTRL
        WEB_API --> CLAIMS_CTRL
        WEB_API --> PROVIDERS_CTRL
        WEB_API --> APPT_CTRL
        
        AUTH_CTRL --> AUTH_SVC
        CLAIMS_CTRL --> CLAIM_SVC
        PROVIDERS_CTRL --> PROVIDER_SVC
        APPT_CTRL --> USER_SVC
        
        AUTH_SVC --> EF_CONTEXT
        CLAIM_SVC --> EF_CONTEXT
        PROVIDER_SVC --> EF_CONTEXT
        USER_SVC --> EF_CONTEXT
        
        EF_CONTEXT --> MODELS
    end
    
    subgraph "🐍 Python Microservices"
        direction TB
        ANALYTICS_API[📊 Analytics API<br/>Flask + NumPy<br/>Port 8001]
        ML_API[🤖 ML Predictions API<br/>Flask + Scikit-learn<br/>Port 8002]
        
        subgraph "Analytics Features"
            CLAIMS_ANALYTICS[📈 Claims Trends<br/>Statistical Analysis]
            USER_ANALYTICS[👥 User Behavior<br/>Usage Patterns]
            COST_ANALYTICS[💰 Cost Analysis<br/>Expense Tracking]
        end
        
        subgraph "ML Features"
            COST_PREDICTION[💸 Cost Prediction<br/>Random Forest]
            CLAIM_PREDICTION[🔮 Claim Outcome<br/>Classification Model]
            RISK_ASSESSMENT[⚠️ Risk Assessment<br/>Health Scoring]
        end
        
        ANALYTICS_API --> CLAIMS_ANALYTICS
        ANALYTICS_API --> USER_ANALYTICS
        ANALYTICS_API --> COST_ANALYTICS
        
        ML_API --> COST_PREDICTION
        ML_API --> CLAIM_PREDICTION
        ML_API --> RISK_ASSESSMENT
    end
    
    subgraph "🗄️ Data Layer"
        direction TB
        MYSQL[(🗃️ MySQL Database<br/>Port 3306)]
        
        subgraph "Database Schema"
            USERS_TABLE[👥 Users Table<br/>Authentication & Profiles]
            CLAIMS_TABLE[📋 Claims Table<br/>Insurance Claims]
            PROVIDERS_TABLE[🏥 Providers Table<br/>Healthcare Directory]
            APPOINTMENTS_TABLE[📅 Appointments Table<br/>Booking Records]
            PLANS_TABLE[📄 Insurance Plans<br/>Coverage Details]
        end
        
        MYSQL --> USERS_TABLE
        MYSQL --> CLAIMS_TABLE
        MYSQL --> PROVIDERS_TABLE
        MYSQL --> APPOINTMENTS_TABLE
        MYSQL --> PLANS_TABLE
    end
    
    %% Cross-layer connections
    API_CLIENT --> WEB_API
    WEB_API --> ANALYTICS_API
    WEB_API --> ML_API
    EF_CONTEXT --> MYSQL
    ANALYTICS_API --> MYSQL
    ML_API --> MYSQL
    
    %% Styling
    classDef frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef backend fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef python fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef database fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef service fill:#fce4ec,stroke:#ad1457,stroke-width:2px
    
    class LP,FE,API_CLIENT,AUTH_SERVICE,ROUTER frontend
    class WEB_API,AUTH_CTRL,CLAIMS_CTRL,PROVIDERS_CTRL,APPT_CTRL,AUTH_SVC,CLAIM_SVC,PROVIDER_SVC,USER_SVC,EF_CONTEXT,MODELS backend
    class ANALYTICS_API,ML_API,CLAIMS_ANALYTICS,USER_ANALYTICS,COST_ANALYTICS,COST_PREDICTION,CLAIM_PREDICTION,RISK_ASSESSMENT python
    class MYSQL,USERS_TABLE,CLAIMS_TABLE,PROVIDERS_TABLE,APPOINTMENTS_TABLE,PLANS_TABLE database
```

### Deployment Architecture

```mermaid
graph TB
    subgraph "🌐 Production Environment"
        direction TB
        
        subgraph "🔀 Load Balancer"
            LB[⚖️ Load Balancer<br/>Nginx/CloudFlare]
        end
        
        subgraph "🐳 Container Orchestration"
            direction LR
            
            subgraph "Web Tier"
                WEB1[🌐 Web Container 1<br/>Frontend + API<br/>Port 80]
                WEB2[🌐 Web Container 2<br/>Frontend + API<br/>Port 80]
            end
            
            subgraph "Service Tier"
                ANALYTICS_CONTAINER[📊 Analytics Service<br/>Python Flask<br/>Port 8001]
                ML_CONTAINER[🤖 ML Service<br/>Python Scikit-learn<br/>Port 8002]
            end
        end
        
        subgraph "💾 Database Tier"
            PRIMARY_DB[(🗄️ MySQL Primary<br/>Port 3306)]
            REPLICA_DB[(🗄️ MySQL Replica<br/>Read-Only)]
        end
        
        subgraph "☁️ Cloud Infrastructure"
            STORAGE[📦 Blob Storage<br/>File Assets]
            BACKUP[💾 Database Backup<br/>Automated Snapshots]
            MONITOR[📊 Monitoring<br/>Application Insights]
        end
    end
    
    subgraph "🚀 CI/CD Pipeline"
        direction LR
        GIT[📝 Git Repository<br/>Source Control]
        BUILD[🔨 GitHub Actions<br/>Build & Test]
        SECURITY[🔒 Security Scan<br/>Trivy Container Scan]
        DEPLOY[🚀 Deploy<br/>Pulumi IaC]
    end
    
    subgraph "👥 Development"
        DEV[💻 Developer<br/>Local Environment]
        LOCAL_STACK[🏠 Local Stack<br/>Docker Compose]
    end
    
    %% Flow connections
    LB --> WEB1
    LB --> WEB2
    WEB1 --> ANALYTICS_CONTAINER
    WEB1 --> ML_CONTAINER
    WEB2 --> ANALYTICS_CONTAINER
    WEB2 --> ML_CONTAINER
    WEB1 --> PRIMARY_DB
    WEB2 --> PRIMARY_DB
    ANALYTICS_CONTAINER --> REPLICA_DB
    ML_CONTAINER --> REPLICA_DB
    PRIMARY_DB --> REPLICA_DB
    
    %% Infrastructure connections
    WEB1 --> STORAGE
    WEB2 --> STORAGE
    PRIMARY_DB --> BACKUP
    WEB1 --> MONITOR
    WEB2 --> MONITOR
    
    %% CI/CD Flow
    DEV --> GIT
    GIT --> BUILD
    BUILD --> SECURITY
    SECURITY --> DEPLOY
    DEPLOY --> WEB1
    DEPLOY --> WEB2
    
    %% Development
    DEV --> LOCAL_STACK
    
    %% Styling
    classDef loadbalancer fill:#ffcdd2,stroke:#c62828,stroke-width:3px
    classDef container fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef database fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef cloud fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef cicd fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef dev fill:#f1f8e9,stroke:#558b2f,stroke-width:2px
    
    class LB loadbalancer
    class WEB1,WEB2,ANALYTICS_CONTAINER,ML_CONTAINER container
    class PRIMARY_DB,REPLICA_DB database
    class STORAGE,BACKUP,MONITOR cloud
    class GIT,BUILD,SECURITY,DEPLOY cicd
    class DEV,LOCAL_STACK dev
```

## Demo Login

- **Email**: <john.doe@email.com>
- **Password**: Password123!

## Tech Stack

- **Backend**: C# .NET 9 Web API with Entity Framework Core
- **Frontend**: React 18 with TypeScript, Vite, Tailwind CSS
- **Python Services**: Analytics and ML prediction services
- **Database**: MySQL 8.0
- **Security**: Trivy container scanning via GitHub Actions

## Quick Start - Development

```bash
# Clone repository
git clone https://github.com/GHCopilot-Examples/AzureDevOps.git
cd monas-health-demo

# Start both landing page and portal
npm run dev
```

This starts:

- Landing Page: <http://localhost:3000> (Marketing site with login redirect)
- Portal Frontend: <http://localhost:5173> (Main healthcare application)
- Backend API: <http://localhost:5000>
- Database: MySQL on port 3306

## Docker Deployment

For production deployment, use the unified Docker container:

```bash
# Build the container
docker build -t monas-health-portal .

# Run with external MySQL database
docker run -d -p 80:80 \
  -e ConnectionStrings__DefaultConnection="server=your-db-host;database=monas_health_demo;user=username;password=password" \
  monas-health-portal

# Run with development database
docker run -d -p 80:80 \
  --link mysql-container:database \
  -e ConnectionStrings__DefaultConnection="server=database;database=monas_health_demo;user=root;password=your-password" \
  monas-health-portal
```

Container includes:

- Landing page served at `/`
- Portal application served at `/portal`
- API endpoints at `/api/`
- Health check endpoint at `/api/health`
- Nginx reverse proxy

## Prerequisites

- Node.js 18+
- .NET 9 SDK
- Docker (for containerized deployment)

## Project Structure

```text
monas_health_demo/
├── landingPage/                  # Marketing landing page (port 3000)
├── frontend/                     # Main portal app (port 5173)
├── backend/MonasHealthCompany.API/           # C# .NET Web API (port 5000)
├── python-services/              # Analytics & ML services
├── database/init-scripts/        # MySQL schema & seed data
├── .github/workflows/            # CI/CD and security workflows
└── Dockerfile                    # Unified container build
```

## Development

```bash
# Start both applications
npm run dev

# Individual services
npm run dev:landing     # Landing page only (port 3000)
npm run dev:portal      # Main portal (backend + frontend)
npm run dev:frontend    # Portal frontend only
npm run dev:backend     # .NET API only

# Build for production
npm run build
```

## Security

The project includes automated container security scanning:

- **Trivy scanning** via GitHub Actions on push/PR
- **SARIF reporting** for security findings
- **Critical/High severity** filtering for security alerts

## Database

MySQL database includes:

- Users and authentication
- Healthcare claims
- Provider directory
- Appointments
- Insurance plans

**Connection**: localhost:3306 (monas_health_demo database)

---

Mona's Health Company Portal - Professional healthcare management system.

## Dual Repository Setup

This project is designed with **dual CI/CD platform support**, allowing teams to choose between **GitHub Actions** or **Azure DevOps** while maintaining the same codebase and deployment capabilities. This flexible approach accommodates different organizational preferences and existing DevOps infrastructure.

### 🔄 Platform Support Overview

| Platform | Status | Features |
|----------|--------|----------|
| **🐙 GitHub Actions** | ✅ **Fully Implemented** | Complete workflows with 90% test coverage enforcement |
| **🔷 Azure DevOps** | 🚧 **Ready for Setup** | Pipeline templates prepared for implementation |

### 📁 Repository Structure

```text
├── .github/workflows/           # GitHub Actions workflows (implemented)
│   ├── comprehensive-testing.yml   # Full test suite with coverage enforcement
│   ├── container-scanning.yml      # Trivy security scanning  
│   ├── deploy-to-azure.yml        # Azure deployment (template)
│   └── infrastructure-preview.yml # Infrastructure validation (template)
├── .azure-pipelines/           # Azure DevOps pipelines (templates)
│   ├── comprehensive-testing.yml   # Test pipeline template
│   └── container-scanning.yml      # Security scanning template
└── infra/                      # Pulumi Infrastructure as Code
    ├── index.ts                    # Azure/AWS infrastructure definitions
    └── package.json                # Infrastructure dependencies
```

### 🐙 GitHub Actions Implementation

**Current Status**: Fully operational with production-ready workflows

#### Available Workflows

1. **Comprehensive Testing** (`comprehensive-testing.yml`)
   - ✅ Multi-platform testing (.NET, React, Python)
   - ✅ 90% code coverage enforcement
   - ✅ MySQL service integration
   - ✅ Parallel job execution
   - ✅ Coverage reports and artifacts

2. **Container Security Scanning** (`container-scanning.yml`)
   - ✅ Trivy vulnerability scanning
   - ✅ SARIF report generation
   - ✅ GitHub Security tab integration
   - ✅ Critical/High severity filtering

#### GitHub Actions Setup

```bash
# Repository is ready to use - workflows trigger automatically on:
# - Push to main/develop branches
# - Pull requests to main branch
# - Manual workflow dispatch

# View workflow status
gh workflow list
gh run list --workflow="Comprehensive Test Suite"
```

### 🔷 Azure DevOps Setup

**Current Status**: Template files prepared, ready for Azure DevOps configuration

#### Setup Instructions

1. **Import Repository to Azure DevOps**
   ```bash
   # In Azure DevOps project
   # 1. Go to Repos → Import repository
   # 2. Use: https://github.com/GHCopilot-Examples/AzureDevOps
   # 3. Configure authentication
   ```

2. **Configure Azure Pipelines**
   ```yaml
   # Copy content from .github/workflows/ to .azure-pipelines/
   # Adapt GitHub Actions syntax to Azure Pipelines YAML
   
   # Example pipeline structure:
   trigger:
     branches:
       include:
         - main
         - develop
   
   pool:
     vmImage: 'ubuntu-latest'
   
   # Add stages for build, test, and deploy
   ```

3. **Set Up Service Connections**
   - Azure Resource Manager connection for deployments
   - Container registry connection for image publishing
   - MySQL database connection for testing

#### Azure DevOps Benefits

- **Enterprise Integration**: Native integration with Azure AD and enterprise tools
- **Advanced Work Item Tracking**: Comprehensive project management capabilities
- **Azure-Native Deployment**: Seamless integration with Azure services
- **Enterprise Security**: Advanced security and compliance features

### 🔄 Platform Comparison & Selection Guide

#### Choose **GitHub Actions** when:
- ✅ Already using GitHub for source control
- ✅ Prefer open-source and community-driven tools
- ✅ Want built-in security scanning and dependency management
- ✅ Need marketplace actions and extensive community support
- ✅ Favor simplicity and ease of setup

#### Choose **Azure DevOps** when:
- ✅ Using Microsoft ecosystem (Azure, Office 365)
- ✅ Need advanced work item tracking and project management
- ✅ Require enterprise-grade security and compliance
- ✅ Have existing Azure DevOps investments
- ✅ Need advanced testing and release management

### 🚀 Migration Between Platforms

#### GitHub Actions → Azure DevOps
```bash
# 1. Copy workflow logic from .github/workflows/ to .azure-pipelines/
# 2. Convert GitHub Actions syntax to Azure Pipelines YAML
# 3. Set up Azure service connections
# 4. Configure variable groups for secrets
# 5. Test pipelines with feature branch
```

#### Azure DevOps → GitHub Actions
```bash
# 1. Copy pipeline logic from .azure-pipelines/ to .github/workflows/
# 2. Convert Azure Pipelines syntax to GitHub Actions
# 3. Set up GitHub repository secrets
# 4. Configure GitHub environments if needed
# 5. Test workflows with pull request
```

### 🏗️ Infrastructure Deployment

Both platforms support Infrastructure as Code using **Pulumi**:

```bash
# Deploy infrastructure (works with both platforms)
cd infra
npm install
pulumi up

# Supported cloud providers:
# - Azure (recommended for Azure DevOps)
# - AWS (works with both platforms)
# - Google Cloud (works with both platforms)
```

### 🔒 Security Scanning

Both platforms implement identical security measures:

- **Container Scanning**: Trivy vulnerability assessment
- **Dependency Scanning**: NPM and NuGet package analysis  
- **SARIF Integration**: Security findings in platform security tabs
- **Compliance**: Critical/High severity filtering

### 💡 Benefits of Dual Repository Setup

1. **🔄 Platform Flexibility**: Switch between CI/CD platforms without code changes
2. **🏢 Enterprise Readiness**: Support both open-source and enterprise environments
3. **👥 Team Choice**: Let teams use their preferred DevOps tools
4. **📈 Scalability**: Easy migration as organizational needs evolve
5. **🔧 Standardization**: Consistent deployment patterns across platforms
6. **⚡ Efficiency**: Leverage best features of each platform

### 🎯 Getting Started

**New to the project?** Choose based on your current setup:

- **Using GitHub?** → Continue with GitHub Actions (zero setup required)
- **Using Azure DevOps?** → Follow Azure DevOps setup instructions above
- **Undecided?** → Start with GitHub Actions for simplicity, migrate later if needed

Both paths lead to the same powerful healthcare management portal with identical features and security standards.
