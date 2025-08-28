import * as pulumi from "@pulumi/pulumi";
import * as azure from "@pulumi/azure-native";

// Get configuration
const config = new pulumi.Config("bluekc");
const azureConfig = new pulumi.Config("azure-native");

const appName = config.get("appName") || "bluekc-healthcare";
const environment = config.get("environment") || "dev";
const location = azureConfig.get("location") || "East US";

// Create resource names with consistent naming convention
const resourceGroupName = `rg-${appName}-${environment}`;
const acrName = `acr${appName}${environment}`.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
const containerAppEnvName = `cae-${appName}-${environment}`;
const containerAppName = `ca-${appName}-${environment}`;
const logAnalyticsName = `la-${appName}-${environment}`;

// Create Resource Group
const resourceGroup = new azure.resources.ResourceGroup("resourceGroup", {
    resourceGroupName: resourceGroupName,
    location: location,
    tags: {
        environment: environment,
        application: appName,
        managedBy: "pulumi"
    }
});

// Create Log Analytics Workspace for Container Apps
const logAnalyticsWorkspace = new azure.operationalinsights.Workspace("logAnalytics", {
    workspaceName: logAnalyticsName,
    resourceGroupName: resourceGroup.name,
    location: location,
    sku: {
        name: "PerGB2018",
    },
    retentionInDays: 30,
    tags: {
        environment: environment,
        application: appName
    }
});

// Create Azure Container Registry
const containerRegistry = new azure.containerregistry.Registry("containerRegistry", {
    registryName: acrName,
    resourceGroupName: resourceGroup.name,
    location: location,
    sku: {
        name: "Basic",
    },
    adminUserEnabled: true,
    tags: {
        environment: environment,
        application: appName
    }
});

// Get ACR credentials for later use
const acrCredentials = azure.containerregistry.listRegistryCredentialsOutput({
    registryName: containerRegistry.name,
    resourceGroupName: resourceGroup.name,
});

// Create Container Apps Environment
const containerAppEnvironment = new azure.app.ManagedEnvironment("containerAppEnvironment", {
    environmentName: containerAppEnvName,
    resourceGroupName: resourceGroup.name,
    location: location,
    appLogsConfiguration: {
        destination: "log-analytics",
        logAnalyticsConfiguration: {
            customerId: logAnalyticsWorkspace.customerId,
            sharedKey: logAnalyticsWorkspace.primarySharedKey,
        },
    },
    tags: {
        environment: environment,
        application: appName
    }
});

// Create Container App
const containerApp = new azure.app.ContainerApp("containerApp", {
    containerAppName: containerAppName,
    resourceGroupName: resourceGroup.name,
    location: location,
    environmentId: containerAppEnvironment.id,
    configuration: {
        activeRevisionsMode: "Single",
        ingress: {
            external: true,
            targetPort: 3000,
            transport: "http",
            allowInsecure: false,
        },
        registries: [{
            server: containerRegistry.loginServer,
            username: acrCredentials.username,
            passwordSecretRef: "acr-password",
        }],
        secrets: [{
            name: "acr-password",
            value: acrCredentials.passwords.apply(passwords => passwords[0].value),
        }, {
            name: "mysql-root-password",
            value: "MonasHealth_Root_2024!"
        }, {
            name: "mysql-password", 
            value: "MonasHealth_User_2024!"
        }, {
            name: "jwt-secret-key",
            value: "MonasHealth-Super-Secret-JWT-Key-2024-Demo-Application-For-Testing"
        }]
    },
    template: {
        containers: [{
            name: "main-app",
            image: pulumi.interpolate`${containerRegistry.loginServer}/${appName}:latest`,
            resources: {
                cpu: 1.0,
                memory: "2Gi",
            },
            env: [{
                name: "NODE_ENV",
                value: "production"
            }, {
                name: "PORT",
                value: "3000"
            }, {
                name: "MYSQL_HOST",
                value: "mysql-service" // This would be your external MySQL service
            }, {
                name: "MYSQL_PORT", 
                value: "3306"
            }, {
                name: "MYSQL_ROOT_PASSWORD",
                secretRef: "mysql-root-password"
            }, {
                name: "MYSQL_DATABASE",
                value: "monas_health_demo"
            }, {
                name: "MYSQL_USER",
                value: "monas_health_user"
            }, {
                name: "MYSQL_PASSWORD",
                secretRef: "mysql-password"
            }, {
                name: "JWT_SECRET_KEY",
                secretRef: "jwt-secret-key"
            }]
        }],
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
    },
    tags: {
        environment: environment,
        application: appName
    }
});

// Optional: Create MySQL Container App for development
const mysqlContainerApp = new azure.app.ContainerApp("mysqlContainerApp", {
    containerAppName: `${containerAppName}-mysql`,
    resourceGroupName: resourceGroup.name,
    location: location,
    environmentId: containerAppEnvironment.id,
    configuration: {
        activeRevisionsMode: "Single",
        ingress: {
            external: false, // Internal only
            targetPort: 3306,
            transport: "tcp",
        },
        secrets: [{
            name: "mysql-root-password",
            value: "MonasHealth_Root_2024!"
        }]
    },
    template: {
        containers: [{
            name: "mysql",
            image: "mysql:8.0.43",
            resources: {
                cpu: 0.5,
                memory: "1Gi",
            },
            env: [{
                name: "MYSQL_ROOT_PASSWORD",
                secretRef: "mysql-root-password"
            }, {
                name: "MYSQL_DATABASE",
                value: "monas_health_demo"
            }, {
                name: "MYSQL_USER",
                value: "monas_health_user"
            }, {
                name: "MYSQL_PASSWORD",
                value: "MonasHealth_User_2024!"
            }]
        }],
        scale: {
            minReplicas: 1,
            maxReplicas: 1,
        }
    },
    tags: {
        environment: environment,
        application: appName
    }
});

// Export important values
export const resourceGroupNameOutput = resourceGroup.name;
export const containerRegistryName = containerRegistry.name;
export const containerRegistryLoginServer = containerRegistry.loginServer;
export const containerAppUrl = pulumi.interpolate`https://${containerApp.latestRevisionFqdn}`;
export const containerAppEnvironmentId = containerAppEnvironment.id;

// Export ACR credentials for GitHub Actions
export const acrUsername = acrCredentials.username;
export const acrPassword = acrCredentials.passwords.apply(passwords => passwords[0].value);
