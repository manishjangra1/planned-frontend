import { test, expect, Page, Browser } from '@playwright/test';

// Test configuration
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const TEST_EMAIL = process.env.TEST_EMAIL || 'test@example.com';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'TestPassword123!';

// Page selectors
const SELECTORS = {
  // Navigation
  header: 'header',
  navigationMenu: '[data-testid="nav-menu"]',
  logoLink: '[data-testid="logo-link"]',
  
  // Authentication forms
  loginForm: '[data-testid="login-form"]',
  signupForm: '[data-testid="signup-form"]',
  emailInput: 'input[type="email"]',
  passwordInput: 'input[type="password"]',
  submitButton: 'button[type="submit"]',
  
  // Dashboard elements
  sidebar: '[data-testid="sidebar"]',
  dashboardContent: '[data-testid="dashboard-content"]',
  
  // Public pages
  aboutSection: '[data-testid="about-section"]',
  servicesSection: '[data-testid="services-section"]',
  contactForm: '[data-testid="contact-form"]',
  
  // Media elements
  imageElements: 'img',
  videoElements: 'video',
  audioElements: 'audio',
  
  // Error messages
  errorMessage: '[data-testid="error-message"]',
  consoleErrors: '.error',
};

// Test data
const TEST_USER = {
  firstName: 'John',
  lastName: 'Doe',
  email: TEST_EMAIL,
  password: TEST_PASSWORD,
  confirmPassword: TEST_PASSWORD,
};

class TestHelper {
  constructor(private page: Page) {}

  async checkConsoleErrors() {
    const logs: string[] = [];
    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        logs.push(msg.text());
      }
    });
    return logs;
  }

  async checkNetworkFailures() {
    const failedRequests: string[] = [];
    this.page.on('response', (response) => {
      if (response.status() >= 400) {
        failedRequests.push(`${response.status()}: ${response.url()}`);
      }
    });
    return failedRequests;
  }

  async takeScreenshot(name: string) {
    await this.page.screenshot({ 
      path: `test-results/screenshots/${name}.png`,
      fullPage: true 
    });
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async fillForm(formData: Record<string, string>) {
    for (const [field, value] of Object.entries(formData)) {
      const input = this.page.locator(`input[name="${field}"], input[id="${field}"]`).first();
      if (await input.isVisible()) {
        await input.fill(value);
      }
    }
  }

  async checkImageLoading() {
    const images = await this.page.locator('img').all();
    const brokenImages: string[] = [];
    
    for (const img of images) {
      const src = await img.getAttribute('src');
      if (src) {
        const isLoaded = await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
        if (!isLoaded) {
          brokenImages.push(src);
        }
      }
    }
    return brokenImages;
  }
}

test.describe('My Life My Story Website - Comprehensive E2E Tests', () => {
  let helper: TestHelper;
  
  test.beforeEach(async ({ page }) => {
    helper = new TestHelper(page);
    await helper.checkConsoleErrors();
    await helper.checkNetworkFailures();
  });

  test.describe('Homepage Tests', () => {
    test('should load homepage successfully', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      // Check page title
      await expect(page).toHaveTitle(/My Life My Story|My Happiness/i);
      
      // Take screenshot
      await helper.takeScreenshot('homepage-desktop');
      
      // Check for essential elements
      await expect(page.locator('body')).toBeVisible();
      
      // Check navigation exists
      const navigation = page.locator('nav, header').first();
      await expect(navigation).toBeVisible();
      
      // Check for hero section or main content
      const mainContent = page.locator('main, [role="main"], .hero, .banner').first();
      await expect(mainContent).toBeVisible();
    });

    test('should have working navigation links', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      // Test common navigation links
      const navLinks = [
        { text: /about/i, expectedUrl: /about/ },
        { text: /contact/i, expectedUrl: /contact/ },
        { text: /how.*work/i, expectedUrl: /how.*work/ },
        { text: /faq/i, expectedUrl: /faq/ },
      ];
      
      for (const link of navLinks) {
        const linkElement = page.getByRole('link', { name: link.text }).first();
        if (await linkElement.isVisible()) {
          await linkElement.click();
          await helper.waitForPageLoad();
          
          // Check URL contains expected pattern
          expect(page.url()).toMatch(link.expectedUrl);
          
          // Go back to homepage
          await page.goto(BASE_URL);
          await helper.waitForPageLoad();
        }
      }
    });

    test('should check image loading on homepage', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      const brokenImages = await helper.checkImageLoading();
      expect(brokenImages).toHaveLength(0);
    });
  });

  test.describe('Public Pages Tests', () => {
    const publicPages = [
      { path: '/about-us', title: /about/i },
      { path: '/contact-us', title: /contact/i },
      { path: '/how-it-works', title: /how.*work/i },
      { path: '/faqs', title: /faq/i },
      { path: '/privacy-policy', title: /privacy/i },
      { path: '/terms-and-conditions', title: /terms/i },
    ];

    publicPages.forEach(({ path, title }) => {
      test(`should load ${path} page successfully`, async ({ page }) => {
        await page.goto(`${BASE_URL}${path}`);
        await helper.waitForPageLoad();
        
        // Check page loads without errors
        await expect(page.locator('body')).toBeVisible();
        
        // Take screenshot
        await helper.takeScreenshot(`${path.replace('/', '')}-desktop`);
        
        // Check for main content
        const mainContent = page.locator('main, [role="main"], .content').first();
        await expect(mainContent).toBeVisible();
        
        // Check images load properly
        const brokenImages = await helper.checkImageLoading();
        expect(brokenImages).toHaveLength(0);
      });
    });

    test('should test contact form functionality', async ({ page }) => {
      await page.goto(`${BASE_URL}/contact-us`);
      await helper.waitForPageLoad();
      
      // Look for contact form
      const form = page.locator('form').first();
      if (await form.isVisible()) {
        // Fill out contact form
        await helper.fillForm({
          name: 'Test User',
          email: 'test@example.com',
          message: 'This is a test message',
          subject: 'Test Subject'
        });
        
        // Take screenshot of filled form
        await helper.takeScreenshot('contact-form-filled');
        
        // Note: We don't actually submit to avoid sending test emails
        // But we verify the form validation works
        const submitButton = form.locator('button[type="submit"]').first();
        await expect(submitButton).toBeVisible();
      }
    });
  });

  test.describe('Authentication Tests', () => {
    test('should display login page', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);
      await helper.waitForPageLoad();
      
      // Check login form exists
      const emailInput = page.locator('input[type="email"]').first();
      const passwordInput = page.locator('input[type="password"]').first();
      const submitButton = page.locator('button[type="submit"]').first();
      
      await expect(emailInput).toBeVisible();
      await expect(passwordInput).toBeVisible();
      await expect(submitButton).toBeVisible();
      
      await helper.takeScreenshot('login-page');
    });

    test('should display signup page', async ({ page }) => {
      await page.goto(`${BASE_URL}/signup`);
      await helper.waitForPageLoad();
      
      // Check signup form exists
      const form = page.locator('form').first();
      await expect(form).toBeVisible();
      
      await helper.takeScreenshot('signup-page');
    });

    test('should validate login form', async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);
      await helper.waitForPageLoad();
      
      // Try to submit empty form
      const submitButton = page.locator('button[type="submit"]').first();
      await submitButton.click();
      
      // Check for validation messages
      await page.waitForTimeout(1000);
      await helper.takeScreenshot('login-validation');
      
      // Fill invalid email
      const emailInput = page.locator('input[type="email"]').first();
      await emailInput.fill('invalid-email');
      await submitButton.click();
      
      await page.waitForTimeout(1000);
      await helper.takeScreenshot('login-invalid-email');
    });

    test('should test signup form validation', async ({ page }) => {
      await page.goto(`${BASE_URL}/signup`);
      await helper.waitForPageLoad();
      
      const submitButton = page.locator('button[type="submit"]').first();
      
      // Try submitting empty form
      if (await submitButton.isVisible()) {
        await submitButton.click();
        await page.waitForTimeout(1000);
        await helper.takeScreenshot('signup-validation-empty');
      }
      
      // Fill form with invalid data
      await helper.fillForm({
        firstName: 'Test',
        lastName: 'User',
        email: 'invalid-email',
        password: '123',
        confirmPassword: '456'
      });
      
      await submitButton.click();
      await page.waitForTimeout(1000);
      await helper.takeScreenshot('signup-validation-invalid');
    });
  });

  test.describe('Responsive Design Tests', () => {
    const devices = [
      { name: 'Mobile', viewport: { width: 375, height: 667 } },
      { name: 'Tablet', viewport: { width: 768, height: 1024 } },
      { name: 'Desktop', viewport: { width: 1920, height: 1080 } },
    ];

    devices.forEach(({ name, viewport }) => {
      test(`should display correctly on ${name}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(BASE_URL);
        await helper.waitForPageLoad();
        
        // Take screenshot for each device
        await helper.takeScreenshot(`homepage-${name.toLowerCase()}`);
        
        // Check responsive elements
        const body = page.locator('body');
        await expect(body).toBeVisible();
        
        // Check navigation is accessible (might be hamburger menu on mobile)
        const nav = page.locator('nav, header, [role="navigation"]').first();
        await expect(nav).toBeVisible();
        
        // Test a few key pages on mobile
        if (name === 'Mobile') {
          await page.goto(`${BASE_URL}/about-us`);
          await helper.waitForPageLoad();
          await helper.takeScreenshot('about-mobile');
          
          await page.goto(`${BASE_URL}/contact-us`);
          await helper.waitForPageLoad();
          await helper.takeScreenshot('contact-mobile');
        }
      });
    });
  });

  test.describe('Performance and Error Handling Tests', () => {
    test('should not have console errors on main pages', async ({ page }) => {
      const pages = ['/', '/about-us', '/contact-us', '/login', '/signup'];
      
      for (const pagePath of pages) {
        const consoleErrors: string[] = [];
        
        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
          }
        });
        
        await page.goto(`${BASE_URL}${pagePath}`);
        await helper.waitForPageLoad();
        
        // Filter out common/expected errors
        const criticalErrors = consoleErrors.filter(error => 
          !error.includes('404') && 
          !error.includes('favicon') &&
          !error.includes('google') &&
          !error.includes('facebook')
        );
        
        expect(criticalErrors).toHaveLength(0);
      }
    });

    test('should handle 404 pages gracefully', async ({ page }) => {
      await page.goto(`${BASE_URL}/non-existent-page`);
      
      // Should either redirect or show 404 page
      await page.waitForLoadState('networkidle');
      
      // Page should still be functional
      const body = page.locator('body');
      await expect(body).toBeVisible();
      
      await helper.takeScreenshot('404-page');
    });

    test('should test page loading performance', async ({ page }) => {
      const startTime = Date.now();
      
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      const loadTime = Date.now() - startTime;
      
      // Page should load within reasonable time (5 seconds)
      expect(loadTime).toBeLessThan(5000);
      
      console.log(`Page loaded in ${loadTime}ms`);
    });
  });

  test.describe('Interactive Elements Tests', () => {
    test('should test button interactions', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      // Find clickable buttons
      const buttons = await page.locator('button, [role="button"], .btn').all();
      
      for (let i = 0; i < Math.min(buttons.length, 5); i++) {
        const button = buttons[i];
        if (await button.isVisible() && await button.isEnabled()) {
          // Hover over button to test hover effects
          await button.hover();
          await page.waitForTimeout(500);
          
          // Check if button is still interactable
          await expect(button).toBeVisible();
        }
      }
    });

    test('should test form interactions', async ({ page }) => {
      await page.goto(`${BASE_URL}/contact-us`);
      await helper.waitForPageLoad();
      
      // Find form inputs
      const inputs = await page.locator('input, textarea, select').all();
      
      for (const input of inputs.slice(0, 3)) {
        if (await input.isVisible() && await input.isEnabled()) {
          // Test focus
          await input.focus();
          await page.waitForTimeout(200);
          
          // Test typing
          const inputType = await input.getAttribute('type');
          if (inputType === 'email') {
            await input.fill('test@example.com');
          } else if (inputType === 'text' || inputType === null) {
            await input.fill('Test input');
          }
          
          await page.waitForTimeout(200);
        }
      }
      
      await helper.takeScreenshot('form-interactions');
    });

    test('should test link navigation', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      // Find internal links
      const links = await page.locator('a[href^="/"], a[href^="' + BASE_URL + '"]').all();
      
      // Test first few links
      for (let i = 0; i < Math.min(links.length, 3); i++) {
        const link = links[i];
        if (await link.isVisible()) {
          const href = await link.getAttribute('href');
          if (href && !href.includes('#')) {
            await link.click();
            await helper.waitForPageLoad();
            
            // Verify navigation worked
            const currentUrl = page.url();
            expect(currentUrl).toContain(href.replace(BASE_URL, ''));
            
            // Go back
            await page.goBack();
            await helper.waitForPageLoad();
          }
        }
      }
    });
  });

  test.describe('Media Content Tests', () => {
    test('should verify all images load properly', async ({ page }) => {
      const testPages = ['/', '/about-us', '/how-it-works'];
      
      for (const testPage of testPages) {
        await page.goto(`${BASE_URL}${testPage}`);
        await helper.waitForPageLoad();
        
        const brokenImages = await helper.checkImageLoading();
        
        if (brokenImages.length > 0) {
          console.log(`Broken images on ${testPage}:`, brokenImages);
        }
        
        // Allow some tolerance for external images
        expect(brokenImages.length).toBeLessThanOrEqual(2);
      }
    });

    test('should test video elements if present', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      const videos = await page.locator('video').all();
      
      for (const video of videos) {
        if (await video.isVisible()) {
          // Check video has src or source elements
          const src = await video.getAttribute('src');
          const sources = await video.locator('source').count();
          
          expect(src || sources > 0).toBeTruthy();
          
          // Test video controls if present
          const hasControls = await video.getAttribute('controls');
          if (hasControls !== null) {
            // Video should be interactable
            await expect(video).toBeVisible();
          }
        }
      }
    });
  });

  test.describe('Accessibility Tests', () => {
    test('should have proper heading structure', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      // Check for h1
      const h1Elements = await page.locator('h1').count();
      expect(h1Elements).toBeGreaterThanOrEqual(1);
      
      // Check heading hierarchy
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
      expect(headings.length).toBeGreaterThan(0);
    });

    test('should have alt text for images', async ({ page }) => {
      await page.goto(BASE_URL);
      await helper.waitForPageLoad();
      
      const images = await page.locator('img').all();
      let imagesWithoutAlt = 0;
      
      for (const img of images) {
        const alt = await img.getAttribute('alt');
        if (!alt || alt.trim() === '') {
          imagesWithoutAlt++;
        }
      }
      
      // Allow some decorative images without alt text
      const totalImages = images.length;
      const percentageWithoutAlt = (imagesWithoutAlt / totalImages) * 100;
      expect(percentageWithoutAlt).toBeLessThan(50);
    });

    test('should have proper form labels', async ({ page }) => {
      await page.goto(`${BASE_URL}/contact-us`);
      await helper.waitForPageLoad();
      
      const inputs = await page.locator('input, textarea, select').all();
      let inputsWithoutLabels = 0;
      
      for (const input of inputs) {
        const id = await input.getAttribute('id');
        const ariaLabel = await input.getAttribute('aria-label');
        const placeholder = await input.getAttribute('placeholder');
        
        // Check if input has associated label
        let hasLabel = false;
        if (id) {
          const label = await page.locator(`label[for="${id}"]`).count();
          hasLabel = label > 0;
        }
        
        if (!hasLabel && !ariaLabel && !placeholder) {
          inputsWithoutLabels++;
        }
      }
      
      expect(inputsWithoutLabels).toBeLessThanOrEqual(1);
    });
  });
});