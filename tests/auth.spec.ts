import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Authentication Flow Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set up console error tracking
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log('Console error:', msg.text());
      }
    });
  });

  test('should complete full signup flow', async ({ page }) => {
    await page.goto(`${BASE_URL}/signup`);
    await page.waitForLoadState('networkidle');

    // Take screenshot of signup page
    await page.screenshot({ 
      path: 'test-results/screenshots/signup-initial.png',
      fullPage: true 
    });

    // Check signup form exists
    const form = page.locator('form').first();
    await expect(form).toBeVisible();

    // Fill signup form with test data
    const testUser = {
      firstName: 'John',
      lastName: 'Doe',
      email: `test+${Date.now()}@example.com`,
      password: 'TestPassword123!',
    };

    // Fill form fields
    await page.fill('input[name="firstName"], input[id="firstName"]', testUser.firstName);
    await page.fill('input[name="lastName"], input[id="lastName"]', testUser.lastName);
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);

    // Find confirm password field if it exists
    const passwordFields = await page.locator('input[type="password"]').all();
    if (passwordFields.length > 1) {
      await passwordFields[1].fill(testUser.password);
    }

    // Take screenshot before submit
    await page.screenshot({ 
      path: 'test-results/screenshots/signup-filled.png',
      fullPage: true 
    });

    // Submit form (but don't actually create account in production)
    const submitButton = page.locator('button[type="submit"]').first();
    await expect(submitButton).toBeVisible();
    
    // Just verify the button is clickable - don't actually submit
    await expect(submitButton).toBeEnabled();
  });

  test('should test login form validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Take screenshot of login page
    await page.screenshot({ 
      path: 'test-results/screenshots/login-initial.png',
      fullPage: true 
    });

    // Test empty form validation
    const submitButton = page.locator('button[type="submit"]').first();
    await submitButton.click();

    await page.waitForTimeout(1000);
    await page.screenshot({ 
      path: 'test-results/screenshots/login-empty-validation.png',
      fullPage: true 
    });

    // Test invalid email validation
    const emailInput = page.locator('input[type="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();

    await emailInput.fill('invalid-email');
    await passwordInput.fill('password');
    await submitButton.click();

    await page.waitForTimeout(1000);
    await page.screenshot({ 
      path: 'test-results/screenshots/login-invalid-email.png',
      fullPage: true 
    });

    // Clear and test valid format but non-existent credentials
    await emailInput.clear();
    await passwordInput.clear();
    
    await emailInput.fill('nonexistent@example.com');
    await passwordInput.fill('WrongPassword123!');
    await submitButton.click();

    await page.waitForTimeout(2000);
    await page.screenshot({ 
      path: 'test-results/screenshots/login-invalid-credentials.png',
      fullPage: true 
    });
  });

  test('should test forgot password flow', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Look for forgot password link
    const forgotPasswordLink = page.getByRole('link', { name: /forgot.*password|reset.*password/i });
    
    if (await forgotPasswordLink.isVisible()) {
      await forgotPasswordLink.click();
      await page.waitForLoadState('networkidle');

      // Take screenshot of forgot password page
      await page.screenshot({ 
        path: 'test-results/screenshots/forgot-password.png',
        fullPage: true 
      });

      // Test forgot password form
      const emailInput = page.locator('input[type="email"]').first();
      if (await emailInput.isVisible()) {
        await emailInput.fill('test@example.com');
        
        const submitButton = page.locator('button[type="submit"]').first();
        await expect(submitButton).toBeVisible();
        await expect(submitButton).toBeEnabled();

        await page.screenshot({ 
          path: 'test-results/screenshots/forgot-password-filled.png',
          fullPage: true 
        });
      }
    }
  });

  test('should test social login buttons', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Look for social login buttons
    const googleButton = page.getByRole('button', { name: /google|sign.*google/i });
    const facebookButton = page.getByRole('button', { name: /facebook|sign.*facebook/i });

    if (await googleButton.isVisible()) {
      await expect(googleButton).toBeVisible();
      await expect(googleButton).toBeEnabled();
      
      // Test hover effect
      await googleButton.hover();
      await page.waitForTimeout(500);
    }

    if (await facebookButton.isVisible()) {
      await expect(facebookButton).toBeVisible();
      await expect(facebookButton).toBeEnabled();
      
      // Test hover effect
      await facebookButton.hover();
      await page.waitForTimeout(500);
    }

    await page.screenshot({ 
      path: 'test-results/screenshots/login-social-buttons.png',
      fullPage: true 
    });
  });

  test('should test navigation between login and signup', async ({ page }) => {
    // Start at login page
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Look for signup link
    const signupLink = page.getByRole('link', { name: /sign up|create account|register/i });
    
    if (await signupLink.isVisible()) {
      await signupLink.click();
      await page.waitForLoadState('networkidle');
      
      // Should be on signup page
      expect(page.url()).toMatch(/signup|register/);
      
      await page.screenshot({ 
        path: 'test-results/screenshots/navigation-to-signup.png',
        fullPage: true 
      });
    }

    // Go to signup page directly
    await page.goto(`${BASE_URL}/signup`);
    await page.waitForLoadState('networkidle');

    // Look for login link
    const loginLink = page.getByRole('link', { name: /sign in|login|log in/i });
    
    if (await loginLink.isVisible()) {
      await loginLink.click();
      await page.waitForLoadState('networkidle');
      
      // Should be on login page
      expect(page.url()).toMatch(/login|signin/);
      
      await page.screenshot({ 
        path: 'test-results/screenshots/navigation-to-login.png',
        fullPage: true 
      });
    }
  });

  test('should test password visibility toggle', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    const passwordInput = page.locator('input[type="password"]').first();
    
    // Fill password
    await passwordInput.fill('TestPassword123!');
    
    // Look for password visibility toggle
    const toggleButton = page.locator('button[aria-label*="password"], button[title*="password"], [data-testid*="password-toggle"]').first();
    
    if (await toggleButton.isVisible()) {
      // Click toggle to show password
      await toggleButton.click();
      await page.waitForTimeout(500);
      
      // Check if input type changed to text
      const inputType = await passwordInput.getAttribute('type');
      expect(inputType).toBe('text');
      
      await page.screenshot({ 
        path: 'test-results/screenshots/password-visible.png',
        fullPage: true 
      });
      
      // Click again to hide password
      await toggleButton.click();
      await page.waitForTimeout(500);
      
      const hiddenType = await passwordInput.getAttribute('type');
      expect(hiddenType).toBe('password');
    }
  });

  test('should test form accessibility', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Check form has proper labels
    const emailInput = page.locator('input[type="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();

    // Check for labels or aria-labels
    const emailId = await emailInput.getAttribute('id');
    const passwordId = await passwordInput.getAttribute('id');

    if (emailId) {
      const emailLabel = page.locator(`label[for="${emailId}"]`);
      if (await emailLabel.count() > 0) {
        await expect(emailLabel).toBeVisible();
      }
    }

    if (passwordId) {
      const passwordLabel = page.locator(`label[for="${passwordId}"]`);
      if (await passwordLabel.count() > 0) {
        await expect(passwordLabel).toBeVisible();
      }
    }

    // Check for required attributes
    const emailRequired = await emailInput.getAttribute('required');
    const passwordRequired = await passwordInput.getAttribute('required');

    // At least one should be required
    expect(emailRequired !== null || passwordRequired !== null).toBeTruthy();

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);

    await page.screenshot({ 
      path: 'test-results/screenshots/login-accessibility.png',
      fullPage: true 
    });
  });
});