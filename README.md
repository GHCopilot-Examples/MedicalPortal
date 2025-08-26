# A comprehensive healthcare insurance management portal with professional dark theme design inspired by n8n.io. This application features modern full-stack architecture with **C#, Python, React, and MySQL**, showcasing a production-ready healthcare insurance interface with claims management, provider directory, and analytics dashboard.

🔗 **GitHub Repository**: [https://github.com/GHCopilot-Examples/AzureDevOps](https://github.com/GHCopilot-Examples/AzureDevOps)

## 📋 Current Statuse KC: Health Insurance Kansas City Portal

A comprehensive healthcare insurance management portal with professional dark theme design inspired by n8n.io. This application features modern full-stack architecture with C#, Python, React, and MySQL, showcasing a production-ready healthcare insurance interface with claims management, provider directory, and analytics dashboard.

## � Current Status

### ✅ **Production Ready**: Version Control Established
- Git repository initialized with comprehensive history
- All services running and validated
- Professional dark theme implementation complete
- Authentication system working with proper JWT handling
- Database populated with realistic healthcare test data

### ✅ **Working Services**
- **Frontend**: ✅ http://localhost:3001 (React with professional dark theme)
- **Backend API**: ✅ http://localhost:5000 (C# .NET 8 with authentication)
- **Database**: ✅ MySQL running in Docker with healthcare schema
- **Analytics**: ✅ Python service on port 5001
- **ML Predictions**: ✅ Python service on port 5002

### ✅ **Professional Design Features**
- **Dark Theme**: Professional n8n.io-inspired design with gray-900 backgrounds
- **Responsive UI**: Tailwind CSS with mobile-first approach
- **Accessibility**: WCAG compliant forms and navigation
- **Modern Components**: Clean cards, buttons, and form styling

## 🔐 Demo Accounts

### Test Member Account
- **Email**: john.doe@email.com
- **Password**: Password123!

### Test Provider Account  
- **Email**: jane.smith@email.com
- **Password**: Password123!

---

### Tech Stack

- **Backend**: C# .NET 8 Web API with Entity Framework Core
- **Frontend**: React 18 with TypeScript, Vite, and Tailwind CSS
- **Python Services**: Flask microservices for analytics and ML predictions
- **Database**: MySQL 8.0 in Docker container
- **Development**: Single command startup with docker-compose

### Key Features

- 🏥 **Healthcare Claims Management** - View, track, and manage insurance claims
- 🔍 **Provider Directory** - Search and find in-network healthcare providers
- 📊 **Analytics Dashboard** - Real-time insights and healthcare spending analytics
- 🤖 **ML Predictions** - Risk assessment and cost predictions using Python ML services
- 👤 **Member Portal** - Secure member authentication and profile management
- 📱 **Responsive Design** - Professional UI built with Tailwind CSS
- 🐳 **Containerized Database** - MySQL running in Docker for easy development

## 🚀 Quick Start

### Prerequisites

- Node.js (v18+)
- .NET 8 SDK
- Python 3.11+
- Docker and Docker Compose
- Git

### One Command Setup

```bash
# Clone the repository
git clone https://github.com/GHCopilot-Examples/AzureDevOps.git
cd bluekc_demo

# Install all dependencies and start services
npm run setup
```

### Start Development Environment

```bash
# Start all services (frontend, backend, python services, and database)
npm run dev
```

This single command will start:

- **Frontend**: React app at <http://localhost:5173>
- **Backend**: .NET API at <http://localhost:5000>
- **Analytics Service**: Python Flask at <http://localhost:5001>
- **ML Service**: Python Flask at <http://localhost:5002>
- **MySQL Database**: Available at localhost:3306
- **phpMyAdmin**: Database UI at <http://localhost:8080>

## 📁 Project Structure

```text
bluekc_demo/
├── backend/                    # C# .NET Web API
│   └── BlueKC.API/
│       ├── Controllers/        # API controllers
│       ├── Models/            # Entity models
│       ├── Services/          # Business logic
│       └── Data/              # Database context
├── frontend/                   # React TypeScript app
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   └── hooks/            # Custom React hooks
│   └── public/               # Static assets
├── python-services/           # Python microservices
│   ├── analytics/            # Healthcare analytics service
│   └── ml-predictions/       # ML prediction service
├── database/                  # Database initialization
│   └── init-scripts/         # SQL schema and seed data
├── docker-compose.yml        # Docker services configuration
└── package.json             # Root package with scripts
```

### Development Commands

```bash
# Start all Docker services (MySQL, Python services)
docker compose up -d

# Start backend API
cd backend/BlueKC.API && dotnet run
# Backend runs on http://localhost:5000

# Start frontend
cd frontend && npm install && npm run dev
# Frontend runs on http://localhost:3001

# Check all services
curl http://localhost:5000/health  # Backend health
curl http://localhost:5001/health  # Analytics service  
curl http://localhost:5002/health  # ML service
```

## 🏗️ Architecture & Current State

```bash
# Install all dependencies
npm run install:all

# Start all services in development mode
npm run dev

# Start individual services
npm run dev:frontend        # React app only
npm run dev:backend         # .NET API only
npm run dev:python         # Python services only

# Build for production
npm run build
npm run build:frontend
npm run build:backend

# Database operations
npm run migrate            # Run Entity Framework migrations
npm run seed              # Seed database with demo data

# Stop all services
npm run stop
```

## 🗄️ Database

The application uses MySQL with a comprehensive healthcare schema including:

- **Users** - Member authentication and profiles
- **Claims** - Insurance claims with status tracking
- **Healthcare Providers** - Provider directory with specialties
- **Insurance Plans** - Plan details and coverage
- **Prescriptions** - Medication tracking
- **Appointments** - Appointment scheduling

### Access Database

- **phpMyAdmin**: <http://localhost:8080>
- **Direct Connection**:
  - Host: localhost:3306
  - Database: bluekc_demo
  - Username: bluekc_user
  - Password: BlueKC_User_2024!

## 🧠 ML & Analytics Features

### Analytics Service (Python)

- Claims summary and trends
- User spending insights
- Cost analysis by specialty
- Monthly claim patterns

### ML Prediction Service (Python)

- **Risk Assessment** - Predicts member health risk based on claims history
- **Cost Prediction** - Forecasts future healthcare costs
- **Claim Outcome Prediction** - Estimates claim approval likelihood
- **Provider Recommendations** - Suggests providers based on user preferences

## 🎨 UI/UX Features

### Professional Healthcare Design

- **BlueKC-inspired color palette** with healthcare-focused blues and teals
- **Responsive design** that works on desktop, tablet, and mobile
- **Accessibility** compliant with healthcare standards
- **Professional typography** using Inter font family
- **Status indicators** with color-coded claim statuses
- **Interactive charts** for data visualization

### Key UI Components

- Claims dashboard with filtering and search
- Provider search with specialty and location filters
- Analytics charts showing spending trends
- Risk assessment visualizations
- Responsive navigation with member context

## 🔐 Authentication & Security

- **JWT-based authentication** with secure token storage
- **Role-based access control** (Member, Provider, Admin)
- **Password hashing** using BCrypt
- **CORS configuration** for secure cross-origin requests
- **Input validation** and sanitization

## 📊 Demo Data

The application includes realistic demo data:

- **4 sample users** with different profiles
- **8 healthcare providers** across various specialties
- **4 insurance plans** with different coverage levels
- **Sample claims** showing various statuses and amounts
- **Prescriptions and appointments** for realistic user journeys

### Demo Login Credentials

```text
Email: john.doe@email.com
Password: password123

Email: jane.smith@email.com  
Password: password123

Email: admin@bluekc.com
Password: admin123
```

## 🚀 Deployment

### Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Production deployment
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment

1. **Database**: Deploy MySQL with provided schema
2. **Backend**: Deploy .NET API to your hosting service
3. **Frontend**: Build React app and deploy to CDN/web server
4. **Python Services**: Deploy Flask apps to container platform

## 🧪 Testing

```bash
# Run backend tests
cd backend && dotnet test

# Run frontend tests
cd frontend && npm test

# Run Python service tests
cd python-services/analytics && python -m pytest
cd python-services/ml-predictions && python -m pytest
```

## 📝 Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=bluekc_demo
DATABASE_USER=bluekc_user
DATABASE_PASSWORD=BlueKC_User_2024!

# API
API_BASE_URL=http://localhost:5000
JWT_SECRET=your-jwt-secret

# Frontend
VITE_API_BASE_URL=http://localhost:5000
VITE_PYTHON_ANALYTICS_URL=http://localhost:5001
VITE_PYTHON_ML_URL=http://localhost:5002
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📋 Current Development Status

### ✅ Completed Features
- [x] **Full-Stack Architecture**: C# .NET 8 Web API + React TypeScript frontend
- [x] **Professional Dark Theme**: n8n.io-inspired design with Tailwind CSS
- [x] **Authentication System**: JWT-based auth with proper 401 handling
- [x] **Database Integration**: MySQL with healthcare schema and seed data
- [x] **Claims Management**: CRUD operations for insurance claims
- [x] **Provider Directory**: Search and browse healthcare providers
- [x] **Docker Services**: Analytics and ML Python microservices
- [x] **Version Control**: Git repository with comprehensive initial commit
- [x] **Accessibility**: WCAG compliant forms and navigation
- [x] **Responsive Design**: Mobile-first with professional styling

### 🎯 System Health
All services operational and validated:
- Database contains 5 sample claims and test users
- Authentication returns proper 401 responses for protected routes
- Frontend displays professional dark theme across all pages
- Docker containers running healthy for MySQL, Analytics, ML services
- Git repository initialized with 55 files, ready for development

### � Git Repository Status
- **Commit**: 79d474e - "Initial commit: Blue KC Healthcare Portal with professional dark theme"
- **Files**: 55 files committed, 10,288 insertions
- **Status**: Working tree clean, all changes saved

---

**Blue KC: Health Insurance Kansas City** - Professional healthcare management portal ready for development and deployment.
