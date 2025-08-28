# Azure Deployment with Pulumi - Setup Guide

This guide explains how to set up and use the GitHub Actions workflow to deploy your Mona's Healthcare Company application to Azure using Pulumi Infrastructure as Code.

## 🏗️ Infrastructure Overview

The deployment creates the following Azure resources:
- **Resource Group**: Container for all application resources
- **Azure Container Registry (ACR)**: Stores your Docker container images
- **Log Analytics Workspace**: Centralized logging for Container Apps
- **Container Apps Environment**: Managed environment for your containers
- **Container App (Main Application)**: Your web application
- **Container App (MySQL)**: Database container (for development)

## 🔧 Prerequisites

Before using this workflow, you need to set up the following:

### 1. Azure Service Principal

Create an Azure Service Principal with the necessary permissions:

```bash
# Login to Azure
az login

# Create a service principal
az ad sp create-for-rbac \
  --name "bluekc-healthcare-github-actions" \
  --role "Contributor" \
  --scopes "/subscriptions/{YOUR_SUBSCRIPTION_ID}" \
  --sdk-auth
```

This will output JSON credentials that you'll need for GitHub secrets.

### 2. Pulumi Account

1. Sign up for a free account at [app.pulumi.com](https://app.pulumi.com)
2. Create a new access token in your Pulumi account settings
3. Save this token for the GitHub secrets setup

### 3. GitHub Repository Secrets

Add the following secrets to your GitHub repository (Settings → Secrets and variables → Actions):

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `PULUMI_ACCESS_TOKEN` | Your Pulumi Cloud access token | `pul-abc123...` |
| `AZURE_CLIENT_ID` | Azure Service Principal Client ID | `12345678-1234-1234-1234-123456789012` |
| `AZURE_CLIENT_SECRET` | Azure Service Principal Client Secret | `your-client-secret` |
| `AZURE_TENANT_ID` | Azure Tenant ID | `87654321-4321-4321-4321-210987654321` |
| `AZURE_SUBSCRIPTION_ID` | Azure Subscription ID | `abcdef12-3456-7890-abcd-ef1234567890` |
| `AZURE_CREDENTIALS` | Complete JSON output from Service Principal creation | See below |

#### AZURE_CREDENTIALS Format:
```json
{
  "clientId": "12345678-1234-1234-1234-123456789012",
  "clientSecret": "your-client-secret",
  "subscriptionId": "abcdef12-3456-7890-abcd-ef1234567890",
  "tenantId": "87654321-4321-4321-4321-210987654321"
}
```

## 🚀 Deployment Workflows

### Automatic Deployment Triggers

The workflow automatically triggers on:

1. **Push to `main` branch** → Deploys to **Production**
2. **Push to `develop` branch** → Deploys to **Staging** 
3. **Pull Request to `main`** → Shows **Preview** of changes
4. **Manual Trigger** → Deploy to chosen environment

### Manual Deployment

You can manually trigger a deployment:

1. Go to **Actions** tab in your GitHub repository
2. Select **"Deploy to Azure with Pulumi"** workflow
3. Click **"Run workflow"**
4. Choose your target environment (dev/staging/production)
5. Click **"Run workflow"**

## 📁 Infrastructure Code Structure

```
infra/
├── Pulumi.yaml          # Pulumi project configuration
├── package.json         # Node.js dependencies
├── tsconfig.json       # TypeScript configuration
└── index.ts            # Main infrastructure code
```

### Key Components in `index.ts`:

- **Resource Group**: Contains all resources
- **Container Registry**: Stores Docker images
- **Log Analytics**: Centralized logging
- **Container Apps Environment**: Managed hosting environment
- **Container App**: Your main application
- **MySQL Container**: Database for development

## 🔒 Security Features

- **Managed Identities**: Secure access between Azure services
- **Key Vault Integration**: Secure secret management
- **Private Registry**: Docker images stored securely in ACR
- **HTTPS Only**: All external traffic encrypted
- **Network Isolation**: Internal communication between services

## 🎯 Environment Configuration

The workflow supports three environments:

| Environment | Branch | Stack Name | Use Case |
|-------------|--------|------------|----------|
| **Development** | `feature/*` | `bluekc-healthcare-dev` | Testing and development |
| **Staging** | `develop` | `bluekc-healthcare-staging` | Pre-production testing |
| **Production** | `main` | `bluekc-healthcare-production` | Live application |

## 🔍 Monitoring Your Deployment

### 1. GitHub Actions Logs
- View real-time deployment progress in the Actions tab
- See detailed logs for each step
- Review the deployment summary

### 2. Azure Portal
- Monitor resource health and metrics
- View application logs
- Set up alerts and scaling rules

### 3. Application Health Checks
- The workflow automatically verifies your app is responding
- Health check retries up to 10 times
- Fails deployment if app doesn't respond

## 🛠️ Customization Options

### Environment Variables
Customize the deployment by modifying these in the workflow:

```yaml
PULUMI_CONFIG_bluekc:environment: ${{ steps.set-env.outputs.environment }}
PULUMI_CONFIG_bluekc:appName: "bluekc-healthcare"
```

### Resource Sizing
Modify container resources in `infra/index.ts`:

```typescript
resources: {
    cpu: 1.0,        // CPU cores
    memory: "2Gi",   // Memory allocation
}
```

### Scaling Configuration
Adjust auto-scaling rules:

```typescript
scale: {
    minReplicas: 1,
    maxReplicas: 10,
    rules: [{
        name: "http-requests",
        http: {
            metadata: {
                concurrentRequests: "10"
            }
        }
    }]
}
```

## 🐛 Troubleshooting

### Common Issues:

1. **Authentication Errors**
   - Verify all Azure secrets are correctly set
   - Check Service Principal permissions
   - Ensure subscription ID is correct

2. **Pulumi Stack Errors**
   - Check Pulumi access token is valid
   - Verify stack naming conventions
   - Review infrastructure code for syntax errors

3. **Docker Build Failures**
   - Ensure Dockerfile exists in repository root
   - Check Docker build context and dependencies
   - Verify base image availability

4. **Container App Deployment Issues**
   - Check resource quotas in Azure subscription
   - Verify container registry credentials
   - Review application logs in Azure Portal

### Getting Help:

- **Azure Documentation**: [Container Apps](https://docs.microsoft.com/en-us/azure/container-apps/)
- **Pulumi Documentation**: [Azure Native Provider](https://www.pulumi.com/registry/packages/azure-native/)
- **GitHub Actions**: [Pulumi Actions](https://github.com/pulumi/actions)

## 🎉 Success Indicators

When deployment succeeds, you'll see:
- ✅ All workflow steps complete successfully
- 🌐 Application URL in deployment summary
- 📊 Resources created in Azure Portal
- 🔍 Application responding to health checks

Your application will be available at the URL shown in the deployment summary!

## 📈 Next Steps

After successful deployment:
1. Set up monitoring and alerting
2. Configure custom domains
3. Implement CI/CD for database migrations  
4. Set up staging/production promotion workflows
5. Add performance and security testing
