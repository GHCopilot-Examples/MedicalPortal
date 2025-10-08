# GitHub Actions Workflow Cleanup Guide

## ✅ Completed Changes

1. **Deleted workflows:**
   - ❌ `deploy-to-azure.yml` - Azure deployment workflow (removed)
   - ❌ `infrastructure-preview.yml` - Infrastructure preview workflow (removed)

2. **Optimized workflow:**
   - ✅ Renamed: `Comprehensive Test Suite` → `CI/CD Tests` (shorter, cleaner)
   - ✅ Consolidated status check: All test jobs now report to single `Test Suite Status` job
   - ✅ **This is the ONLY status check that will appear on PRs**

## 🎯 What You'll See on Pull Requests

**Before:** 5 separate status checks

- ❌ backend-tests
- ❌ frontend-tests
- ❌ python-tests
- ❌ integration-tests
- ❌ test-status

**After:** 1 consolidated status check

- ✅ **Test Suite Status** (includes all test results)

## 🔧 Required: Update Branch Protection Rules

To ensure the consolidated status check is enforced on PRs:

1. Go to your repo: **Settings** → **Branches**
2. Edit the branch protection rule for `main`
3. Under **"Require status checks to pass before merging"**:
   - ✅ Check: **Test Suite Status** (this is the new consolidated check)
   - ❌ Uncheck/Remove: backend-tests, frontend-tests, python-tests, integration-tests, test-status
4. Save changes

## 🧹 Delete Previous Workflow Runs

You have 3 options to clean up old workflow runs:

### Option 1: GitHub UI (Manual, but simple)

1. Go to **Actions** tab in your repository
2. Select each old workflow from the left sidebar:
   - "Deploy to Azure"
   - "Infrastructure Preview"
   - Any old "Comprehensive Test Suite" runs you want to remove
3. Click **"..."** menu → **Delete workflow**
4. Confirm deletion

### Option 2: GitHub CLI (Bulk delete - RECOMMENDED)

```bash
# Install GitHub CLI if needed
brew install gh

# Authenticate
gh auth login

# Delete all runs for the deleted workflows
gh run list --workflow="Deploy to Azure" --json databaseId --jq '.[].databaseId' | xargs -I {} gh run delete {}
gh run list --workflow="Infrastructure Preview" --json databaseId --jq '.[].databaseId' | xargs -I {} gh run delete {}

# Optional: Delete old "Comprehensive Test Suite" runs (now renamed to "CI/CD Tests")
# Only delete if you want to clear history
# gh run list --workflow="Comprehensive Test Suite" --json databaseId --jq '.[].databaseId' | xargs -I {} gh run delete {}
```

### Option 3: API Script (Most powerful)

```bash
# Delete all workflow runs older than 30 days
#!/bin/bash

REPO="YOUR_GITHUB_USERNAME/medicalportal_demo"
DAYS_OLD=30

# Get all workflow runs older than specified days
gh api "/repos/$REPO/actions/runs" \
  --jq ".workflow_runs[] | select(.created_at < \"$(date -v-${DAYS_OLD}d -u +%Y-%m-%dT%H:%M:%SZ)\") | .id" \
  | xargs -I {} gh api -X DELETE "/repos/$REPO/actions/runs/{}"
```

## 📊 Test Coverage Requirements

All tests must maintain minimum coverage:

- **Backend (.NET)**: 90% line coverage
- **Frontend (React/TypeScript)**: 90% lines, functions, branches, statements
- **Python Services**: 50% overall coverage (API routes tested, some endpoints under development)

## 🚀 Testing the Changes

After committing these workflow changes:

1. Create a test PR or push to `develop`
2. Go to **Actions** tab
3. You should see the new **"CI/CD Tests"** workflow running
4. On the PR, you'll see only **1 status check**: "Test Suite Status"
5. This single check contains all test results (backend, frontend, python, integration)

## ⚙️ Workflow Structure

The optimized workflow runs tests in parallel:

```text
CI/CD Tests Workflow
├── backend-tests ───┐
├── frontend-tests ──┤
├── python-tests ────┤
├── integration-tests┤
├── coverage-report ─┤
└── Test Suite Status (waits for all above)
    └── ✅ Single consolidated status for PR
```

## 📝 Next Steps

1. **Commit these changes:**

   ```bash
   git add .github/workflows/
   git commit -m "ci: consolidate workflows into single PR status check"
   git push
   ```

2. **Update branch protection** (see section above)

3. **Clean up old workflow runs** (use one of the 3 options above)

4. **Test with a new PR** to verify single status check appears

---

**Questions?** The new workflow provides the same test coverage and quality checks, just with a cleaner PR interface! 🎉
