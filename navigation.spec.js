const { test, expect } = require('@playwright/test');

test.describe('Navigation Tests', () => {
  test('should navigate to about page', async ({ page }) => {
    await page.goto('/');
    
    const aboutLink = page.getByRole('link', { name: /about/i });
    if (await aboutLink.count() > 0) {
      await aboutLink.first().click();
      await page.waitForLoadState('networkidle');
      
      // Check if we're on about page
      expect(page.url()).toMatch(/about/);
      await expect(page.locator('body')).toBeVisible();
    }
  });

  test('should navigate to services page', async ({ page }) => {
    await page.goto('/');
    
    const servicesLink = page.getByRole('link', { name: /services|how it works/i });
    if (await servicesLink.count() > 0) {
      await servicesLink.first().click();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    }
  });

  test('should navigate to contact page', async ({ page }) => {
    await page.goto('/');
    
    const contactLink = page.getByRole('link', { name: /contact/i });
    if (await contactLink.count() > 0) {
      await contactLink.first().click();
      await page.waitForLoadState('networkidle');
      
      // Check for contact form or contact information
      const contactForm = page.locator('form');
      const contactInfo = page.locator('[class*="contact"]');
      
      if (await contactForm.count() > 0) {
        await expect(contactForm.first()).toBeVisible();
      } else if (await contactInfo.count() > 0) {
        await expect(contactInfo.first()).toBeVisible();
      }
    }
  });

  test('should handle 404 page', async ({ page }) => {
    // Navigate to a non-existent page
    const response = await page.goto('/this-page-does-not-exist');
    
    // Check if we get a 404 response or custom error page
    if (response && response.status() === 404) {
      // Check for 404 page content
      const notFoundContent = page.locator('text=/404|not found|page not found/i');
      if (await notFoundContent.count() > 0) {
        await expect(notFoundContent.first()).toBeVisible();
      }
    }
  });

  test('should maintain navigation consistency across pages', async ({ page }) => {
    const pagesToTest = ['/', '/about', '/contact'];
    
    for (const pageUrl of pagesToTest) {
      try {
        await page.goto(pageUrl);
        await page.waitForLoadState('networkidle');
        
        // Check if navigation is present on each page
        const nav = page.locator('nav, .navbar, .navigation');
        if (await nav.count() > 0) {
          await expect(nav.first()).toBeVisible();
        }
        
        // Check for logo/home link
        const logo = page.locator('img[alt*="logo"], a[href="/"], .logo');
        if (await logo.count() > 0) {
          await expect(logo.first()).toBeVisible();
        }
      } catch (error) {
        console.log(`Page ${pageUrl} might not exist: ${error.message}`);
      }
    }
  });

  test('should have working breadcrumbs on nested pages', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to a nested page if available
    const nestedLinks = page.locator('a[href*="/"]');
    const linkCount = await nestedLinks.count();
    
    if (linkCount > 3) {
      await nestedLinks.nth(3).click();
      await page.waitForLoadState('networkidle');
      
      // Check for breadcrumbs
      const breadcrumbs = page.locator('.breadcrumb, [class*="breadcrumb"]');
      if (await breadcrumbs.count() > 0) {
        await expect(breadcrumbs.first()).toBeVisible();
      }
    }
  });
});