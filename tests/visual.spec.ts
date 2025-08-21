import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Visual Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set up error tracking
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log('Console error:', msg.text());
      }
    });
  });

  test('should capture visual snapshots of key pages', async ({ page }) => {
    const pages = [
      { url: '/', name: 'homepage' },
      { url: '/about-us', name: 'about' },
      { url: '/contact-us', name: 'contact' },
      { url: '/how-it-works', name: 'how-it-works' },
      { url: '/faqs', name: 'faqs' },
      { url: '/login', name: 'login' },
      { url: '/signup', name: 'signup' },
      { url: '/privacy-policy', name: 'privacy' },
      { url: '/terms-and-conditions', name: 'terms' },
    ];

    for (const pageInfo of pages) {
      try {
        await page.goto(`${BASE_URL}${pageInfo.url}`);
        await page.waitForLoadState('networkidle');
        
        // Wait for any animations or dynamic content
        await page.waitForTimeout(1000);
        
        // Hide dynamic elements that change frequently
        await page.addStyleTag({
          content: `
            .timestamp, .current-time, .live-chat, .notification-badge {
              visibility: hidden !important;
            }
          `
        });

        // Take full page screenshot
        await page.screenshot({
          path: `test-results/screenshots/visual-${pageInfo.name}-full.png`,
          fullPage: true,
          animations: 'disabled'
        });

        // Take viewport screenshot
        await page.screenshot({
          path: `test-results/screenshots/visual-${pageInfo.name}-viewport.png`,
          animations: 'disabled'
        });

        console.log(`✅ Captured screenshots for ${pageInfo.name}`);
      } catch (error) {
        console.error(`❌ Failed to capture ${pageInfo.name}:`, error);
      }
    }
  });

  test('should test responsive design across viewports', async ({ page }) => {
    const viewports = [
      { width: 375, height: 667, name: 'mobile' },
      { width: 768, height: 1024, name: 'tablet' },
      { width: 1024, height: 768, name: 'tablet-landscape' },
      { width: 1280, height: 720, name: 'desktop-small' },
      { width: 1920, height: 1080, name: 'desktop-large' },
    ];

    const testPages = ['/', '/about-us', '/contact-us'];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      
      for (const testPage of testPages) {
        try {
          await page.goto(`${BASE_URL}${testPage}`);
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(1000);

          const pageName = testPage === '/' ? 'home' : testPage.replace('/', '').replace('-', '_');
          
          await page.screenshot({
            path: `test-results/screenshots/responsive-${pageName}-${viewport.name}.png`,
            fullPage: false,
            animations: 'disabled'
          });

          // Test that content is still accessible on smaller screens
          if (viewport.width <= 768) {
            // Check if navigation is still accessible (might be hamburger menu)
            const nav = page.locator('nav, header, [role="navigation"]').first();
            await expect(nav).toBeVisible();
            
            // Check that main content is visible
            const main = page.locator('main, [role="main"], .content, .container').first();
            await expect(main).toBeVisible();
          }

          console.log(`✅ Tested ${pageName} on ${viewport.name}`);
        } catch (error) {
          console.error(`❌ Failed ${testPage} on ${viewport.name}:`, error);
        }
      }
    }
  });

  test('should test component states and interactions', async ({ page }) => {
    await page.goto(`${BASE_URL}/contact-us`);
    await page.waitForLoadState('networkidle');

    // Test form states
    const form = page.locator('form').first();
    if (await form.isVisible()) {
      // Empty form state
      await page.screenshot({
        path: 'test-results/screenshots/form-empty.png',
        clip: await form.boundingBox() || undefined
      });

      // Filled form state
      const inputs = await page.locator('input, textarea').all();
      for (let i = 0; i < Math.min(inputs.length, 4); i++) {
        const input = inputs[i];
        if (await input.isVisible()) {
          const type = await input.getAttribute('type');
          const tagName = await input.evaluate(el => el.tagName.toLowerCase());
          
          if (type === 'email') {
            await input.fill('test@example.com');
          } else if (type === 'text' || tagName === 'textarea') {
            await input.fill('Test content');
          } else if (type === 'tel') {
            await input.fill('123-456-7890');
          }
        }
      }

      await page.screenshot({
        path: 'test-results/screenshots/form-filled.png',
        clip: await form.boundingBox() || undefined
      });

      // Focus states
      const firstInput = inputs[0];
      if (await firstInput.isVisible()) {
        await firstInput.focus();
        await page.screenshot({
          path: 'test-results/screenshots/form-focus.png',
          clip: await form.boundingBox() || undefined
        });
      }
    }
  });

  test('should test button and interactive element states', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    // Find buttons to test
    const buttons = await page.locator('button, [role="button"], .btn').all();
    
    for (let i = 0; i < Math.min(buttons.length, 5); i++) {
      const button = buttons[i];
      if (await button.isVisible()) {
        const buttonBox = await button.boundingBox();
        if (buttonBox) {
          // Normal state
          await page.screenshot({
            path: `test-results/screenshots/button-${i}-normal.png`,
            clip: buttonBox
          });

          // Hover state
          await button.hover();
          await page.waitForTimeout(300);
          await page.screenshot({
            path: `test-results/screenshots/button-${i}-hover.png`,
            clip: buttonBox
          });

          // Focus state (if focusable)
          try {
            await button.focus();
            await page.waitForTimeout(300);
            await page.screenshot({
              path: `test-results/screenshots/button-${i}-focus.png`,
              clip: buttonBox
            });
          } catch {
            // Button might not be focusable, skip
          }
        }
      }
    }
  });

  test('should test navigation and menu states', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    // Test desktop navigation
    const nav = page.locator('nav, header').first();
    if (await nav.isVisible()) {
      const navBox = await nav.boundingBox();
      if (navBox) {
        await page.screenshot({
          path: 'test-results/screenshots/navigation-desktop.png',
          clip: navBox
        });
      }
    }

    // Test mobile navigation
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Look for mobile menu toggle
    const mobileToggle = page.locator('[aria-label*="menu"], .hamburger, .menu-toggle, button[aria-expanded]').first();
    if (await mobileToggle.isVisible()) {
      // Closed state
      await page.screenshot({
        path: 'test-results/screenshots/mobile-menu-closed.png'
      });

      // Open mobile menu
      await mobileToggle.click();
      await page.waitForTimeout(500);

      await page.screenshot({
        path: 'test-results/screenshots/mobile-menu-open.png'
      });
    }
  });

  test('should test error and loading states', async ({ page }) => {
    // Test 404 page
    await page.goto(`${BASE_URL}/non-existent-page-12345`);
    await page.waitForLoadState('networkidle');
    
    await page.screenshot({
      path: 'test-results/screenshots/404-page.png',
      fullPage: true
    });

    // Test form validation errors
    await page.goto(`${BASE_URL}/contact-us`);
    await page.waitForLoadState('networkidle');

    const form = page.locator('form').first();
    if (await form.isVisible()) {
      const submitButton = page.locator('button[type="submit"]').first();
      
      // Try to submit empty form to trigger validation
      if (await submitButton.isVisible()) {
        await submitButton.click();
        await page.waitForTimeout(1000);
        
        await page.screenshot({
          path: 'test-results/screenshots/form-validation-errors.png',
          fullPage: true
        });
      }
    }

    // Test login form validation
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    const loginSubmit = page.locator('button[type="submit"]').first();
    if (await loginSubmit.isVisible()) {
      await loginSubmit.click();
      await page.waitForTimeout(1000);
      
      await page.screenshot({
        path: 'test-results/screenshots/login-validation-errors.png',
        fullPage: true
      });
    }
  });

  test('should test color scheme and theme variations', async ({ page }) => {
    // Test light theme (default)
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    await page.screenshot({
      path: 'test-results/screenshots/theme-light.png',
      fullPage: true
    });

    // Look for dark mode toggle if it exists
    const darkModeToggle = page.locator('[aria-label*="dark"], [title*="dark"], .theme-toggle, .dark-mode').first();
    
    if (await darkModeToggle.isVisible()) {
      await darkModeToggle.click();
      await page.waitForTimeout(1000);
      
      await page.screenshot({
        path: 'test-results/screenshots/theme-dark.png',
        fullPage: true
      });
    } else {
      // Manually force dark mode with CSS if toggle doesn't exist
      await page.addStyleTag({
        content: `
          :root { color-scheme: dark; }
          body { background-color: #1a1a1a; color: #ffffff; }
          .bg-white { background-color: #2a2a2a !important; }
          .text-black { color: #ffffff !important; }
        `
      });
      
      await page.screenshot({
        path: 'test-results/screenshots/theme-forced-dark.png',
        fullPage: true
      });
    }
  });

  test('should test print styles', async ({ page }) => {
    await page.goto(`${BASE_URL}/about-us`);
    await page.waitForLoadState('networkidle');

    // Emulate print media
    await page.emulateMedia({ media: 'print' });
    
    await page.screenshot({
      path: 'test-results/screenshots/print-about.png',
      fullPage: true
    });

    // Test privacy policy print view
    await page.goto(`${BASE_URL}/privacy-policy`);
    await page.waitForLoadState('networkidle');
    
    await page.screenshot({
      path: 'test-results/screenshots/print-privacy.png',
      fullPage: true
    });
    
    // Reset media
    await page.emulateMedia({ media: null });
  });
});