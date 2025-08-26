# BlueKC Healthcare Portal

Healthcare insurance management portal with **C#, Python, React, and MySQL**.

🔗 **Repository**: [https://github.com/GHCopilot-Examples/AzureDevOps](https://github.com/GHCopilot-Examples/AzureDevOps)

## Features

- 🏥 Claims management
- 🔍 Provider directory with appointment booking
- 📊 Dashboard and analytics
- 👤 Member authentication
- 🎨 Professional dark theme

## Demo Login

- **Email**: john.doe@email.com
- **Password**: Password123!

## Tech Stack

- **Backend**: C# .NET 8 Web API with Entity Framework Core
- **Frontend**: React 18 with TypeScript, Vite, Tailwind CSS
- **Python Services**: Analytics and ML prediction services
- **Database**: MySQL 8.0 with Docker

## Quick Start

```bash
# Clone repository
git clone https://github.com/GHCopilot-Examples/AzureDevOps.git
cd bluekc_demo

# Start both landing page and portal
npm run dev
```

This starts:
- Landing Page: http://localhost:3000 (Marketing site with login redirect)
- Portal Frontend: http://localhost:5173 (Main healthcare application)
- Backend API: http://localhost:5000
- Database: MySQL on port 3306

## Prerequisites

- Node.js 18+
- .NET 8 SDK
- Docker

## Project Structure

```
bluekc_demo/
├── landingPage/                  # Marketing landing page (port 3000)
├── frontend/                     # Main portal app (port 5173)
├── backend/BlueKC.API/           # C# .NET Web API (port 5000)
├── python-services/              # Analytics & ML services
├── database/init-scripts/        # MySQL schema & seed data
└── docker-compose.yml            # Docker configuration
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

## Database

MySQL database includes:
- Users and authentication
- Healthcare claims
- Provider directory
- Appointments
- Insurance plans

**Connection**: localhost:3306 (bluekc_demo database)

---

BlueKC Healthcare Portal - Professional healthcare management system.
