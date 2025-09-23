import { test, expect } from '@playwright/test';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || '';

test.describe('Performance and Monitoring Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set up performance monitoring
    await page.addInitScript(() => {
      window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        (window as any).performanceData = {
          loadTime: perfData.loadEventEnd - perfData.fetchStart,
          domContentLoaded: perfData.domContentLoadedEventEnd - perfData.fetchStart,
          firstByte: perfData.responseStart - perfData.fetchStart,
          domInteractive: perfData.domInteractive - perfData.fetchStart
        };
      });
    });
  });

  test('should measure page load performance', async ({ page }) => {
    const testPages = [
      { url: '/', name: 'homepage' },
      { url: '/about-us', name: 'about' },
      { url: '/contact-us', name: 'contact' },
      { url: '/login', name: 'login' }
    ];

    const performanceResults: any[] = [];

    for (const pageInfo of testPages) {
      const startTime = Date.now();
      
      // Navigate to page
      await page.goto(`${BASE_URL}${pageInfo.url}`);
      await page.waitForLoadState('networkidle');
      
      const endTime = Date.now();
      const navigationTime = endTime - startTime;

      // Get detailed performance metrics
      const perfData = await page.evaluate(() => {
        return (window as any).performanceData;
      });

      // Get resource loading information
      const resources = await page.evaluate(() => {
        const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        return entries.map(entry => ({
          name: entry.name,
          duration: entry.duration,
          transferSize: entry.transferSize || 0,
          type: entry.initiatorType
        }));
      });

      const result = {
        page: pageInfo.name,
        url: pageInfo.url,
        navigationTime,
        ...perfData,
        resourceCount: resources.length,
        totalTransferSize: resources.reduce((sum, r) => sum + r.transferSize, 0),
        slowestResource: resources.reduce((slowest, r) => 
          r.duration > (slowest?.duration || 0) ? r : slowest, resources[0]
        )
      };

      performanceResults.push(result);

      // Performance assertions
      expect(navigationTime).toBeLessThan(10000); // Page should load within 10 seconds
      
      if (perfData) {
        expect(perfData.loadTime).toBeLessThan(8000); // Total load time < 8s
        expect(perfData.firstByte).toBeLessThan(2000); // First byte < 2s
        expect(perfData.domContentLoaded).toBeLessThan(5000); // DOM ready < 5s
      }

      console.log(`${pageInfo.name}: ${navigationTime}ms navigation, ${perfData?.loadTime || 'N/A'}ms total load`);
    }

    // Log overall performance summary
    console.log('\n=== Performance Summary ===');
    performanceResults.forEach(result => {
      console.log(`${result.page.toUpperCase()}:`);
      console.log(`  Navigation: ${result.navigationTime}ms`);
      console.log(`  Load Time: ${result.loadTime || 'N/A'}ms`);
      console.log(`  Resources: ${result.resourceCount}`);
      console.log(`  Transfer Size: ${Math.round(result.totalTransferSize / 1024)}KB`);
      console.log('');
    });
  });

  test('should monitor network requests and failures', async ({ page }) => {
    const failedRequests: any[] = [];
    const slowRequests: any[] = [];
    const allRequests: any[] = [];

    // Monitor network activity
    page.on('response', async (response) => {
      const request = response.request();
      const requestData = {
        url: request.url(),
        method: request.method(),
        status: response.status(),
        timing: response.request().timing(),
        resourceType: request.resourceType()
      };

      allRequests.push(requestData);

      // Track failed requests
      if (response.status() >= 400) {
        failedRequests.push(requestData);
      }

      // Track slow requests (>2 seconds)
      try {
        const timing = response.request().timing();
        if (timing && timing.responseEnd - timing.requestStart > 2000) {
          slowRequests.push(requestData);
        }
      } catch (e) {
        // Timing might not be available for all requests
      }
    });

    // Visit key pages
    const pages = ['/', '/about-us', '/contact-us', '/login'];
    
    for (const pagePath of pages) {
      await page.goto(`${BASE_URL}${pagePath}`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }

    // Analyze results
    console.log('\n=== Network Analysis ===');
    console.log(`Total requests: ${allRequests.length}`);
    console.log(`Failed requests: ${failedRequests.length}`);
    console.log(`Slow requests (>2s): ${slowRequests.length}`);

    if (failedRequests.length > 0) {
      console.log('\nFailed Requests:');
      failedRequests.forEach(req => {
        console.log(`  ${req.status} ${req.method} ${req.url}`);
      });
    }

    if (slowRequests.length > 0) {
      console.log('\nSlow Requests:');
      slowRequests.forEach(req => {
        console.log(`  ${req.method} ${req.url}`);
      });
    }

    // Assertions
    expect(failedRequests.filter(req => req.status >= 500).length).toBe(0); // No 5xx errors
    expect(slowRequests.length).toBeLessThan(3); // Max 3 slow requests allowed
  });

  test('should track console errors and warnings', async ({ page }) => {
    const consoleMessages: any[] = [];

    page.on('console', (msg) => {
      consoleMessages.push({
        type: msg.type(),
        text: msg.text(),
        location: msg.location()
      });
    });

    // Visit pages and collect console messages
    const pages = ['/', '/about-us', '/contact-us', '/login', '/signup'];
    
    for (const pagePath of pages) {
      await page.goto(`${BASE_URL}${pagePath}`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }

    // Categorize messages
    const errors = consoleMessages.filter(msg => msg.type === 'error');
    const warnings = consoleMessages.filter(msg => msg.type === 'warning');
    const logs = consoleMessages.filter(msg => msg.type === 'log');

    console.log('\n=== Console Message Analysis ===');
    console.log(`Errors: ${errors.length}`);
    console.log(`Warnings: ${warnings.length}`);
    console.log(`Logs: ${logs.length}`);

    // Filter out common/acceptable errors
    const criticalErrors = errors.filter(error => {
      const text = error.text.toLowerCase();
      return !text.includes('favicon') && 
             !text.includes('google') && 
             !text.includes('facebook') &&
             !text.includes('analytics') &&
             !text.includes('gtag') &&
             !text.includes('404');
    });

    if (criticalErrors.length > 0) {
      console.log('\nCritical Errors:');
      criticalErrors.forEach(error => {
        console.log(`  ${error.text} (${error.location?.url}:${error.location?.lineNumber})`);
      });
    }

    // Assertions
    expect(criticalErrors.length).toBe(0);
    expect(errors.length).toBeLessThan(5); // Allow some non-critical errors
  });

  test('should check for memory leaks', async ({ page }) => {
    // Get initial memory usage
    let initialMemory: any;
    
    try {
      initialMemory = await page.evaluate(() => {
        if ('memory' in performance) {
          const memory = (performance as any).memory;
          return {
            usedJSHeapSize: memory.usedJSHeapSize,
            totalJSHeapSize: memory.totalJSHeapSize,
            jsHeapSizeLimit: memory.jsHeapSizeLimit
          };
        }
        return null;
      });
    } catch (e) {
      console.log('Memory monitoring not available in this browser');
      return;
    }

    if (!initialMemory) {
      console.log('Memory API not available, skipping memory leak test');
      return;
    }

    console.log('Initial memory:', initialMemory);

    // Navigate through multiple pages multiple times
    const pages = ['/', '/about-us', '/contact-us', '/login'];
    
    for (let i = 0; i < 3; i++) {
      for (const pagePath of pages) {
        await page.goto(`${BASE_URL}${pagePath}`);
        await page.waitForLoadState('networkidle');
        
        // Force garbage collection if available
        try {
          await page.evaluate(() => {
            if ((window as any).gc) {
              (window as any).gc();
            }
          });
        } catch (e) {
          // GC not available
        }
        
        await page.waitForTimeout(500);
      }
    }

    // Get final memory usage
    const finalMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        return {
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit
        };
      }
      return null;
    });

    if (finalMemory) {
      console.log('Final memory:', finalMemory);
      
      const memoryIncrease = finalMemory.usedJSHeapSize - initialMemory.usedJSHeapSize;
      const percentageIncrease = (memoryIncrease / initialMemory.usedJSHeapSize) * 100;
      
      console.log(`Memory increase: ${Math.round(memoryIncrease / 1024 / 1024 * 100) / 100}MB (${Math.round(percentageIncrease)}%)`);
      
      // Memory shouldn't increase by more than 50% after navigation
      expect(percentageIncrease).toBeLessThan(50);
    }
  });

  test('should test image optimization and loading', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    const imageMetrics = await page.evaluate(() => {
      const images = Array.from(document.querySelectorAll('img'));
      return Promise.all(images.map(async (img) => {
        return new Promise((resolve) => {
          const startTime = performance.now();
          
          if (img.complete) {
            resolve({
              src: img.src,
              naturalWidth: img.naturalWidth,
              naturalHeight: img.naturalHeight,
              displayWidth: img.width,
              displayHeight: img.height,
              loadTime: 0,
              isLoaded: true,
              hasAlt: !!img.alt,
              isOptimized: img.naturalWidth <= img.width * 2 // Check if image is reasonably sized
            });
          } else {
            img.onload = () => {
              const loadTime = performance.now() - startTime;
              resolve({
                src: img.src,
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
                displayWidth: img.width,
                displayHeight: img.height,
                loadTime,
                isLoaded: true,
                hasAlt: !!img.alt,
                isOptimized: img.naturalWidth <= img.width * 2
              });
            };
            
            img.onerror = () => {
              resolve({
                src: img.src,
                naturalWidth: 0,
                naturalHeight: 0,
                displayWidth: img.width,
                displayHeight: img.height,
                loadTime: -1,
                isLoaded: false,
                hasAlt: !!img.alt,
                isOptimized: false
              });
            };
            
            // Timeout after 5 seconds
            setTimeout(() => {
              resolve({
                src: img.src,
                naturalWidth: 0,
                naturalHeight: 0,
                displayWidth: img.width,
                displayHeight: img.height,
                loadTime: -1,
                isLoaded: false,
                hasAlt: !!img.alt,
                isOptimized: false
              });
            }, 5000);
          }
        });
      }));
    });

    console.log('\n=== Image Analysis ===');
    console.log(`Total images: ${imageMetrics.length}`);
    
    const failedImages = imageMetrics.filter((img: any) => !img.isLoaded);
    const unoptimizedImages = imageMetrics.filter((img: any) => img.isLoaded && !img.isOptimized);
    const missingAltText = imageMetrics.filter((img: any) => !img.hasAlt);
    
    console.log(`Failed to load: ${failedImages.length}`);
    console.log(`Unoptimized: ${unoptimizedImages.length}`);
    console.log(`Missing alt text: ${missingAltText.length}`);

    if (failedImages.length > 0) {
      console.log('\nFailed Images:');
      failedImages.forEach((img: any) => {
        console.log(`  ${img.src}`);
      });
    }

    if (unoptimizedImages.length > 0) {
      console.log('\nPotentially Unoptimized Images:');
      unoptimizedImages.slice(0, 5).forEach((img: any) => {
        console.log(`  ${img.src} (${img.naturalWidth}x${img.naturalHeight} displayed as ${img.displayWidth}x${img.displayHeight})`);
      });
    }

    // Assertions
    expect(failedImages.length).toBe(0);
    expect(missingAltText.length).toBeLessThan(imageMetrics.length * 0.2); // Max 20% without alt text
  });

  test('should test Core Web Vitals', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const webVitals = await page.evaluate(() => {
      return new Promise<{
        TTFB?: number;
        FCP?: number;
        LCP?: number;
        FID?: number | null;
        CLS?: number | null;
      }>((resolve) => {
        const vitals: {
          TTFB?: number;
          FCP?: number;
          LCP?: number;
          FID?: number | null;
          CLS?: number | null;
        } = {};
        
        // Try to get Web Vitals if available
        if ('web-vitals' in window) {
          // If web-vitals library is loaded
          resolve(vitals);
        } else {
          // Manual measurement
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          
          if (navigation) {
            vitals.FCP = navigation.responseStart - navigation.fetchStart; // Approximate
            vitals.LCP = navigation.loadEventEnd - navigation.fetchStart; // Approximate
            vitals.FID = null; // Requires user interaction
            vitals.CLS = null; // Requires layout shift measurement
            vitals.TTFB = navigation.responseStart - navigation.requestStart;
          }
          
          // Get paint metrics
          const paintEntries = performance.getEntriesByType('paint');
          paintEntries.forEach(entry => {
            if (entry.name === 'first-contentful-paint') {
              vitals.FCP = entry.startTime;
            }
            if (entry.name === 'largest-contentful-paint') {
              vitals.LCP = entry.startTime;
            }
          });
          
          resolve(vitals);
        }
      });
    });

    console.log('\n=== Core Web Vitals ===');
    console.log('TTFB (Time to First Byte):', webVitals.TTFB ? `${Math.round(webVitals.TTFB)}ms` : 'N/A');
    console.log('FCP (First Contentful Paint):', webVitals.FCP ? `${Math.round(webVitals.FCP)}ms` : 'N/A');
    console.log('LCP (Largest Contentful Paint):', webVitals.LCP ? `${Math.round(webVitals.LCP)}ms` : 'N/A');

    // Web Vitals thresholds (good values)
    if (webVitals.TTFB) {
      expect(webVitals.TTFB).toBeLessThan(600); // Good TTFB < 600ms
    }
    if (webVitals.FCP) {
      expect(webVitals.FCP).toBeLessThan(1800); // Good FCP < 1.8s
    }
    if (webVitals.LCP) {
      expect(webVitals.LCP).toBeLessThan(2500); // Good LCP < 2.5s
    }
  });
});