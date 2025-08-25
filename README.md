# BlueKC Demo Portal

A comprehensive healthcare insurance management portal demonstrating modern full-stack development with C#, Python, React, and MySQL. This application showcases a professional healthcare insurance interface similar to BlueKC.com with advanced features including claims management, provider search, analytics, and ML-powered insights.

## 🏗️ Architecture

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
git clone <repository-url>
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

## 🔧 Development Commands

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

## 📋 Development Checklist

- [x] ✅ C# .NET 8 Web API with Entity Framework
- [x] ✅ React 18 with TypeScript and Vite
- [x] ✅ Tailwind CSS with healthcare-focused design
- [x] ✅ MySQL database with comprehensive schema
- [x] ✅ Docker containerized database
- [x] ✅ Python Flask microservices for analytics
- [x] ✅ ML prediction services with scikit-learn
- [x] ✅ JWT authentication and authorization
- [x] ✅ Professional healthcare UI/UX
- [x] ✅ Single command development startup
- [x] ✅ Comprehensive demo data
- [x] ✅ API documentation and error handling
- [x] ✅ Responsive design for all devices

## 🐛 Troubleshooting

### Common Issues

### Database Connection Issues

```bash
# Ensure MySQL container is running
docker ps | grep bluekc_mysql

# Check database logs
docker logs bluekc_mysql
```

### Port Conflicts

```bash
# Check if ports are in use
lsof -i :3306  # MySQL
lsof -i :5000  # Backend API  
lsof -i :5173  # Frontend
lsof -i :5001  # Analytics service
lsof -i :5002  # ML service
```

### Dependencies Issues

```bash
# Clean install all dependencies
rm -rf node_modules
rm -rf frontend/node_modules
npm run install:all
```

## 📞 Support

For questions, issues, or contributions, please:

1. Check the existing issues in the repository
2. Create a new issue with detailed description
3. Include logs and environment information

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ for healthcare technology demonstration
