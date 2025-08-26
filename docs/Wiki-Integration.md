# GitHub Wiki Integration

This document provides instructions for integrating the comprehensive BlueKC Healthcare Portal documentation into GitHub Wiki.

## Documentation Structure

The documentation is organized into the following files, ready for GitHub Wiki integration:

```
docs/
├── README.md                           # Main documentation index
├── Frontend-Documentation.md          # React/TypeScript frontend guide
├── Backend-API-Documentation.md       # .NET Web API backend guide  
├── Python-Services-Documentation.md   # Analytics & ML services guide
├── Database-Documentation.md          # MySQL database schema guide
├── Setup-Deployment-Documentation.md  # Setup and deployment guide
├── Testing-Documentation.md           # Comprehensive testing guide
└── Wiki-Integration.md                # This file
```

## Wiki Page Setup

### 1. Create Wiki Pages

Create the following pages in your GitHub Wiki:

- **Home** (from `README.md`)
- **Frontend-Documentation** (from `Frontend-Documentation.md`)
- **Backend-API-Documentation** (from `Backend-API-Documentation.md`)
- **Python-Services-Documentation** (from `Python-Services-Documentation.md`)
- **Database-Documentation** (from `Database-Documentation.md`)
- **Setup-Deployment-Documentation** (from `Setup-Deployment-Documentation.md`)
- **Testing-Documentation** (from `Testing-Documentation.md`)

### 2. Update Wiki Navigation

Configure your Wiki sidebar (`_Sidebar.md`) with:

```markdown
## 📚 BlueKC Documentation

### Quick Start
- [Home](Home)
- [Getting Started](Setup-Deployment-Documentation#quick-start-guide)
- [Demo Accounts](Home#demo-accounts)

### Architecture
- [Application Overview](Home#application-overview)
- [System Architecture](Home#architecture-and-components)
- [Technology Stack](Home#technology-stack)

### Frontend
- [Frontend Documentation](Frontend-Documentation)
- [Components](Frontend-Documentation#page-components)
- [UI Elements](Frontend-Documentation#ui-elements)
- [Styling System](Frontend-Documentation#frontend-styling-and-design-system)

### Backend
- [Backend API Documentation](Backend-API-Documentation)
- [Authentication](Backend-API-Documentation#authentication-system)
- [API Endpoints](Backend-API-Documentation#claims-management-api)
- [Data Models](Backend-API-Documentation#data-models-and-entities)

### Services
- [Python Services](Python-Services-Documentation)
- [Analytics Service](Python-Services-Documentation#analytics-service)
- [ML Predictions](Python-Services-Documentation#ml-predictions-service)
- [Algorithms](Python-Services-Documentation#machine-learning-models-and-algorithms)

### Database
- [Database Documentation](Database-Documentation)
- [Schema Design](Database-Documentation#table-schemas)
- [Relationships](Database-Documentation#entity-relationships)
- [Optimization](Database-Documentation#performance-optimization)

### Deployment
- [Setup & Deployment](Setup-Deployment-Documentation)
- [Development Setup](Setup-Deployment-Documentation#detailed-setup-instructions)
- [Production Deployment](Setup-Deployment-Documentation#production-deployment)
- [Troubleshooting](Setup-Deployment-Documentation#troubleshooting)

### Testing
- [Testing Documentation](Testing-Documentation)
- [Unit Testing](Testing-Documentation#frontend-testing)
- [Integration Testing](Testing-Documentation#backend-testing)
- [E2E Testing](Testing-Documentation#end-to-end-testing)
```

### 3. Create Wiki Footer

Configure your Wiki footer (`_Footer.md`) with:

```markdown
---

**BlueKC Healthcare Portal** - Professional healthcare insurance management system

🔗 [Repository](https://github.com/GHCopilot-Examples/AzureDevOps) | 
📖 [Documentation](https://github.com/GHCopilot-Examples/AzureDevOps/wiki) | 
🚀 [Quick Start](Setup-Deployment-Documentation#quick-start-guide) | 
🐛 [Issues](https://github.com/GHCopilot-Examples/AzureDevOps/issues)
```

## Automated Wiki Updates

### GitHub Action for Wiki Sync

Create `.github/workflows/wiki-sync.yml`:

```yaml
name: Sync Documentation to Wiki

on:
  push:
    branches: [ main ]
    paths: 
      - 'docs/**'
  workflow_dispatch:

jobs:
  sync-wiki:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout repository
      uses: actions/checkout@v4
      
    - name: Checkout wiki
      uses: actions/checkout@v4
      with:
        repository: ${{ github.repository }}.wiki
        path: wiki
        token: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Copy documentation files to wiki
      run: |
        # Copy main documentation files
        cp docs/README.md wiki/Home.md
        cp docs/Frontend-Documentation.md wiki/Frontend-Documentation.md
        cp docs/Backend-API-Documentation.md wiki/Backend-API-Documentation.md
        cp docs/Python-Services-Documentation.md wiki/Python-Services-Documentation.md
        cp docs/Database-Documentation.md wiki/Database-Documentation.md
        cp docs/Setup-Deployment-Documentation.md wiki/Setup-Deployment-Documentation.md
        cp docs/Testing-Documentation.md wiki/Testing-Documentation.md
        
        # Update internal links to work with wiki
        sed -i 's/\.\/Frontend-Documentation\.md/Frontend-Documentation/g' wiki/Home.md
        sed -i 's/\.\/Backend-API-Documentation\.md/Backend-API-Documentation/g' wiki/Home.md
        sed -i 's/\.\/Python-Services-Documentation\.md/Python-Services-Documentation/g' wiki/Home.md
        sed -i 's/\.\/Database-Documentation\.md/Database-Documentation/g' wiki/Home.md
        sed -i 's/\.\/Setup-Deployment-Documentation\.md/Setup-Deployment-Documentation/g' wiki/Home.md
        sed -i 's/\.\/Testing-Documentation\.md/Testing-Documentation/g' wiki/Home.md
    
    - name: Create sidebar
      run: |
        cat > wiki/_Sidebar.md << 'EOF'
        ## 📚 BlueKC Documentation
        
        ### Quick Start
        - [Home](Home)
        - [Getting Started](Setup-Deployment-Documentation#quick-start-guide)
        - [Demo Accounts](Home#demo-accounts)
        
        ### Architecture
        - [Application Overview](Home#application-overview)
        - [System Architecture](Home#architecture-and-components)
        - [Technology Stack](Home#technology-stack)
        
        ### Frontend
        - [Frontend Documentation](Frontend-Documentation)
        - [Components](Frontend-Documentation#page-components)
        - [UI Elements](Frontend-Documentation#ui-elements)
        
        ### Backend
        - [Backend API Documentation](Backend-API-Documentation)
        - [Authentication](Backend-API-Documentation#authentication-system)
        - [API Endpoints](Backend-API-Documentation#claims-management-api)
        
        ### Services
        - [Python Services](Python-Services-Documentation)
        - [Analytics Service](Python-Services-Documentation#analytics-service)
        - [ML Predictions](Python-Services-Documentation#ml-predictions-service)
        
        ### Database
        - [Database Documentation](Database-Documentation)
        - [Schema Design](Database-Documentation#table-schemas)
        - [Relationships](Database-Documentation#entity-relationships)
        
        ### Deployment
        - [Setup & Deployment](Setup-Deployment-Documentation)
        - [Development Setup](Setup-Deployment-Documentation#detailed-setup-instructions)
        - [Production Deployment](Setup-Deployment-Documentation#production-deployment)
        
        ### Testing
        - [Testing Documentation](Testing-Documentation)
        - [Unit Testing](Testing-Documentation#frontend-testing)
        - [Integration Testing](Testing-Documentation#backend-testing)
        - [E2E Testing](Testing-Documentation#end-to-end-testing)
        EOF
    
    - name: Create footer
      run: |
        cat > wiki/_Footer.md << 'EOF'
        ---
        
        **BlueKC Healthcare Portal** - Professional healthcare insurance management system
        
        🔗 [Repository](https://github.com/GHCopilot-Examples/AzureDevOps) | 
        📖 [Documentation](https://github.com/GHCopilot-Examples/AzureDevOps/wiki) | 
        🚀 [Quick Start](Setup-Deployment-Documentation#quick-start-guide) | 
        🐛 [Issues](https://github.com/GHCopilot-Examples/AzureDevOps/issues)
        EOF
    
    - name: Commit and push changes to wiki
      run: |
        cd wiki
        git config --local user.email "action@github.com"
        git config --local user.name "GitHub Action"
        git add .
        git diff --staged --quiet || git commit -m "Sync documentation from main repository $(date)"
        git push
```

## Manual Wiki Setup Instructions

If you prefer manual setup:

### 1. Enable Wiki
1. Go to your repository Settings
2. Scroll down to Features section
3. Check "Wikis"

### 2. Create Wiki Pages
1. Go to Wiki tab in your repository
2. Click "Create the first page"
3. Copy content from each documentation file
4. Create separate pages for each major section

### 3. Link Between Pages
Update internal links to use Wiki format:
- Change `./Frontend-Documentation.md` to `Frontend-Documentation`
- Change `./Backend-API-Documentation.md` to `Backend-API-Documentation`
- Etc.

### 4. Add Navigation
Create sidebar and organize pages logically for easy navigation.

## Wiki Maintenance

### Keeping Documentation Current
- Set up automated sync workflow (recommended)
- Or manually update wiki when documentation changes
- Review wiki structure periodically for improvements

### Content Guidelines
- Keep wiki content identical to repository documentation
- Use consistent formatting and structure
- Include code examples and practical guidance
- Update links and references as needed

### Performance Optimization
- Optimize large pages by splitting into smaller sections
- Use anchors for quick navigation within pages
- Consider loading times for pages with many images

## Benefits of Wiki Integration

### For Users
- **Easy Navigation**: Searchable, organized documentation
- **Always Current**: Automated sync keeps content fresh
- **Mobile Friendly**: GitHub Wiki responsive design
- **Quick Access**: Direct links to specific sections

### For Developers
- **Single Source**: Documentation maintained in repository
- **Version Control**: Documentation changes tracked with code
- **Automated Updates**: No manual wiki maintenance
- **Consistent Format**: Same markdown files in both locations

---

This documentation provides everything needed to set up a comprehensive GitHub Wiki for the BlueKC Healthcare Portal, ensuring users have easy access to detailed technical documentation.