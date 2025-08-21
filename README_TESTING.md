# Playwright End-to-End Testing Guide

This guide explains how to set up and run comprehensive browser tests for the My Life My Story website using Playwright.

## Overview

The test suite includes:
- **Homepage and navigation testing**
- **Authentication flow testing** (login/signup)
- **Form validation and interaction testing**
- **Responsive design testing** across multiple devices
- **Visual regression testing** with screenshots
- **Performance and error monitoring**
- **Accessibility testing**
- **Media content validation** (images, videos)

## Setup Instructions

### 1. Install Dependencies

First, install the Playwright test framework:

```bash
# Install Playwright and browsers
npm run test:install

# Install system dependencies (Linux/macOS may require this)
npm run test:install:deps
```

### 2. Environment Configuration

Copy the environment template and configure your test settings:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your specific configuration:

```env
# Base URL for testing
BASE_URL=http://localhost:3000

# Test credentials (use test accounts only!)
TEST_EMAIL=test@example.com
TEST_PASSWORD=TestPassword123!

# Backend API URL
NEXT_PUBLIC_BASE_URL=http://localhost:5000
```

### 3. Start Your Application

Ensure your application is running before running tests:

```bash
# Start the development server
npm run dev

# Or start production build
npm run build && npm run start
```

## Running Tests

### Basic Test Commands

```bash
# Run all tests
npm run test:e2e

# Run tests with browser UI (see tests running)
npm run test:e2e:headed

# Open Playwright Test UI (recommended for development)
npm run test:e2e:ui

# Debug mode (opens browser and pauses for debugging)
npm run test:e2e:debug
```

### Browser-Specific Tests

```bash
# Run tests in Chrome only
npm run test:e2e:chrome

# Run tests in Firefox only
npm run test:e2e:firefox

# Run tests in Safari only
npm run test:e2e:safari

# Run mobile tests
npm run test:e2e:mobile
```

### Test Suite Categories

```bash
# Run authentication tests only
npm run test:auth

# Run visual regression tests only
npm run test:visual

# Run basic functionality tests only
npm run test:e2e:basic
```

### View Test Reports

```bash
# Open HTML test report
npm run test:report

# Generate and view test reports
npm run test:ci
```

## Test Structure

### Test Files

- **`tests/e2e.spec.ts`**: Comprehensive end-to-end functionality tests
- **`tests/auth.spec.ts`**: Authentication flow and form validation tests
- **`tests/visual.spec.ts`**: Visual regression and responsive design tests
- **`tests/global-setup.ts`**: Global test setup and configuration

### Test Categories

#### 1. Homepage Tests
- Page loading and basic functionality
- Navigation link testing
- Image loading verification
- Console error detection

#### 2. Public Pages Tests
- All public pages load correctly
- Contact form functionality
- Content accessibility
- Error handling

#### 3. Authentication Tests
- Login form validation
- Signup form validation
- Password visibility toggles
- Social login buttons
- Form accessibility

#### 4. Responsive Design Tests
- Mobile (375px width)
- Tablet (768px width)  
- Desktop (1920px width)
- Content accessibility across devices

#### 5. Visual Regression Tests
- Full page screenshots
- Component state screenshots
- Button interaction states
- Form states (empty, filled, error)
- Theme variations (light/dark mode)

#### 6. Performance Tests
- Page load time monitoring
- Console error detection
- Network failure monitoring
- 404 page handling

## Test Results and Screenshots

### Screenshot Organization

All screenshots are saved in `test-results/screenshots/` with descriptive names:

```
test-results/screenshots/
├── homepage-desktop.png
├── homepage-mobile.png
├── login-page.png
├── signup-validation.png
├── contact-form-filled.png
├── responsive-home-mobile.png
├── visual-about-full.png
└── ...
```

### Test Reports

Playwright generates comprehensive HTML reports showing:
- Test pass/fail status
- Screenshots and videos of failures
- Performance metrics
- Console logs and network activity
- Trace files for debugging

## Debugging Tests

### Interactive Debugging

```bash
# Debug specific test
npm run test:e2e:debug -- --grep "should load homepage"

# Run with browser UI for visual debugging
npm run test:e2e:ui
```

### Recording New Tests

```bash
# Use Playwright codegen to record interactions
npm run test:record
```

This opens a browser where you can interact with your site, and Playwright will generate test code automatically.

### Debugging Failed Tests

When tests fail, Playwright provides:
- Screenshots of the failure moment
- Video recordings of the test run
- Trace files with step-by-step execution
- Console logs and network requests

## CI/CD Integration

### GitHub Actions

For CI/CD pipelines, use:

```bash
npm run test:ci
```

This runs tests with appropriate reporters for continuous integration environments.

### Docker Testing

Tests can be run in Docker for consistent environments:

```dockerfile
FROM mcr.microsoft.com/playwright:focal
COPY . /app
WORKDIR /app
RUN npm install
RUN npm run test:ci
```

## Best Practices

### 1. Test Data Management
- Use test-specific data that won't affect production
- Create dedicated test users and content
- Clean up test data after runs

### 2. Test Reliability
- Use proper waiting strategies (`waitForLoadState`, `waitForTimeout`)
- Handle dynamic content appropriately
- Make tests independent of each other

### 3. Performance Optimization
- Run tests in parallel when possible
- Use headless mode for faster execution
- Cache dependencies and browser installations

### 4. Maintenance
- Regularly update selectors as UI changes
- Keep tests focused and atomic
- Review and update test data periodically

## Troubleshooting

### Common Issues

1. **Tests timing out**
   - Increase timeout values in `playwright.config.ts`
   - Ensure application is fully loaded before tests

2. **Element not found errors**
   - Check if selectors match current HTML structure
   - Use `page.waitForSelector()` for dynamic content

3. **Authentication tests failing**
   - Verify test credentials are correct
   - Check if test user accounts exist and are active

4. **Screenshot differences**
   - Font rendering differences between environments
   - Dynamic content (timestamps, user-generated content)
   - Browser version differences

### Getting Help

- Check Playwright documentation: https://playwright.dev/
- Review test output and trace files
- Use `console.log()` in tests for debugging
- Run tests with `--headed` flag to see browser actions

## Extending Tests

To add new tests:

1. Create new `.spec.ts` files in the `tests/` directory
2. Follow existing patterns for page object models
3. Use the `TestHelper` class for common operations
4. Add appropriate screenshots and assertions
5. Update this documentation with new test categories

Remember to test both positive and negative scenarios, and always consider edge cases and error conditions.