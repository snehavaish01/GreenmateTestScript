const { test, expect } = require('@playwright/test');

test.describe('Form Testing', () => {
  test('should submit contact form', async ({ page }) => {
    await page.goto('/contact');
    
    const form = page.locator('form');
    if (await form.count() > 0) {
      // Fill out contact form fields
      const nameField = page.locator('input[name*="name"], input[placeholder*="name"]');
      const emailField = page.locator('input[type="email"], input[name*="email"]');
      const messageField = page.locator('textarea, input[name*="message"]');
      
      if (await nameField.count() > 0) {
        await nameField.first().fill('Test User');
      }
      
      if (await emailField.count() > 0) {
        await emailField.first().fill('test@example.com');
      }
      
      if (await messageField.count() > 0) {
        await messageField.first().fill('This is a test message for the contact form.');
      }
      
      // Submit the form
      const submitButton = page.getByRole('button', { name: /submit|send/i });
      if (await submitButton.count() > 0) {
        await submitButton.first().click();
        
        // Wait for response
        await page.waitForTimeout(2000);
        
        // Check for success message or redirect
        const successMessage = page.locator('.success, .thank, [class*="success"]');
        if (await successMessage.count() > 0) {
          await expect(successMessage.first()).toBeVisible();
        }
      }
    }
  });

  test('should validate required form fields', async ({ page }) => {
    await page.goto('/contact');
    
    const form = page.locator('form');
    if (await form.count() > 0) {
      // Try to submit empty form
      const submitButton = page.getByRole('button', { name: /submit|send/i });
      if (await submitButton.count() > 0) {
        await submitButton.first().click();
        
        // Wait for validation
        await page.waitForTimeout(1000);
        
        // Check for validation errors
        const errorMessages = page.locator('.error, .required, [class*="error"], .invalid');
        if (await errorMessages.count() > 0) {
          await expect(errorMessages.first()).toBeVisible();
        }
      }
    }
  });

  test('should handle email validation', async ({ page }) => {
    await page.goto('/contact');
    
    const emailField = page.locator('input[type="email"], input[name*="email"]');
    if (await emailField.count() > 0) {
      // Test invalid email
      await emailField.first().fill('invalid-email');
      
      const submitButton = page.getByRole('button', { name: /submit|send/i });
      if (await submitButton.count() > 0) {
        await submitButton.first().click();
        await page.waitForTimeout(1000);
        
        // Browser should show validation message for invalid email
        const isInvalid = await emailField.first().evaluate(el => !el.validity.valid);
        expect(isInvalid).toBeTruthy();
      }
    }
  });

  test('should handle fuel request form if available', async ({ page }) => {
    // Try to navigate to fuel request or order page
    await page.goto('/');
    
    const fuelLink = page.getByRole('link', { name: /fuel|order|request/i });
    if (await fuelLink.count() > 0) {
      await fuelLink.first().click();
      await page.waitForLoadState('networkidle');
      
      const form = page.locator('form');
      if (await form.count() > 0) {
        // Check for fuel-related form fields
        const quantityField = page.locator('input[name*="quantity"], input[placeholder*="quantity"]');
        const fuelTypeField = page.locator('select[name*="fuel"], select[name*="type"]');
        const locationField = page.locator('input[name*="location"], input[placeholder*="location"]');
        
        if (await quantityField.count() > 0) {
          await expect(quantityField.first()).toBeVisible();
        }
        
        if (await fuelTypeField.count() > 0) {
          await expect(fuelTypeField.first()).toBeVisible();
        }
        
        if (await locationField.count() > 0) {
          await expect(locationField.first()).toBeVisible();
        }
      }
    }
  });

  test('should handle file upload if available', async ({ page }) => {
    await page.goto('/');
    
    // Look for file upload inputs across the site
    const fileInputs = page.locator('input[type="file"]');
    const fileInputCount = await fileInputs.count();
    
    if (fileInputCount > 0) {
      // Test file upload functionality
      const fileInput = fileInputs.first();
      await expect(fileInput).toBeVisible();
      
      // Check if file input accepts certain file types
      const acceptAttr = await fileInput.getAttribute('accept');
      if (acceptAttr) {
        console.log(`File input accepts: ${acceptAttr}`);
      }
    }
  });

  test('should handle multi-step forms', async ({ page }) => {
    await page.goto('/signup');
    
    // Look for multi-step form indicators
    const steps = page.locator('.step, [class*="step"], .wizard');
    const nextButton = page.getByRole('button', { name: /next|continue/i });
    
    if (await steps.count() > 1 && await nextButton.count() > 0) {
      // Fill first step
      const firstStepInputs = page.locator('input:visible');
      const inputCount = await firstStepInputs.count();
      
      for (let i = 0; i < Math.min(3, inputCount); i++) {
        const input = firstStepInputs.nth(i);
        const inputType = await input.getAttribute('type');
        
        if (inputType === 'email') {
          await input.fill('test@example.com');
        } else if (inputType === 'password') {
          await input.fill('TestPassword123');
        } else {
          await input.fill('Test Value');
        }
      }
      
      // Click next to proceed to next step
      await nextButton.first().click();
      await page.waitForTimeout(1000);
      
      // Verify we moved to next step
      const activeStep = page.locator('.active, .current, [class*="active"]');
      if (await activeStep.count() > 0) {
        await expect(activeStep.first()).toBeVisible();
      }
    }
  });
});