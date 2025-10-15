#!/bin/bash

# Git PR File Comparison Script
# Usage: ./compare-pr.sh <PR-BRANCH-NAME> <FILE-PATH>
# Example: ./compare-pr.sh Fix_Total_CostsNAN_Error frontend/src/components/PageTransition.tsx

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if correct number of arguments provided
if [ "$#" -ne 2 ]; then
    echo -e "${RED}Error: Invalid number of arguments${NC}"
    echo "Usage: $0 <PR-BRANCH-NAME> <FILE-PATH>"
    echo ""
    echo "Example:"
    echo "  $0 Fix_Total_CostsNAN_Error frontend/src/components/PageTransition.tsx"
    exit 1
fi

PR_BRANCH=$1
FILE_PATH=$2
FILENAME=$(basename "$FILE_PATH")
TEMP_DIR="/tmp/git-compare-$(date +%s)"

echo -e "${GREEN}Git PR File Comparison Tool${NC}"
echo "================================"
echo ""

# Create temporary directory
echo -e "${YELLOW}Creating temporary directory: $TEMP_DIR${NC}"
mkdir -p "$TEMP_DIR"

# Fetch latest changes
echo -e "${YELLOW}Fetching latest changes from remote...${NC}"
git fetch origin 2>&1 | sed 's/^/  /'

# Check if main branch exists
if ! git rev-parse --verify origin/main >/dev/null 2>&1; then
    echo -e "${RED}Error: origin/main branch not found${NC}"
    rm -rf "$TEMP_DIR"
    exit 1
fi

# Check if PR branch exists
if ! git rev-parse --verify origin/$PR_BRANCH >/dev/null 2>&1; then
    echo -e "${RED}Error: origin/$PR_BRANCH branch not found${NC}"
    echo -e "${YELLOW}Available remote branches:${NC}"
    git branch -r | grep -v HEAD | sed 's/^/  /'
    rm -rf "$TEMP_DIR"
    exit 1
fi

# Extract main branch version
echo -e "${YELLOW}Extracting file from main branch...${NC}"
if git show origin/main:"$FILE_PATH" > "$TEMP_DIR/$FILENAME-main" 2>/dev/null; then
    echo -e "${GREEN}✓ Successfully extracted from main branch${NC}"
else
    echo -e "${RED}Error: Could not extract file from main branch${NC}"
    echo -e "${YELLOW}File may not exist at: $FILE_PATH${NC}"
    rm -rf "$TEMP_DIR"
    exit 1
fi

# Extract PR branch version
echo -e "${YELLOW}Extracting file from PR branch ($PR_BRANCH)...${NC}"
if git show origin/$PR_BRANCH:"$FILE_PATH" > "$TEMP_DIR/$FILENAME-pr" 2>/dev/null; then
    echo -e "${GREEN}✓ Successfully extracted from PR branch${NC}"
else
    echo -e "${RED}Error: Could not extract file from PR branch${NC}"
    echo -e "${YELLOW}File may not exist at: $FILE_PATH${NC}"
    rm -rf "$TEMP_DIR"
    exit 1
fi

# Show file sizes
echo ""
echo "File sizes:"
echo "  Main branch:  $(wc -l < "$TEMP_DIR/$FILENAME-main") lines"
echo "  PR branch:    $(wc -l < "$TEMP_DIR/$FILENAME-pr") lines"

# Show diff summary
echo ""
echo -e "${YELLOW}Diff summary:${NC}"
DIFF_LINES=$(diff "$TEMP_DIR/$FILENAME-main" "$TEMP_DIR/$FILENAME-pr" | wc -l)
if [ "$DIFF_LINES" -eq 0 ]; then
    echo -e "${GREEN}No differences found${NC}"
else
    echo -e "${YELLOW}Found $DIFF_LINES lines of differences${NC}"
fi

echo ""

# Check if VS Code is available
if command -v code &> /dev/null; then
    echo -e "${GREEN}Opening comparison in VS Code...${NC}"
    code --diff "$TEMP_DIR/$FILENAME-main" "$TEMP_DIR/$FILENAME-pr"
    echo ""
    echo -e "${GREEN}✓ Comparison opened in VS Code${NC}"
else
    echo -e "${RED}VS Code CLI not found${NC}"
    echo -e "${YELLOW}You can manually compare these files:${NC}"
    echo "  Main branch: $TEMP_DIR/$FILENAME-main"
    echo "  PR branch:   $TEMP_DIR/$FILENAME-pr"
fi

echo ""
echo -e "${YELLOW}Files saved to: $TEMP_DIR${NC}"
echo -e "${YELLOW}To clean up, run: rm -rf $TEMP_DIR${NC}"
echo ""
echo -e "${GREEN}Done!${NC}"
