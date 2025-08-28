# Azure DevOps Pipelines

This directory contains Azure DevOps Pipeline configurations converted from the GitHub Actions workflows. These pipelines provide the same functionality as the GitHub Actions but are designed to run in Azure DevOps.

## Pipeline Files

### 1. `comprehensive-testing.yml`

Comprehensive test suite with 90% coverage enforcement across all services:

- **Backend Tests (.NET)**: Unit tests with code coverage for the .NET Core API
- **Frontend Tests (React/TypeScript)**: Jest/Vitest tests with coverage for the React frontend
- **Python Services Tests**: Pytest with coverage for analytics and ML prediction services
- **Integration Tests**: End-to-end testing of all services together
- **Coverage Reporting**: Combined coverage reports with 90% minimum threshold enforcement

### 2. `container-scanning.yml`

Container security scanning pipeline:

- **Docker Build**: Builds the application Docker image
- **Trivy Security Scan**: Scans for vulnerabilities using Aqua Security's Trivy
- **Security Reports**: Generates SARIF and human-readable security reports
- **Threshold Enforcement**: Fails on CRITICAL vulnerabilities, warns on excessive HIGH vulnerabilities

## Setup Instructions

### Prerequisites

1. Azure DevOps project with appropriate permissions
2. Service connections configured for any external resources
3. Agent pools with required software (or use Microsoft-hosted agents)

### Pipeline Configuration

1. **Import Pipeline Files**:

   ```bash
   # These files are already in your repository under .azure-pipelines/
   ```

2. **Create Pipeline in Azure DevOps**:
   - Go to Azure DevOps → Pipelines → Create Pipeline
   - Choose "Azure Repos Git" or "GitHub" depending on your source
   - Select "Existing Azure Pipelines YAML file"
   - Choose the appropriate pipeline file:
     - `.azure-pipelines/comprehensive-testing.yml`
     - `.azure-pipelines/container-scanning.yml`

3. **Configure Variables** (if needed):
   - Set any sensitive variables like API keys in Azure DevOps Library
   - Variables are currently configured with default values

### Key Differences from GitHub Actions

| Feature | GitHub Actions | Azure Pipelines |
|---------|----------------|------------------|
| Triggers | `on:` | `trigger:` and `pr:` |
| Jobs | `jobs:` | `jobs:` (within stages) |
| Runner | `runs-on:` | `pool:` |
| Checkout | `actions/checkout@v4` | `checkout: self` |
| Node Setup | `actions/setup-node@v4` | `NodeTool@0` |
| .NET Setup | `actions/setup-dotnet@v4` | `UseDotNet@2` |
| Python Setup | `actions/setup-python@v4` | `UsePythonVersion@0` |
| Artifacts | `actions/upload-artifact@v4` | `PublishBuildArtifacts@1` |
| Services | `services:` at job level | `services:` or `resources:` |

### Environment Variables

The following environment variables are configured in the pipelines:

```yaml
variables:
  MYSQL_ROOT_PASSWORD: 'MonasHealth_Root_2024!'
  MYSQL_DATABASE: 'monas_health_demo'
  MYSQL_USER: 'monas_health_user'
  MYSQL_PASSWORD: 'MonasHealth_User_2024!'
  JWT_SECRET_KEY: 'MonasHealth-Super-Secret-JWT-Key-2024-Demo-Application-For-Testing'
  NODE_VERSION: '18'
  DOTNET_VERSION: '9.0.x'
  PYTHON_VERSION: '3.11'
```

> **Security Note**: For production environments, store sensitive variables like passwords and JWT secrets in Azure DevOps Library variable groups and mark them as secret.

### Pipeline Triggers

Both pipelines are configured to trigger on:

- Pushes to `main` and `develop` branches
- Pull requests targeting `main` branch

### Coverage Reports

The comprehensive testing pipeline generates detailed coverage reports:

- **Backend**: .NET code coverage with HTML reports
- **Frontend**: Jest/Vitest coverage reports
- **Python**: Pytest coverage with HTML output
- **Combined**: Unified coverage summary across all services

Coverage reports are available as pipeline artifacts after each run.

### Security Scanning

The container scanning pipeline:

- Builds the Docker image from the project Dockerfile
- Scans for CRITICAL and HIGH severity vulnerabilities
- Generates SARIF format results for security integration
- Creates human-readable security reports
- Fails the build if CRITICAL vulnerabilities are found

## Usage

Once configured in Azure DevOps, the pipelines will:

1. Run automatically on code commits and pull requests
2. Enforce 90% code coverage across all services
3. Perform security scanning on container images
4. Generate comprehensive reports available as artifacts
5. Provide pass/fail status for deployment decisions

## Support

These Azure Pipelines mirror the functionality of the GitHub Actions workflows and should provide equivalent testing and security capabilities in your Azure DevOps environment.
