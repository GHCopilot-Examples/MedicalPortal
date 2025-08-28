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

## Demo Login

- **Email**: john.doe@email.com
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
- Landing Page: http://localhost:3000 (Marketing site with login redirect)
- Portal Frontend: http://localhost:5173 (Main healthcare application)
- Backend API: http://localhost:5000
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

```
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
# Dual Repository Setup
