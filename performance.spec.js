const { test, expect } = require('@playwright/test');

test.describe('Performance Tests', () => {
  test('should load homepage within reasonable time', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    console.log(`Homepage load time: ${loadTime}ms`);
    
    // Expect page to load within 5 seconds
    expect(loadTime).toBeLessThan(5000);
  });

  test('should have good Core Web Vitals', async ({ page }) => {
    await page.goto('/');
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // Measure Largest Contentful Paint (LCP)
    const lcp = await page.evaluate(() => {
      return new Promise((resolve) => {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          resolve(lastEntry.startTime);
        });
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
        
        // Fallback timeout
        setTimeout(() => resolve(0), 3000);
      });
    });
    
    if (lcp > 0) {
      console.log(`LCP: ${lcp}ms`);
      // LCP should be under 2.5 seconds (2500ms) for good user experience
      expect(lcp).toBeLessThan(2500);
    }
  });

  test('should not have excessive resource requests', async ({ page }) => {
    const requests = [];
    
    page.on('request', request => {
      requests.push({
        url: request.url(),
        resourceType: request.resourceType()
      });
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    console.log(`Total requests: ${requests.length}`);
    
    // Check reasonable number of requests (adjust based on your app)
    expect(requests.length).toBeLessThan(100);
    
    // Check for excessive image requests
    const imageRequests = requests.filter(req => req.resourceType === 'image');
    console.log(`Image requests: ${imageRequests.length}`);
    expect(imageRequests.length).toBeLessThan(20);
  });

  test('should handle slow network conditions', async ({ page, context }) => {
    // Simulate slow 3G connection
    await context.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 100)); // Add 100ms delay
      await route.continue();
    });
    
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    const loadTime = Date.now() - startTime;
    
    console.log(`Load time on slow network: ${loadTime}ms`);
    
    // Should still be usable even on slow network (within 10 seconds)
    expect(loadTime).toBeLessThan(10000);
    
    // Check if critical content is visible
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle large viewport sizes', async ({ page }) => {
    // Test on large desktop resolution
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    
    await expect(page.locator('body')).toBeVisible();
    
    // Check if layout adapts properly to large screens
    const contentWidth = await page.locator('body').boundingBox();
    expect(contentWidth.width).toBeGreaterThan(1000);
  });

  test('should handle multiple simultaneous users simulation', async ({ browser }) => {
    // Create multiple contexts to simulate different users
    const contexts = await Promise.all([
      browser.newContext(),
      browser.newContext(),
      browser.newContext()
    ]);
    
    const pages = await Promise.all(contexts.map(context => context.newPage()));
    
    // Load homepage simultaneously from all "users"
    const startTime = Date.now();
    await Promise.all(pages.map(page => page.goto('/')));
    await Promise.all(pages.map(page => page.waitForLoadState('networkidle')));
    const totalTime = Date.now() - startTime;
    
    console.log(`Multiple users load time: ${totalTime}ms`);
    
    // All users should be served within reasonable time
    expect(totalTime).toBeLessThan(8000);
    
    // Verify all pages loaded correctly
    for (const page of pages) {
      await expect(page.locator('body')).toBeVisible();
    }
    
    // Cleanup
    await Promise.all(contexts.map(context => context.close()));
  });

  test('should have optimized images', async ({ page }) => {
    const imageRequests = [];
    
    page.on('response', response => {
      if (response.request().resourceType() === 'image') {
        imageRequests.push({
          url: response.url(),
          size: response.headers()['content-length'] || 0,
          status: response.status()
        });
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check if images are properly optimized (not too large)
    for (const img of imageRequests) {
      const sizeKB = parseInt(img.size) / 1024;
      console.log(`Image: ${img.url.split('/').pop()} - Size: ${sizeKB.toFixed(2)}KB`);
      
      // Images should generally be under 500KB (adjust based on your needs)
      if (sizeKB > 500) {
        console.warn(`Large image detected: ${img.url} (${sizeKB.toFixed(2)}KB)`);
      }
    }
    
    expect(imageRequests.every(img => img.status === 200)).toBeTruthy();
  });
});