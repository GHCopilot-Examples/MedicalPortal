# Setup and Deployment Documentation

## Quick Start Guide

### Prerequisites
- **Node.js** 18.0.0 or higher
- **npm** 8.0.0 or higher  
- **.NET 9 SDK**
- **Docker** (for database and Python services)
- **Python 3.9+** (for Python services)

### One-Command Setup
```bash
# Clone the repository
git clone https://github.com/GHCopilot-Examples/AzureDevOps.git
cd AzureDevOps

# Install all dependencies and start services
npm run dev
```

This single command will:
1. Install all Node.js dependencies
2. Start the MySQL database container
3. Run database migrations
4. Start the .NET backend API
5. Start the React frontend
6. Start the marketing landing page

---

## Detailed Setup Instructions

### 1. Environment Setup

#### Install Node.js Dependencies
```bash
# Install root dependencies (concurrently for multi-process management)
npm install

# Install landing page dependencies
cd landingPage && npm install && cd ..

# Install frontend dependencies  
cd frontend && npm install && cd ..
```

#### Install .NET Dependencies
```bash
# Restore .NET packages
cd backend && dotnet restore && cd ..
```

#### Install Python Dependencies
```bash
# Analytics service dependencies
cd python-services/analytics
pip install -r requirements.txt
cd ../..

# ML predictions service dependencies
cd python-services/ml-predictions  
pip install -r requirements.txt
cd ../..
```

### 2. Database Setup

#### Start MySQL Container
```bash
# Start MySQL database with Docker
docker run -d --name bluekc_mysql \
  -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=BlueKC_Root_2024! \
  -e MYSQL_DATABASE=bluekc_demo \
  -e MYSQL_USER=bluekc_user \
  -e MYSQL_PASSWORD=BlueKC_User_2024! \
  -v bluekc_mysql_data:/var/lib/mysql \
  mysql:8.0.43
```

#### Initialize Database Schema
```bash
# Wait for MySQL to be ready
sleep 10

# Run database migrations (via Entity Framework)
cd backend && dotnet ef database update && cd ..

# Or manually import schema
mysql -h localhost -u bluekc_user -pBlueKC_User_2024! bluekc_demo < database/init-scripts/01-schema.sql
mysql -h localhost -u bluekc_user -pBlueKC_User_2024! bluekc_demo < database/init-scripts/02-seed-data.sql
```

### 3. Service Configuration

#### Backend Configuration (`backend/BlueKC.API/appsettings.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=bluekc_demo;User=bluekc_user;Password=BlueKC_User_2024!;"
  },
  "Jwt": {
    "Key": "your-super-secret-jwt-key-here-must-be-at-least-32-characters",
    "Issuer": "BlueKC.API",
    "Audience": "BlueKC.Portal"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

#### Environment Variables
Create `.env` file in the root directory:
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=bluekc_demo
DB_USER=bluekc_user
DB_PASSWORD=BlueKC_User_2024!

# JWT Configuration  
JWT_SECRET=your-super-secret-jwt-key-here-must-be-at-least-32-characters

# API URLs
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173
LANDING_URL=http://localhost:3000

# Python Services
ANALYTICS_URL=http://localhost:8001
ML_PREDICTIONS_URL=http://localhost:8002
```

---

## Development Workflow

### Starting Services Individually

#### 1. Database Only
```bash
# Start MySQL container
npm run db:start

# Or manually:
docker run -d --name bluekc_mysql -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=BlueKC_Root_2024! \
  -e MYSQL_DATABASE=bluekc_demo \
  -e MYSQL_USER=bluekc_user \
  -e MYSQL_PASSWORD=BlueKC_User_2024! \
  mysql:8.0.43
```

#### 2. Backend API Only
```bash
# Start .NET Web API
npm run dev:backend

# Or manually:
cd backend/BlueKC.API && dotnet run
```

**Backend will be available at**: http://localhost:5000  
**Swagger Documentation**: http://localhost:5000/swagger

#### 3. Frontend Portal Only
```bash
# Start React frontend
npm run dev:frontend

# Or manually:
cd frontend && npm run dev
```

**Frontend will be available at**: http://localhost:5173

#### 4. Landing Page Only
```bash
# Start marketing landing page
npm run dev:landing

# Or manually:
cd landingPage && npm run dev
```

**Landing page will be available at**: http://localhost:3000

#### 5. Python Services
```bash
# Start analytics service
cd python-services/analytics
python app.py
# Runs on port 8001

# Start ML predictions service  
cd python-services/ml-predictions
python app.py
# Runs on port 8002
```

### Full Development Setup
```bash
# Start all services simultaneously
npm run dev

# This runs:
# - Landing page on port 3000
# - Frontend on port 5173  
# - Backend API on port 5000
# - MySQL database on port 3306
```

---

## Production Deployment

### Docker Deployment

#### Build Production Images
```bash
# Build unified production image
docker build -t bluekc-portal .

# Or build individual service images
docker build -t bluekc-frontend ./frontend
docker build -t bluekc-backend ./backend
docker build -t bluekc-analytics ./python-services/analytics
docker build -t bluekc-ml ./python-services/ml-predictions
```

#### Docker Compose Production
Create `docker-compose.prod.yml`:
```yaml
version: '3.8'

services:
  database:
    image: mysql:8.0.43
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
      - ./database/init-scripts:/docker-entrypoint-initdb.d
    ports:
      - "3306:3306"
    restart: unless-stopped

  backend:
    image: bluekc-backend:latest
    environment:
      ConnectionStrings__DefaultConnection: "Server=database;Port=3306;Database=${DB_NAME};User=${DB_USER};Password=${DB_PASSWORD};"
      Jwt__Key: ${JWT_SECRET}
    depends_on:
      - database
    ports:
      - "5000:80"
    restart: unless-stopped

  frontend:
    image: bluekc-frontend:latest
    environment:
      VITE_API_URL: ${BACKEND_URL}
    ports:
      - "5173:80"
    restart: unless-stopped

  landing:
    image: bluekc-landing:latest
    ports:
      - "3000:80"
    restart: unless-stopped

  analytics:
    image: bluekc-analytics:latest
    environment:
      DB_HOST: database
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ${DB_NAME}
    depends_on:
      - database
    ports:
      - "8001:5000"
    restart: unless-stopped

  ml-predictions:
    image: bluekc-ml:latest
    environment:
      DB_HOST: database
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ${DB_NAME}
    depends_on:
      - database
    ports:
      - "8002:5000"
    restart: unless-stopped

volumes:
  mysql_data:
```

#### Deploy with Docker Compose
```bash
# Create production environment file
cp .env.example .env.prod

# Deploy production stack
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Scale services if needed
docker-compose -f docker-compose.prod.yml up -d --scale analytics=2
```

### Cloud Deployment (Azure)

#### Azure Container Instances
```bash
# Create resource group
az group create --name bluekc-rg --location eastus

# Create MySQL database
az mysql server create \
  --name bluekc-mysql-server \
  --resource-group bluekc-rg \
  --location eastus \
  --admin-user bluekc_admin \
  --admin-password BlueKC_Admin_2024! \
  --sku-name GP_Gen5_2

# Deploy container instances
az container create \
  --name bluekc-backend \
  --resource-group bluekc-rg \
  --image bluekc-backend:latest \
  --ports 80 \
  --environment-variables \
    ConnectionStrings__DefaultConnection="Server=bluekc-mysql-server.mysql.database.azure.com;Port=3306;Database=bluekc_demo;User=bluekc_admin@bluekc-mysql-server;Password=BlueKC_Admin_2024!;" \
    Jwt__Key="${JWT_SECRET}"

az container create \
  --name bluekc-frontend \
  --resource-group bluekc-rg \
  --image bluekc-frontend:latest \
  --ports 80 \
  --environment-variables \
    VITE_API_URL="https://bluekc-backend.eastus.azurecontainer.io"
```

#### Azure App Service
```bash
# Create App Service plan
az appservice plan create \
  --name bluekc-plan \
  --resource-group bluekc-rg \
  --sku B1 \
  --is-linux

# Create web apps
az webapp create \
  --name bluekc-backend \
  --resource-group bluekc-rg \
  --plan bluekc-plan \
  --deployment-container-image-name bluekc-backend:latest

az webapp create \
  --name bluekc-frontend \
  --resource-group bluekc-rg \
  --plan bluekc-plan \
  --deployment-container-image-name bluekc-frontend:latest

# Configure app settings
az webapp config appsettings set \
  --name bluekc-backend \
  --resource-group bluekc-rg \
  --settings \
    ConnectionStrings__DefaultConnection="Server=bluekc-mysql-server.mysql.database.azure.com;Port=3306;Database=bluekc_demo;User=bluekc_admin@bluekc-mysql-server;Password=BlueKC_Admin_2024!;" \
    Jwt__Key="${JWT_SECRET}"
```

### Kubernetes Deployment

#### Kubernetes Manifests
Create `k8s/namespace.yaml`:
```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: bluekc
```

Create `k8s/mysql.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mysql
  namespace: bluekc
spec:
  replicas: 1
  selector:
    matchLabels:
      app: mysql
  template:
    metadata:
      labels:
        app: mysql
    spec:
      containers:
      - name: mysql
        image: mysql:8.0.43
        env:
        - name: MYSQL_ROOT_PASSWORD
          value: "BlueKC_Root_2024!"
        - name: MYSQL_DATABASE
          value: "bluekc_demo"
        - name: MYSQL_USER
          value: "bluekc_user"
        - name: MYSQL_PASSWORD
          value: "BlueKC_User_2024!"
        ports:
        - containerPort: 3306
        volumeMounts:
        - name: mysql-storage
          mountPath: /var/lib/mysql
      volumes:
      - name: mysql-storage
        persistentVolumeClaim:
          claimName: mysql-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: mysql-service
  namespace: bluekc
spec:
  selector:
    app: mysql
  ports:
  - port: 3306
    targetPort: 3306
```

Create `k8s/backend.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: bluekc
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: bluekc-backend:latest
        env:
        - name: ConnectionStrings__DefaultConnection
          value: "Server=mysql-service;Port=3306;Database=bluekc_demo;User=bluekc_user;Password=BlueKC_User_2024!;"
        - name: Jwt__Key
          valueFrom:
            secretKeyRef:
              name: jwt-secret
              key: key
        ports:
        - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: bluekc
spec:
  selector:
    app: backend
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
```

#### Deploy to Kubernetes
```bash
# Apply manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/mysql.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml

# Check deployment status
kubectl get pods -n bluekc
kubectl get services -n bluekc

# View logs
kubectl logs -f deployment/backend -n bluekc
```

---

## Configuration Management

### Environment-Specific Configuration

#### Development (`appsettings.Development.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=bluekc_demo;User=bluekc_user;Password=BlueKC_User_2024!;"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Debug",
      "Microsoft.AspNetCore": "Information"
    }
  }
}
```

#### Production (`appsettings.Production.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=${DB_HOST};Port=${DB_PORT};Database=${DB_NAME};User=${DB_USER};Password=${DB_PASSWORD};"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

### Secret Management

#### Development Secrets
```bash
# Initialize user secrets for .NET project
cd backend/BlueKC.API
dotnet user-secrets init

# Set secrets
dotnet user-secrets set "Jwt:Key" "your-development-jwt-key-here-must-be-32-chars"
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost;Port=3306;Database=bluekc_demo;User=bluekc_user;Password=BlueKC_User_2024!;"
```

#### Production Secrets
```bash
# Using Azure Key Vault
az keyvault secret set \
  --vault-name bluekc-keyvault \
  --name "JWT-Key" \
  --value "your-production-jwt-key-here-must-be-32-chars"

az keyvault secret set \
  --vault-name bluekc-keyvault \
  --name "DB-ConnectionString" \
  --value "Server=prod-db;Port=3306;Database=bluekc_demo;User=bluekc_user;Password=SecurePassword123!"
```

---

## Monitoring and Logging

### Application Logging

#### .NET Backend Logging
```csharp
// Program.cs - Configure logging
builder.Services.AddLogging(logging =>
{
    logging.ClearProviders();
    logging.AddConsole();
    logging.AddDebug();
    
    if (builder.Environment.IsProduction())
    {
        logging.AddApplicationInsights();
    }
});
```

#### Structured Logging Example
```csharp
public class ClaimsController : ControllerBase
{
    private readonly ILogger<ClaimsController> _logger;
    
    public ClaimsController(ILogger<ClaimsController> logger)
    {
        _logger = logger;
    }
    
    [HttpPost]
    public async Task<IActionResult> SubmitClaim([FromBody] SubmitClaimRequest request)
    {
        _logger.LogInformation("Submitting claim for user {UserId} with amount {Amount}", 
            request.UserId, request.BilledAmount);
        
        try
        {
            var result = await _claimService.CreateAsync(claim);
            _logger.LogInformation("Claim {ClaimNumber} submitted successfully", 
                result.ClaimNumber);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to submit claim for user {UserId}", 
                request.UserId);
            return BadRequest(new { message = "Failed to submit claim" });
        }
    }
}
```

### Health Checks

#### Backend Health Checks
```csharp
// Program.cs - Add health checks
builder.Services.AddHealthChecks()
    .AddMySql(builder.Configuration.GetConnectionString("DefaultConnection"))
    .AddCheck("external-api", () => 
    {
        // Check external dependencies
        return HealthCheckResult.Healthy("API is responsive");
    });

app.MapHealthChecks("/health");
app.MapHealthChecks("/health/detailed", new HealthCheckOptions
{
    ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
});
```

#### Python Services Health Checks
```python
@app.route('/health', methods=['GET'])
def health_check():
    """Comprehensive health check"""
    status = {
        'service': 'analytics',
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'checks': {}
    }
    
    # Database connectivity check
    try:
        connection = get_db_connection()
        if connection:
            status['checks']['database'] = 'connected'
            connection.close()
        else:
            status['checks']['database'] = 'disconnected'
            status['status'] = 'unhealthy'
    except Exception as e:
        status['checks']['database'] = f'error: {str(e)}'
        status['status'] = 'unhealthy'
    
    # Memory usage check
    import psutil
    memory_percent = psutil.virtual_memory().percent
    status['checks']['memory_usage'] = f"{memory_percent}%"
    
    if memory_percent > 90:
        status['status'] = 'degraded'
    
    return jsonify(status), 200 if status['status'] == 'healthy' else 503
```

### Monitoring Setup

#### Prometheus Metrics
```csharp
// Add metrics collection
builder.Services.AddSingleton<IMetrics, PrometheusMetrics>();

// Custom metrics
public class MetricsMiddleware
{
    private static readonly Counter RequestCount = Metrics
        .CreateCounter("http_requests_total", "HTTP Requests Total", 
        new[] { "method", "endpoint", "status_code" });
    
    private static readonly Histogram RequestDuration = Metrics
        .CreateHistogram("http_request_duration_seconds", "HTTP Request Duration");

    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        using (RequestDuration.NewTimer())
        {
            await next(context);
        }
        
        RequestCount
            .WithLabels(context.Request.Method, 
                       context.Request.Path, 
                       context.Response.StatusCode.ToString())
            .Inc();
    }
}
```

#### Application Insights
```json
{
  "ApplicationInsights": {
    "InstrumentationKey": "your-instrumentation-key",
    "ConnectionString": "InstrumentationKey=your-key;IngestionEndpoint=https://eastus-8.in.applicationinsights.azure.com/"
  }
}
```

---

## Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check if MySQL container is running
docker ps | grep mysql

# Check MySQL logs
docker logs bluekc_mysql

# Test database connection
mysql -h localhost -u bluekc_user -pBlueKC_User_2024! -e "SELECT 1"

# Restart MySQL container
docker restart bluekc_mysql
```

#### Port Conflicts
```bash
# Check what's using port 5000
lsof -i :5000
netstat -tulpn | grep :5000

# Kill process using port
sudo kill -9 $(lsof -ti:5000)

# Use different port for development
ASPNETCORE_URLS=http://localhost:5001 dotnet run
```

#### Entity Framework Issues
```bash
# Check EF tools installation
dotnet ef --version

# Install EF tools if missing
dotnet tool install --global dotnet-ef

# Create new migration
cd backend/BlueKC.API
dotnet ef migrations add InitialCreate

# Update database
dotnet ef database update

# Reset database
dotnet ef database drop --force
dotnet ef database update
```

#### Frontend Build Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for TypeScript errors
npm run type-check

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

#### Python Services Issues
```bash
# Check Python version
python --version

# Install missing dependencies
pip install -r requirements.txt

# Check for import errors
python -c "import mysql.connector; print('MySQL connector OK')"
python -c "import pandas; print('Pandas OK')"
python -c "import sklearn; print('Scikit-learn OK')"

# Run with debug mode
FLASK_ENV=development python app.py
```

### Debug Configuration

#### VSCode Launch Configuration (`.vscode/launch.json`)
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": ".NET Core Launch (web)",
      "type": "coreclr",
      "request": "launch",
      "preLaunchTask": "build",
      "program": "${workspaceFolder}/backend/BlueKC.API/bin/Debug/net9.0/BlueKC.API.dll",
      "args": [],
      "cwd": "${workspaceFolder}/backend/BlueKC.API",
      "stopAtEntry": false,
      "serverReadyAction": {
        "action": "openExternally",
        "pattern": "\\bNow listening on:\\s+(https?://\\S+)"
      },
      "env": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    },
    {
      "name": "Python: Analytics Service",
      "type": "python",
      "request": "launch",
      "program": "${workspaceFolder}/python-services/analytics/app.py",
      "console": "integratedTerminal",
      "cwd": "${workspaceFolder}/python-services/analytics",
      "env": {
        "FLASK_ENV": "development"
      }
    }
  ]
}
```

#### Debug Tasks (`.vscode/tasks.json`)
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "build",
      "command": "dotnet",
      "type": "process",
      "args": [
        "build",
        "${workspaceFolder}/backend/BlueKC.API/BlueKC.API.csproj",
        "/property:GenerateFullPaths=true",
        "/consoleloggerparameters:NoSummary"
      ],
      "problemMatcher": "$msCompile"
    },
    {
      "label": "start-all-services",
      "type": "shell",
      "command": "npm run dev",
      "group": "build",
      "presentation": {
        "echo": true,
        "reveal": "always",
        "focus": false,
        "panel": "new"
      }
    }
  ]
}
```

### Performance Tuning

#### Database Optimization
```sql
-- Monitor slow queries
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- Check query performance
EXPLAIN SELECT * FROM claims WHERE user_id = 1;

-- Optimize table statistics
ANALYZE TABLE claims;
ANALYZE TABLE healthcare_providers;

-- Add missing indexes
CREATE INDEX idx_claims_user_status ON claims(user_id, status);
```

#### .NET Performance
```csharp
// Enable response caching
builder.Services.AddResponseCaching();
app.UseResponseCaching();

// Configure EF Core for performance
builder.Services.AddDbContext<ApplicationDbContext>(options =>
{
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString))
           .EnableSensitiveDataLogging(builder.Environment.IsDevelopment())
           .EnableServiceProviderCaching()
           .EnableQueryTrackingBehavior(QueryTrackingBehavior.NoTracking);
});
```

#### Frontend Performance
```typescript
// Implement lazy loading
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Claims = lazy(() => import('./pages/Claims'));

// Use React.memo for expensive components
const ExpensiveComponent = React.memo(({ data }) => {
  return <ComplexVisualization data={data} />;
});

// Optimize bundle size
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['lucide-react', '@headlessui/react']
        }
      }
    }
  }
});
```

---

*Setup and Deployment documentation complete. Final section covers Testing guide.*