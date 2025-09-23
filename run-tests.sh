#!/bin/bash

# My Life My Story - Playwright Test Runner Script
# This script sets up and runs comprehensive browser tests

set -e  # Exit on any error

echo "🎭 My Life My Story - Playwright Test Runner"
echo "============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
TEST_TYPE="all"
HEADLESS="true"
BROWSER="all"
BASE_URL="${NEXT_PUBLIC_BASE_URL:-http://localhost:3000}"

# Function to display help
show_help() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -t, --test-type TYPE    Test type: all, auth, visual, performance, basic (default: all)"
    echo "  -b, --browser BROWSER   Browser: chrome, firefox, safari, mobile, all (default: all)"
    echo "  -u, --url URL           Base URL to test (default: http://localhost:3000)"
    echo "  -h, --headed            Run tests in headed mode (show browser)"
    echo "  -d, --debug             Run tests in debug mode"
    echo "  -i, --install           Install Playwright browsers and dependencies"
    echo "  -r, --report            Show test report after completion"
    echo "  --setup                 Run setup only (install dependencies)"
    echo "  --help                  Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                                    # Run all tests"
    echo "  $0 -t auth -h                        # Run auth tests with browser UI"
    echo "  $0 -t visual -b chrome               # Run visual tests in Chrome only"
    echo "  $0 -u http://staging.mysite.com      # Test against staging environment"
    echo "  $0 --setup                           # Install dependencies only"
    echo ""
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -t|--test-type)
            TEST_TYPE="$2"
            shift 2
            ;;
        -b|--browser)
            BROWSER="$2"
            shift 2
            ;;
        -u|--url)
            BASE_URL="$2"
            shift 2
            ;;
        -h|--headed)
            HEADLESS="false"
            shift
            ;;
        -d|--debug)
            DEBUG="true"
            shift
            ;;
        -i|--install)
            INSTALL_ONLY="true"
            shift
            ;;
        -r|--report)
            SHOW_REPORT="true"
            shift
            ;;
        --setup)
            SETUP_ONLY="true"
            shift
            ;;
        --help)
            show_help
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to install dependencies
install_dependencies() {
    echo -e "${BLUE}📦 Installing Playwright dependencies...${NC}"
    
    if ! command_exists npm; then
        echo -e "${RED}❌ npm is not installed. Please install Node.js and npm first.${NC}"
        exit 1
    fi
    
    # Install npm dependencies
    echo -e "${YELLOW}Installing npm packages...${NC}"
    npm install
    
    # Install Playwright browsers
    echo -e "${YELLOW}Installing Playwright browsers...${NC}"
    npx playwright install
    
    # Install system dependencies
    echo -e "${YELLOW}Installing system dependencies...${NC}"
    npx playwright install-deps
    
    echo -e "${GREEN}✅ Dependencies installed successfully!${NC}"
}

# Function to check if app is running
check_app_running() {
    echo -e "${BLUE}🔍 Checking if application is running at ${BASE_URL}...${NC}"
    
    if command_exists curl; then
        if curl -s --fail "${BASE_URL}" > /dev/null; then
            echo -e "${GREEN}✅ Application is running and accessible${NC}"
            return 0
        else
            echo -e "${RED}❌ Application is not accessible at ${BASE_URL}${NC}"
            echo -e "${YELLOW}💡 Make sure to start your application first:${NC}"
            echo -e "   npm run dev"
            echo -e "   or"
            echo -e "   npm run build && npm run start"
            return 1
        fi
    else
        echo -e "${YELLOW}⚠️  curl not found. Skipping connectivity check.${NC}"
        return 0
    fi
}

# Function to build test command
build_test_command() {
    local cmd="npx playwright test"
    
    # Add test type
    case $TEST_TYPE in
        "auth")
            cmd="$cmd auth.spec.ts"
            ;;
        "visual")
            cmd="$cmd visual.spec.ts"
            ;;
        "performance")
            cmd="$cmd performance.spec.ts"
            ;;
        "basic")
            cmd="$cmd e2e.spec.ts"
            ;;
        "all")
            # Run all tests
            ;;
        *)
            echo -e "${RED}❌ Unknown test type: $TEST_TYPE${NC}"
            exit 1
            ;;
    esac
    
    # Add browser selection
    case $BROWSER in
        "chrome")
            cmd="$cmd --project=chromium"
            ;;
        "firefox")
            cmd="$cmd --project=firefox"
            ;;
        "safari")
            cmd="$cmd --project=webkit"
            ;;
        "mobile")
            cmd="$cmd --project='Mobile Chrome'"
            ;;
        "all")
            # Use all browsers
            ;;
        *)
            echo -e "${RED}❌ Unknown browser: $BROWSER${NC}"
            exit 1
            ;;
    esac
    
    # Add headed mode
    if [[ "$HEADLESS" == "false" ]]; then
        cmd="$cmd --headed"
    fi
    
    # Add debug mode
    if [[ "$DEBUG" == "true" ]]; then
        cmd="$cmd --debug"
    fi
    
    echo "$cmd"
}

# Function to run tests
run_tests() {
    echo -e "${BLUE}🎭 Starting Playwright tests...${NC}"
    echo -e "${YELLOW}Configuration:${NC}"
    echo -e "  Test Type: $TEST_TYPE"
    echo -e "  Browser: $BROWSER"
    echo -e "  Base URL: $BASE_URL"
    echo -e "  Headed: $([[ "$HEADLESS" == "false" ]] && echo "Yes" || echo "No")"
    echo ""
    
    # Set environment variables
    export BASE_URL="$BASE_URL"
    
    # Build and run the test command
    local test_cmd=$(build_test_command)
    echo -e "${YELLOW}Running: $test_cmd${NC}"
    echo ""
    
    if eval "$test_cmd"; then
        echo -e "${GREEN}✅ Tests completed successfully!${NC}"
        
        # Show report if requested
        if [[ "$SHOW_REPORT" == "true" ]]; then
            echo -e "${BLUE}📊 Opening test report...${NC}"
            npx playwright show-report
        fi
        
        return 0
    else
        echo -e "${RED}❌ Tests failed!${NC}"
        echo -e "${YELLOW}💡 Tips:${NC}"
        echo -e "  - Check the test report: npx playwright show-report"
        echo -e "  - Run with --headed to see browser interactions"
        echo -e "  - Run with --debug to step through tests"
        echo -e "  - Check screenshots in test-results/screenshots/"
        return 1
    fi
}

# Function to show summary
show_summary() {
    echo ""
    echo -e "${BLUE}📋 Test Summary${NC}"
    echo "==============="
    
    if [[ -d "test-results" ]]; then
        echo -e "${YELLOW}Test artifacts location:${NC} $(pwd)/test-results/"
        
        if [[ -d "test-results/screenshots" ]]; then
            local screenshot_count=$(find test-results/screenshots -name "*.png" 2>/dev/null | wc -l)
            echo -e "${YELLOW}Screenshots captured:${NC} $screenshot_count"
        fi
        
        echo -e "${YELLOW}View detailed report:${NC} npx playwright show-report"
    fi
    
    echo ""
    echo -e "${YELLOW}Available test commands:${NC}"
    echo -e "  npm run test:e2e           # Run all tests"
    echo -e "  npm run test:auth          # Run auth tests only"
    echo -e "  npm run test:visual        # Run visual tests only"
    echo -e "  npm run test:e2e:ui        # Run with interactive UI"
    echo -e "  npm run test:report        # Show test report"
}

# Main execution
main() {
    echo -e "${BLUE}Starting at $(date)${NC}"
    echo ""
    
    # Handle setup-only mode
    if [[ "$SETUP_ONLY" == "true" ]]; then
        install_dependencies
        exit 0
    fi
    
    # Handle install-only mode
    if [[ "$INSTALL_ONLY" == "true" ]]; then
        install_dependencies
        exit 0
    fi
    
    # Check if Playwright is installed
    if ! command_exists npx || ! npx playwright --version >/dev/null 2>&1; then
        echo -e "${YELLOW}⚠️  Playwright not found. Installing dependencies...${NC}"
        install_dependencies
    fi
    
    # Check if app is running (unless in debug mode)
    if [[ "$DEBUG" != "true" ]]; then
        if ! check_app_running; then
            exit 1
        fi
    fi
    
    # Create test results directory
    mkdir -p test-results/screenshots
    
    # Run tests
    if run_tests; then
        show_summary
        exit 0
    else
        show_summary
        exit 1
    fi
}

# Run main function
main "$@"