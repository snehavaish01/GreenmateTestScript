const { test, expect } = require('@playwright/test');

test.describe('GreenMate Homepage', () => {
  test('should load homepage successfully', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/GreenMate|24YachtMate/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('should display navigation menu', async ({ page }) => {
    await page.goto('/');
    
    // Wait for navigation to be visible
    const nav = page.locator('nav, .navbar, .navigation');
    await expect(nav.first()).toBeVisible();
    
    // Check for common navigation items
    await expect(page.getByRole('link', { name: /home/i }).first()).toBeVisible();
  });

  test('should display hero section', async ({ page }) => {
    await page.goto('/');
    
    // Look for hero section elements
    const heroSection = page.locator('.hero, .hero-section, [class*="hero"]');
    if (await heroSection.count() > 0) {
      await expect(heroSection.first()).toBeVisible();
    }
    
    // Check for main heading
    const heading = page.locator('h1');
    await expect(heading.first()).toBeVisible();
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    await expect(page.locator('body')).toBeVisible();
    
    // Check if mobile menu toggle exists
    const mobileToggle = page.locator('.mobile-menu, .hamburger, [class*="mobile"]');
    if (await mobileToggle.count() > 0) {
      await expect(mobileToggle.first()).toBeVisible();
    }
  });

  test('should have working footer links', async ({ page }) => {
    await page.goto('/');
    
    const footer = page.locator('footer');
    if (await footer.count() > 0) {
      await expect(footer).toBeVisible();
      
      // Check for footer links
      const footerLinks = footer.locator('a');
      const linkCount = await footerLinks.count();
      
      if (linkCount > 0) {
        // Test first few footer links
        for (let i = 0; i < Math.min(3, linkCount); i++) {
          const link = footerLinks.nth(i);
          await expect(link).toBeVisible();
        }
      }
    }
  });
});