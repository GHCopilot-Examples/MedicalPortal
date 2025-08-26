# Architecture Overview

The Blue KC Healthcare Portal follows a modern microservices architecture with clear separation of concerns between presentation, business logic, and data layers.

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Load Balancer / Nginx                    │
└─────────────────────┬───────────────────────────────────────────┘
                      │
    ┌─────────────────┼─────────────────┐
    │                 │                 │
    ▼                 ▼                 ▼
┌─────────┐    ┌─────────────┐    ┌─────────────┐
│Landing  │    │Main Portal  │    │API Gateway │
│Page     │    │Application  │    │             │
│(Port    │    │(Port 5173)  │    │(Port 5000)  │
│3000)    │    │             │    │             │
└─────────┘    └─────────────┘    └─────────────┘
     │               │                    │
     │               │                    │
     └───────────────┼────────────────────┘
                     │
                     ▼
            ┌─────────────────┐
            │  .NET 9 Web API │
            │  Entity Framework│
            │  Core           │
            └─────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│Python       │ │Python ML    │ │MySQL 8.0    │
│Analytics    │ │Predictions  │ │Database     │
│(Port 8001)  │ │(Port 8002)  │ │(Port 3306)  │
└─────────────┘ └─────────────┘ └─────────────┘
```

## Technology Stack

### Frontend Technologies
- **React 18**: Modern React with hooks and functional components
- **TypeScript**: Type-safe JavaScript with compile-time error checking
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **React Router**: Client-side routing for single-page applications
- **Lucide React**: Modern icon library with 1000+ icons

**Reference Files:**
- Landing Page: [`/landingPage/src/App.tsx`](../../landingPage/src/App.tsx)
- Main Portal: [`/frontend/src/App.tsx`](../../frontend/src/App.tsx)
- Vite Config: [`/frontend/vite.config.ts`](../../frontend/vite.config.ts)

### Backend Technologies
- **.NET 9**: Latest .NET framework with improved performance
- **ASP.NET Core Web API**: RESTful API framework
- **Entity Framework Core**: Object-relational mapping (ORM)
- **JWT Authentication**: Secure token-based authentication
- **AutoMapper**: Object-to-object mapping library
- **Swagger/OpenAPI**: API documentation generation

**Reference Files:**
- API Entry Point: [`/backend/BlueKC.API/Program.cs`](../../backend/BlueKC.API/Program.cs)
- Controllers: [`/backend/BlueKC.API/Controllers/`](../../backend/BlueKC.API/Controllers/)
- Models: [`/backend/BlueKC.API/Models/`](../../backend/BlueKC.API/Models/)

### Database Technologies
- **MySQL 8.0**: Relational database management system
- **Entity Framework Migrations**: Database schema versioning
- **Connection Pooling**: Optimized database connections
- **Indexing Strategy**: Performance-optimized database queries

**Reference Files:**
- Database Schema: [`/database/init-scripts/01-schema.sql`](../../database/init-scripts/01-schema.sql)
- Seed Data: [`/database/init-scripts/02-seed-data.sql`](../../database/init-scripts/02-seed-data.sql)

### Python Services
- **FastAPI**: Modern Python web framework
- **Pandas**: Data manipulation and analysis
- **Scikit-learn**: Machine learning library
- **Docker**: Containerized Python services
- **RESTful APIs**: HTTP-based service communication

**Reference Files:**
- Analytics Service: [`/python-services/analytics/app.py`](../../python-services/analytics/app.py)
- ML Predictions: [`/python-services/ml-predictions/app.py`](../../python-services/ml-predictions/app.py)

## Service Communication

### Frontend to Backend
- **HTTP/HTTPS**: RESTful API calls
- **JSON**: Data exchange format
- **JWT Tokens**: Authorization headers
- **CORS**: Cross-origin resource sharing enabled

### Backend to Database
- **Entity Framework Core**: ORM-based database access
- **Connection Strings**: Environment-based configuration
- **Transaction Management**: ACID compliance for critical operations
- **Connection Pooling**: Optimized database connections

### Microservices Communication
- **HTTP REST**: Service-to-service communication
- **JSON APIs**: Standardized data formats
- **Docker Networking**: Container-based service discovery
- **Health Checks**: Service availability monitoring

## Security Architecture

### Authentication Flow
1. User submits credentials to `/api/auth/login`
2. Server validates credentials against database
3. JWT token generated with user claims
4. Token returned to client for storage
5. Subsequent requests include Authorization header

### Authorization Layers
- **Route Protection**: Role-based access control
- **API Endpoints**: JWT token validation
- **Database Access**: User-scoped data queries
- **CORS Policy**: Cross-origin request filtering

**Reference Files:**
- Auth Controller: [`/backend/BlueKC.API/Controllers/AuthController.cs`](../../backend/BlueKC.API/Controllers/AuthController.cs)
- JWT Service: [`/backend/BlueKC.API/Services/`](../../backend/BlueKC.API/Services/)

## Deployment Architecture

### Development Environment
- **Local Development**: Multiple ports for different services
- **Hot Reload**: Vite for frontend, dotnet watch for backend
- **Database**: Local MySQL container
- **Service Discovery**: Localhost port-based

### Production Environment
- **Dockerized Services**: All services containerized
- **Reverse Proxy**: Nginx for routing and load balancing
- **Database**: External MySQL service
- **Health Monitoring**: Service health check endpoints

**Reference Files:**
- Docker Configuration: [`/Dockerfile`](../../Dockerfile)
- Start Script: [`/start.js`](../../start.js)
- Package Configuration: [`/package.json`](../../package.json)

## Performance Considerations

### Frontend Optimization
- **Code Splitting**: Route-based lazy loading
- **Bundle Optimization**: Vite-based tree shaking
- **Caching Strategy**: Browser caching for static assets
- **Responsive Design**: Mobile-first approach

### Backend Optimization
- **Database Indexing**: Optimized query performance
- **Connection Pooling**: Efficient database connections
- **Caching**: In-memory caching for frequent data
- **Async Operations**: Non-blocking I/O operations

### Scalability Features
- **Horizontal Scaling**: Load balancer support
- **Stateless Design**: JWT-based authentication
- **Microservices**: Independent service scaling
- **Database Optimization**: Query performance tuning

---

*See also: [System Requirements](System-Requirements.md), [Quick Start Guide](Quick-Start-Guide.md)*