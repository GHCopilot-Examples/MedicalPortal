# Multi-stage Dockerfile for Mona's Health Company Portal
# Builds: Frontend Portal, Landing Page, and .NET Backend

# Stage 1: Build Frontend Applications (Portal and Landing Page)
FROM node:18-alpine AS frontend-builder

# Set working directory
WORKDIR /app

# Copy package files for both frontend applications
COPY frontend/package*.json ./frontend/
COPY landingPage/package*.json ./landingPage/
COPY package*.json ./

    # Install dependencies for both frontend applications
    RUN cd frontend && npm ci
    RUN cd landingPage && npm ci
    
    # Copy source code
    COPY frontend/ ./frontend/
    COPY landingPage/ ./landingPage/
    
    # Build both frontend applications
    RUN cd frontend && npm run build
    RUN cd landingPage && npm run build

# Stage 2: Build .NET Backend API
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS backend-builder

# Set working directory
WORKDIR /app

# Copy backend project files
COPY backend/MonasHealthCompany.API/*.csproj ./backend/MonasHealthCompany.API/

# Restore dependencies
RUN cd backend/MonasHealthCompany.API && dotnet restore

# Copy backend source code
COPY backend/ ./backend/

# Build and publish the backend API
RUN cd backend/MonasHealthCompany.API && dotnet publish -c Release -o out

# Stage 3: Runtime Image with Nginx and .NET
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime

# Install nginx for serving static files
RUN apt-get update && apt-get install -y nginx && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy .NET backend from builder stage
COPY --from=backend-builder /app/backend/MonasHealthCompany.API/out ./backend/

# Copy built frontend applications from builder stage
COPY --from=frontend-builder /app/frontend/dist ./frontend/
COPY --from=frontend-builder /app/landingPage/dist ./landingPage/

# Create nginx configuration
RUN echo 'server { \n\
    listen 80; \n\
    server_name localhost; \n\
    \n\
    # Serve landing page on root \n\
    location / { \n\
        root /app/landingPage; \n\
        try_files $uri $uri/ /index.html; \n\
    } \n\
    \n\
    # Serve portal application \n\
    location /portal { \n\
        alias /app/frontend; \n\
        try_files $uri $uri/ /index.html; \n\
    } \n\
    \n\
    # Proxy API requests to .NET backend \n\
    location /api/ { \n\
        proxy_pass http://localhost:5000/api/; \n\
        proxy_set_header Host $host; \n\
        proxy_set_header X-Real-IP $remote_addr; \n\
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; \n\
        proxy_set_header X-Forwarded-Proto $scheme; \n\
    } \n\
} \n\
' > /etc/nginx/sites-available/default

# Copy database initialization scripts
COPY database/ ./database/

# Create startup script
RUN echo '#!/bin/bash \n\
set -e \n\
\n\
# Start nginx in background \n\
nginx -g "daemon off;" & \n\
\n\
# Wait a moment for nginx to start \n\
sleep 2 \n\
\n\
# Start .NET backend API \n\
cd /app/backend \n\
exec dotnet MonasHealthCompany.API.dll \n\
' > /app/startup.sh && chmod +x /app/startup.sh

# Expose ports
EXPOSE 80 5000

# Set environment variables
ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://+:5000
ENV ConnectionStrings__DefaultConnection="Server=mysql;Database=monas_health_demo;User=monas_health_user;Password=monas_health_pass;"

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || curl -f http://localhost:5000/health || exit 1

# Start the application
CMD ["/app/startup.sh"]
