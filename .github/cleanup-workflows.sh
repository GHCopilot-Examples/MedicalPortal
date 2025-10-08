#!/bin/bash

# GitHub Actions Cleanup Script
# This script deletes workflow runs for workflows that no longer exist

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🧹 GitHub Actions Workflow Cleanup${NC}"
echo "======================================"
echo ""

# Check if gh CLI is installed
if ! command -v gh &> /dev/null; then
    echo -e "${RED}❌ GitHub CLI (gh) is not installed.${NC}"
    echo ""
    echo "Install with: brew install gh"
    echo "Then run: gh auth login"
    exit 1
fi

# Check if authenticated
if ! gh auth status &> /dev/null; then
    echo -e "${RED}❌ Not authenticated with GitHub CLI.${NC}"
    echo ""
    echo "Run: gh auth login"
    exit 1
fi

echo -e "${GREEN}✅ GitHub CLI is installed and authenticated${NC}"
echo ""

# Get repository info
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
echo "Repository: $REPO"
echo ""

# Delete workflow runs for deleted workflows
echo -e "${YELLOW}Deleting runs for 'Deploy to Azure' workflow...${NC}"
RUN_IDS=$(gh run list --workflow="Deploy to Azure" --json databaseId --jq '.[].databaseId' 2>/dev/null || echo "")
if [ -z "$RUN_IDS" ]; then
    echo "  No runs found for 'Deploy to Azure'"
else
    echo "$RUN_IDS" | while read -r run_id; do
        gh run delete "$run_id" --yes 2>/dev/null && echo "  ✅ Deleted run $run_id"
    done
fi
echo ""

echo -e "${YELLOW}Deleting runs for 'Infrastructure Preview' workflow...${NC}"
RUN_IDS=$(gh run list --workflow="Infrastructure Preview" --json databaseId --jq '.[].databaseId' 2>/dev/null || echo "")
if [ -z "$RUN_IDS" ]; then
    echo "  No runs found for 'Infrastructure Preview'"
else
    echo "$RUN_IDS" | while read -r run_id; do
        gh run delete "$run_id" --yes 2>/dev/null && echo "  ✅ Deleted run $run_id"
    done
fi
echo ""

# Optional: Clean up old "Comprehensive Test Suite" runs (renamed to "CI Tests")
echo -e "${YELLOW}Do you want to delete old 'Comprehensive Test Suite' runs? (renamed to 'CI Tests')${NC}"
read -p "This will clear workflow history [y/N]: " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Deleting runs for 'Comprehensive Test Suite' workflow...${NC}"
    RUN_IDS=$(gh run list --workflow="Comprehensive Test Suite with 90% Coverage Enforcement" --json databaseId --jq '.[].databaseId' 2>/dev/null || echo "")
    if [ -z "$RUN_IDS" ]; then
        echo "  No runs found"
    else
        echo "$RUN_IDS" | while read -r run_id; do
            gh run delete "$run_id" --yes 2>/dev/null && echo "  ✅ Deleted run $run_id"
        done
    fi
else
    echo "  Skipping old workflow runs"
fi
echo ""

echo -e "${GREEN}✅ Cleanup complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Go to Settings → Branches → Edit protection rule for 'main'"
echo "2. Under 'Require status checks', add: 'Test Suite Status'"
echo "3. Remove old checks: backend-tests, frontend-tests, python-tests, etc."
echo "4. Save changes"
echo ""
echo "Then test by creating a new PR - you should see only 1 status check!"
