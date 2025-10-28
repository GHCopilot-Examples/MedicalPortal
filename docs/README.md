# Medical Portal Documentation

Welcome to the comprehensive documentation for Mona's Health Company Medical Portal. This documentation provides detailed information about the system architecture, APIs, services, and development practices.

## Documentation Structure

### 📚 Architecture Documentation
- [System Architecture](./architecture/SYSTEM_ARCHITECTURE.md) - Overall system design and component interactions
- [Data Models](./architecture/DATA_MODELS.md) - Database schema and entity relationships
- [Security Architecture](./architecture/SECURITY.md) - Authentication, authorization, and security practices

### 🔌 API Documentation
- [API Overview](./api/API_OVERVIEW.md) - General API information and conventions
- [Authentication API](./api/AUTH_API.md) - User authentication and registration endpoints
- [Claims API](./api/CLAIMS_API.md) - Insurance claims management endpoints
- [Providers API](./api/PROVIDERS_API.md) - Healthcare provider directory endpoints
- [Appointments API](./api/APPOINTMENTS_API.md) - Appointment booking and management endpoints

### 🐍 Python Microservices
- [Analytics Service](./services/ANALYTICS_SERVICE.md) - Healthcare analytics and insights API
- [ML Predictions Service](./services/ML_PREDICTIONS_SERVICE.md) - Machine learning predictions and risk assessment API

### 🧪 Testing Documentation
- [Testing Strategy](../TESTING_STRATEGY.md) - Comprehensive testing approach and coverage
- [Test Execution Guide](./testing/TEST_EXECUTION.md) - How to run and write tests

## Quick Links

- **Backend API Base URL**: `http://localhost:5000/api`
- **Analytics Service Base URL**: `http://localhost:8001`
- **ML Predictions Service Base URL**: `http://localhost:8002`
- **Frontend Portal**: `http://localhost:5173`
- **Landing Page**: `http://localhost:3000`

## Technology Stack

### Backend (C# .NET 9)
- **Framework**: ASP.NET Core Web API
- **ORM**: Entity Framework Core
- **Database**: MySQL 8.0
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: BCrypt

### Python Microservices
- **Framework**: Flask
- **Database Client**: mysql-connector-python
- **Analytics**: NumPy
- **CORS**: flask-cors

### Frontend (React + TypeScript)
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **HTTP Client**: Axios

### Database
- **RDBMS**: MySQL 8.0
- **Migrations**: SQL Scripts
- **Seed Data**: Predefined test data

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/GHCopilot-Examples/MedicalPortal.git
   cd MedicalPortal
   ```

2. **Start the development environment**
   ```bash
   npm run dev
   ```

3. **Access the applications**
   - Landing Page: http://localhost:3000
   - Portal: http://localhost:5173
   - API: http://localhost:5000
   - Analytics: http://localhost:8001
   - ML Predictions: http://localhost:8002

## Demo Credentials

For testing purposes, use these credentials:

- **Email**: john.doe@email.com
- **Password**: Password123!

## API Conventions

All APIs follow RESTful conventions:

- **GET**: Retrieve resources
- **POST**: Create new resources
- **PUT**: Update existing resources
- **DELETE**: Remove resources

### Response Formats

#### Success Response
```json
{
  "id": 1,
  "data": { ... },
  "timestamp": "2024-10-28T14:00:00Z"
}
```

#### Error Response
```json
{
  "message": "Error description",
  "error": "Optional error details"
}
```

### Status Codes

- **200 OK**: Successful request
- **201 Created**: Resource created successfully
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Authentication required or failed
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

## Support and Contributing

For issues, questions, or contributions, please refer to the main repository documentation.

## License

Copyright © 2024 Mona's Health Company. All rights reserved.
