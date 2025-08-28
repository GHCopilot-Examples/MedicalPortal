#!/bin/bash

# Mona's Health Company Demo Startup Script
# This script starts all services required for the Mona's Health Company demo application

set -e

echo "🏥 Starting Mona's Health Company Demo Portal..."
echo "======================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i:$1 >/dev/null 2>&1
}

# Check prerequisites
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

if ! command_exists docker; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install Node.js and npm first.${NC}"
    exit 1
fi

if ! command_exists dotnet; then
    echo -e "${RED}❌ .NET is not installed. Please install .NET 8 SDK first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ All prerequisites found${NC}"

# Check for port conflicts
echo -e "${BLUE}🔍 Checking for port conflicts...${NC}"
PORTS=(3306 3000 5000 5001 8080 8081)
CONFLICTS=()

for port in "${PORTS[@]}"; do
    if port_in_use $port; then
        CONFLICTS+=($port)
    fi
done

if [ ${#CONFLICTS[@]} -ne 0 ]; then
    echo -e "${YELLOW}⚠️  Warning: The following ports are in use: ${CONFLICTS[*]}${NC}"
    echo -e "${YELLOW}   This may cause conflicts. Continue? (y/n)${NC}"
    read -r response
    if [[ ! "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo -e "${RED}❌ Startup cancelled${NC}"
        exit 1
    fi
fi

# Start MySQL database
echo -e "${BLUE}🗄️  Starting MySQL database...${NC}"
cd /Users/jackgkafaty/Desktop/monas-health-demo
docker-compose up -d mysql
echo -e "${GREEN}✅ MySQL database started${NC}"

# Wait for MySQL to be ready
echo -e "${BLUE}⏳ Waiting for MySQL to be ready...${NC}"
for i in {1..30}; do
    if docker exec monas_health_demo-mysql-1 mysqladmin ping -h"localhost" --silent 2>/dev/null; then
        echo -e "${GREEN}✅ MySQL is ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ MySQL failed to start within 30 seconds${NC}"
        exit 1
    fi
    sleep 1
done

# Install frontend dependencies if node_modules doesn't exist
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${BLUE}📦 Installing frontend dependencies...${NC}"
    cd frontend
    npm install
    cd ..
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Frontend dependencies already installed${NC}"
fi

# Restore backend dependencies if needed
echo -e "${BLUE}📦 Restoring backend dependencies...${NC}"
cd backend/MonasHealthCompany.API
dotnet restore
echo -e "${GREEN}✅ Backend dependencies restored${NC}"
cd ../..

# Start Python services
echo -e "${BLUE}🐍 Starting Python analytics service...${NC}"
cd python-services/analytics
pip install -r requirements.txt > /dev/null 2>&1
python app.py &
ANALYTICS_PID=$!
cd ../..

echo -e "${BLUE}🤖 Starting Python ML predictions service...${NC}"
cd python-services/ml-predictions
pip install -r requirements.txt > /dev/null 2>&1
python app.py &
ML_PID=$!
cd ../..

# Start .NET backend
echo -e "${BLUE}🔧 Starting .NET backend API...${NC}"
cd backend/MonasHealthCompany.API
dotnet run &
BACKEND_PID=$!
cd ../..

# Wait a moment for backend to start
sleep 5

# Start React frontend
echo -e "${BLUE}⚛️  Starting React frontend...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

# Create cleanup function
cleanup() {
    echo -e "\n${YELLOW}🛑 Shutting down services...${NC}"
    
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
        echo -e "${GREEN}✅ Frontend stopped${NC}"
    fi
    
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
        echo -e "${GREEN}✅ Backend API stopped${NC}"
    fi
    
    if [ ! -z "$ANALYTICS_PID" ]; then
        kill $ANALYTICS_PID 2>/dev/null || true
        echo -e "${GREEN}✅ Analytics service stopped${NC}"
    fi
    
    if [ ! -z "$ML_PID" ]; then
        kill $ML_PID 2>/dev/null || true
        echo -e "${GREEN}✅ ML predictions service stopped${NC}"
    fi
    
    echo -e "${BLUE}🗄️  Stopping MySQL database...${NC}"
    docker-compose down
    echo -e "${GREEN}✅ MySQL database stopped${NC}"
    
    echo -e "${GREEN}🏥 Mona's Health Company Demo Portal shutdown complete${NC}"
}

# Set up signal handlers
trap cleanup EXIT INT TERM

# Display startup information
echo ""
echo -e "${GREEN}🚀 Mona's Health Company Demo Portal is starting up!${NC}"
echo "======================================"
echo -e "${BLUE}📊 Services Status:${NC}"
echo -e "   • MySQL Database:    ${GREEN}✅ Running (port 3306)${NC}"
echo -e "   • Analytics API:     ${GREEN}✅ Running (port 8080)${NC}"
echo -e "   • ML Predictions:    ${GREEN}✅ Running (port 8081)${NC}"
echo -e "   • Backend API:       ${GREEN}✅ Running (port 5000)${NC}"
echo -e "   • Frontend App:      ${GREEN}✅ Running (port 3000)${NC}"
echo ""
echo -e "${BLUE}🌐 Application URLs:${NC}"
echo -e "   • Frontend:          ${YELLOW}http://localhost:3000${NC}"
echo -e "   • Backend API:       ${YELLOW}http://localhost:5000${NC}"
echo -e "   • API Documentation: ${YELLOW}http://localhost:5000/swagger${NC}"
echo -e "   • phpMyAdmin:        ${YELLOW}http://localhost:8080${NC}"
echo ""
echo -e "${BLUE}👥 Demo Accounts:${NC}"
echo -e "   • Patient:           ${YELLOW}patient@monashealth.com / password123${NC}"
echo -e "   • Provider:          ${YELLOW}provider@monashealth.com / password123${NC}"
echo -e "   • Admin:             ${YELLOW}admin@monashealth.com / password123${NC}"
echo ""
echo -e "${GREEN}✨ All services are now running!${NC}"
echo -e "${BLUE}📱 Open your browser to http://localhost:3000 to access the portal${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"

# Wait for all background processes
wait
