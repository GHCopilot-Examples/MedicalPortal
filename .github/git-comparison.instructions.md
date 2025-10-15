---
applyTo: '**'
description: 'Instructions for comparing PR changes with the main branch and viewing files side by side in IDE'
---

# Git Comparison and PR Review Instructions

This guide provides step-by-step instructions for comparing Pull Request changes against the main branch and viewing them side by side in your IDE.

## Quick Reference Commands

### Compare PR Changes Against Main Branch

When you want to see what changed in a specific file from a PR:

```bash
# Fetch the latest changes from the remote repository
git fetch origin

# Compare a specific file between PR branch and main
git diff origin/main origin/<PR-BRANCH-NAME> -- <FILE-PATH>

# Example: Compare PageTransition.tsx from PR branch to main
git diff origin/main origin/Fix_Total_CostsNAN_Error -- frontend/src/components/PageTransition.tsx
```

### View Specific Commit Changes

When you want to see changes from a specific commit:

```bash
# View changes in a specific commit
git show <COMMIT-HASH>

# View changes for a specific file in a commit
git show <COMMIT-HASH> -- <FILE-PATH>

# Example: View PageTransition.tsx changes from commit 562d5d8
git show 562d5d8 -- frontend/src/components/PageTransition.tsx
```

### Side-by-Side Comparison in IDE

To compare files side by side in your IDE (e.g., VS Code):

#### Method 1: Using Git Diff Tool
```bash
# Set up difftool if not already configured
git config --global diff.tool vscode
git config --global difftool.vscode.cmd 'code --wait --diff $LOCAL $REMOTE'

# Open side-by-side comparison
git difftool origin/main origin/<PR-BRANCH-NAME> -- <FILE-PATH>
```

#### Method 2: Manual Side-by-Side (Recommended for Complex Comparisons)
```bash
# 1. Create a temporary directory for comparison files
mkdir -p /tmp/git-compare

# 2. Save the main branch version
git show origin/main:<FILE-PATH> > /tmp/git-compare/<FILENAME>-main.tsx

# 3. Save the PR branch version
git show origin/<PR-BRANCH-NAME>:<FILE-PATH> > /tmp/git-compare/<FILENAME>-pr.tsx

# 4. Open both files in VS Code for side-by-side comparison
code --diff /tmp/git-compare/<FILENAME>-main.tsx /tmp/git-compare/<FILENAME>-pr.tsx

# Example: Compare PageTransition.tsx from PR #18
git show origin/main:frontend/src/components/PageTransition.tsx > /tmp/git-compare/PageTransition-main.tsx
git show origin/Fix_Total_CostsNAN_Error:frontend/src/components/PageTransition.tsx > /tmp/git-compare/PageTransition-pr.tsx
code --diff /tmp/git-compare/PageTransition-main.tsx /tmp/git-compare/PageTransition-pr.tsx
```

#### Method 3: Using Commit Hash
```bash
# Extract file from specific commit and compare
git show <COMMIT-HASH>:<FILE-PATH> > /tmp/git-compare/<FILENAME>-<COMMIT>.tsx

# Compare with current version
code --diff /tmp/git-compare/<FILENAME>-<COMMIT>.tsx <CURRENT-FILE-PATH>

# Example: Compare PageTransition.tsx from commit 562d5d8
git show 562d5d8:frontend/src/components/PageTransition.tsx > /tmp/git-compare/PageTransition-562d5d8.tsx
code --diff /tmp/git-compare/PageTransition-562d5d8.tsx frontend/src/components/PageTransition.tsx
```

## Common Workflows

### Workflow 1: Review PR Changes Before Merging

```bash
# 1. Fetch latest changes
git fetch origin

# 2. List all changed files in the PR
git diff --name-only origin/main origin/<PR-BRANCH-NAME>

# 3. Review each file individually
git diff origin/main origin/<PR-BRANCH-NAME> -- <FILE-PATH>

# 4. For detailed side-by-side review, use Method 2 above for each file
```

### Workflow 2: Compare Your Current Work with PR Changes

```bash
# 1. Ensure you're on the main branch
git checkout main
git pull origin main

# 2. Create comparison files
git show origin/<PR-BRANCH-NAME>:<FILE-PATH> > /tmp/git-compare/<FILENAME>-pr.tsx

# 3. Compare with your current file
code --diff /tmp/git-compare/<FILENAME>-pr.tsx <FILE-PATH>
```

### Workflow 3: Review Multiple Files from a PR

```bash
# 1. Create a script to compare all changed files
PR_BRANCH="Fix_Total_CostsNAN_Error"
TEMP_DIR="/tmp/git-compare-pr-$(date +%s)"
mkdir -p "$TEMP_DIR"

# 2. Get list of changed files
CHANGED_FILES=$(git diff --name-only origin/main origin/$PR_BRANCH)

# 3. Extract and compare each file
for FILE in $CHANGED_FILES; do
    FILENAME=$(basename "$FILE")
    git show origin/main:"$FILE" > "$TEMP_DIR/$FILENAME-main"
    git show origin/$PR_BRANCH:"$FILE" > "$TEMP_DIR/$FILENAME-pr"
    echo "Comparing $FILE"
    code --diff "$TEMP_DIR/$FILENAME-main" "$TEMP_DIR/$FILENAME-pr"
done
```

## GitHub CLI Alternative

If you have GitHub CLI installed, you can also use:

```bash
# View PR details
gh pr view <PR-NUMBER>

# Checkout PR branch locally
gh pr checkout <PR-NUMBER>

# View PR diff
gh pr diff <PR-NUMBER>

# View PR diff for a specific file
gh pr diff <PR-NUMBER> --name-only
gh pr diff <PR-NUMBER> -- <FILE-PATH>

# Example for PR #18
gh pr view 18
gh pr diff 18 -- frontend/src/components/PageTransition.tsx
```

## Tips and Best Practices

1. **Always Fetch First**: Before comparing, run `git fetch origin` to ensure you have the latest remote changes.

2. **Use Temporary Directories**: Store comparison files in `/tmp` to avoid cluttering your workspace.

3. **Clean Up**: After reviewing, clean up temporary files:
   ```bash
   rm -rf /tmp/git-compare*
   ```

4. **Create Aliases**: Add these to your `.gitconfig` or `.bashrc` for quick access:
   ```bash
   # In ~/.gitconfig
   [alias]
       compare-pr = "!f() { git diff origin/main origin/$1 -- $2; }; f"
       show-pr-file = "!f() { git show origin/$1:$2; }; f"
   
   # Usage:
   git compare-pr Fix_Total_CostsNAN_Error frontend/src/components/PageTransition.tsx
   ```

5. **VS Code Extensions**: Install Git extensions like:
   - GitLens: For enhanced Git capabilities
   - Git History: For viewing file history
   - Git Graph: For visualizing branches

6. **Diff Tools**: Configure your preferred diff tool:
   ```bash
   # For VS Code
   git config --global diff.tool vscode
   git config --global difftool.vscode.cmd 'code --wait --diff $LOCAL $REMOTE'
   
   # For other editors, replace with your editor's command
   ```

## Troubleshooting

### Issue: "Path does not exist"
- **Solution**: Ensure the file path is correct and the file exists in both branches. Use `git ls-tree` to verify:
  ```bash
  git ls-tree -r origin/main --name-only | grep <FILENAME>
  git ls-tree -r origin/<PR-BRANCH> --name-only | grep <FILENAME>
  ```

### Issue: "Cannot open diff in VS Code"
- **Solution**: Ensure VS Code is in your PATH. Test with:
  ```bash
  code --version
  ```
  If not found, add it to PATH or use the full path to VS Code executable.

### Issue: "Remote branch not found"
- **Solution**: Fetch all remote branches:
  ```bash
  git fetch --all
  git branch -r | grep <PR-BRANCH-NAME>
  ```

## Automated Script

Save this script as `compare-pr.sh` in your repository root:

```bash
#!/bin/bash

# Usage: ./compare-pr.sh <PR-BRANCH-NAME> <FILE-PATH>
# Example: ./compare-pr.sh Fix_Total_CostsNAN_Error frontend/src/components/PageTransition.tsx

if [ "$#" -ne 2 ]; then
    echo "Usage: $0 <PR-BRANCH-NAME> <FILE-PATH>"
    exit 1
fi

PR_BRANCH=$1
FILE_PATH=$2
FILENAME=$(basename "$FILE_PATH")
TEMP_DIR="/tmp/git-compare-$(date +%s)"

echo "Creating temporary directory: $TEMP_DIR"
mkdir -p "$TEMP_DIR"

echo "Fetching latest changes..."
git fetch origin

echo "Extracting main branch version..."
git show origin/main:"$FILE_PATH" > "$TEMP_DIR/$FILENAME-main" || {
    echo "Error: Could not extract file from main branch"
    exit 1
}

echo "Extracting PR branch version..."
git show origin/$PR_BRANCH:"$FILE_PATH" > "$TEMP_DIR/$FILENAME-pr" || {
    echo "Error: Could not extract file from PR branch"
    exit 1
}

echo "Opening comparison in VS Code..."
code --diff "$TEMP_DIR/$FILENAME-main" "$TEMP_DIR/$FILENAME-pr"

echo "Files extracted to: $TEMP_DIR"
echo "Clean up with: rm -rf $TEMP_DIR"
```

Make it executable:
```bash
chmod +x compare-pr.sh
```

## Related Resources

- [Git Diff Documentation](https://git-scm.com/docs/git-diff)
- [Git Show Documentation](https://git-scm.com/docs/git-show)
- [VS Code CLI Documentation](https://code.visualstudio.com/docs/editor/command-line)
- [GitHub CLI Documentation](https://cli.github.com/manual/)

---

*This instruction file was created to streamline the process of comparing PR changes with the main branch. Feel free to customize these commands and workflows to fit your specific needs.*
