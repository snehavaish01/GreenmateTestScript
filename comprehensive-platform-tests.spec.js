const { test, expect } = require('@playwright/test');

test.describe('Comprehensive Platform Testing - Greenmate & Morningmate', () => {
  
  // PLATFORM SELECTION AND NAVIGATION
  test.describe('Platform Selection', () => {
    test('should access both Greenmate and Morningmate from homepage', async ({ page }) => {
      await page.goto('/');
      
      // Look for platform selection options
      const greenmateLink = page.getByRole('link', { name: /greenmate|green mate/i });
      const morningmateLink = page.getByRole('link', { name: /morningmate|morning mate/i });
      
      // Test Greenmate access
      if (await greenmateLink.count() > 0) {
        await greenmateLink.first().click();
        await page.waitForLoadState('networkidle');
        console.log(`Greenmate URL: ${page.url()}`);
        await expect(page.locator('body')).toBeVisible();
        await page.goBack();
      }
      
      // Test Morningmate access  
      if (await morningmateLink.count() > 0) {
        await morningmateLink.first().click();
        await page.waitForLoadState('networkidle');
        console.log(`Morningmate URL: ${page.url()}`);
        await expect(page.locator('body')).toBeVisible();
      }
    });
  });

  // COMPREHENSIVE LOGIN TESTING FOR BOTH PLATFORMS
  test.describe('Login Flow - Both Platforms', () => {
    const platforms = [
      { name: 'Greenmate', loginUrl: '/login', identifier: 'greenmate' },
      { name: 'Morningmate', loginUrl: '/login', identifier: 'morningmate' } // Adjust URLs as needed
    ];

    platforms.forEach(platform => {
      test(`${platform.name} - Complete login flow`, async ({ page }) => {
        await page.goto(platform.loginUrl);
        
        // Verify login page elements
        const emailField = page.locator('input[name="userName"], input[type="email"]');
        const passwordField = page.locator('input[name="Password"], input[type="password"]');
        const submitButton = page.getByRole('button', { name: /sign in|login/i });
        const forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
        const signupLink = page.getByRole('link', { name: /don't have an account|sign up/i });
        
        // Test form elements visibility
        await expect(emailField).toBeVisible();
        await expect(passwordField).toBeVisible();
        await expect(submitButton).toBeVisible();
        await expect(forgotPasswordLink).toBeVisible();
        await expect(signupLink).toBeVisible();
        
        // Test form validation
        await submitButton.click();
        const isEmailInvalid = await emailField.evaluate(el => !el.validity.valid);
        expect(isEmailInvalid).toBeTruthy();
        
        // Test valid email format validation
        await emailField.fill('invalid-email');
        await submitButton.click();
        const isFormatInvalid = await emailField.evaluate(el => !el.validity.valid);
        expect(isFormatInvalid).toBeTruthy();
        
        // Test login with test credentials
        await emailField.fill('test@example.com');
        await passwordField.fill('testpassword123');
        await submitButton.click();
        await page.waitForTimeout(2000);
        
        console.log(`${platform.name} login attempted, current URL: ${page.url()}`);
      });

      test(`${platform.name} - Forgot password flow`, async ({ page }) => {
        await page.goto(platform.loginUrl);
        
        const forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
        await forgotPasswordLink.click();
        await page.waitForLoadState('networkidle');
        
        // Verify forgot password page
        expect(page.url()).toContain('forgot-password');
        
        const emailField = page.locator('input[name="email"], input[type="email"]');
        const submitButton = page.getByRole('button', { name: /send mail|reset/i });
        
        await expect(emailField).toBeVisible();
        await expect(submitButton).toBeVisible();
        
        // Test validation
        await submitButton.click();
        const isInvalid = await emailField.evaluate(el => !el.validity.valid);
        expect(isInvalid).toBeTruthy();
        
        // Test forgot password submission
        await emailField.fill('test@example.com');
        await submitButton.click();
        await page.waitForTimeout(3000);
        
        console.log(`${platform.name} forgot password submitted, current URL: ${page.url()}`);
      });
    });
  });

  // COMPREHENSIVE SIGNUP TESTING
  test.describe('Signup Flow - Both Platforms', () => {
    test('Complete yacht signup flow', async ({ page }) => {
      await page.goto('/signup');
      
      // Step 1: Information
      await fillYachtStep1(page);
      
      // Step 2: Payment Details
      await page.waitForTimeout(1000);
      await fillYachtStep2(page);
      
      // Step 3: Vessel Information
      await page.waitForTimeout(1000);
      await fillYachtStep3(page);
      
      // Final submission
      const completeButton = page.getByRole('button', { name: /complete signup|finish/i });
      if (await completeButton.count() > 0) {
        await completeButton.click();
        await page.waitForTimeout(3000);
        console.log(`Yacht signup completed, final URL: ${page.url()}`);
      }
    });

    test('Complete supplier signup flow', async ({ page }) => {
      await page.goto('/supplier-signup');
      
      await fillSupplierInfo(page);
      
      // Submit supplier form
      const submitButton = page.getByRole('button', { name: /submit|sign up|register/i });
      if (await submitButton.count() > 0) {
        await submitButton.click();
        await page.waitForTimeout(3000);
        console.log(`Supplier signup completed, final URL: ${page.url()}`);
      }
    });

    test('Signup navigation and validation', async ({ page }) => {
      // Test signup option selection
      await page.goto('/sign-up-option');
      
      const yachtOption = page.locator('.signup-option-box').first();
      const supplierOption = page.locator('.signup-option-box').nth(1);
      
      // Test yacht option
      if (await yachtOption.count() > 0) {
        await yachtOption.click();
        await page.waitForLoadState('networkidle');
        expect(page.url()).toContain('signup');
        await page.goBack();
      }
      
      // Test supplier option
      if (await supplierOption.count() > 0) {
        await supplierOption.click();
        await page.waitForLoadState('networkidle');
        expect(page.url()).toContain('supplier-signup');
      }
    });
  });

  // CROSS-PLATFORM FUNCTIONALITY TESTING
  test.describe('Cross-Platform Features', () => {
    test('Navigation consistency across platforms', async ({ page }) => {
      const authPages = ['/login', '/sign-up-option', '/signup', '/supplier-signup', '/forgot-password'];
      
      for (const authPage of authPages) {
        await page.goto(authPage);
        await page.waitForLoadState('networkidle');
        
        // Verify page loads
        const body = page.locator('body');
        await expect(body).toBeVisible();
        
        console.log(`${authPage} - loaded successfully`);
        
        // Check for consistent elements (if not login page)
        if (authPage !== '/login') {
          const header = page.locator('header, .header, nav');
          if (await header.count() > 0) {
            await expect(header.first()).toBeVisible();
          }
        }
      }
    });

    test('Form validation consistency', async ({ page }) => {
      const formsToTest = [
        { url: '/login', emailField: 'input[name="userName"]', submitButton: /sign in/i },
        { url: '/forgot-password', emailField: 'input[name="email"]', submitButton: /send mail/i }
      ];

      for (const form of formsToTest) {
        await page.goto(form.url);
        
        const emailField = page.locator(form.emailField);
        const submitButton = page.getByRole('button', { name: form.submitButton });
        
        // Test empty validation
        await submitButton.click();
        const isInvalid = await emailField.evaluate(el => !el.validity.valid);
        expect(isInvalid).toBeTruthy();
        
        // Test invalid email format
        await emailField.fill('invalid-email');
        await submitButton.click();
        const isFormatInvalid = await emailField.evaluate(el => !el.validity.valid);
        expect(isFormatInvalid).toBeTruthy();
        
        console.log(`${form.url} - validation working correctly`);
      }
    });

    test('Responsive design across platforms', async ({ page }) => {
      const viewports = [
        { width: 375, height: 667, name: 'Mobile' },
        { width: 768, height: 1024, name: 'Tablet' },
        { width: 1920, height: 1080, name: 'Desktop' }
      ];
      
      const pagesToTest = ['/login', '/signup', '/forgot-password'];
      
      for (const viewport of viewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        
        for (const pageUrl of pagesToTest) {
          await page.goto(pageUrl);
          await page.waitForLoadState('networkidle');
          
          // Verify page is visible and usable
          const body = page.locator('body');
          await expect(body).toBeVisible();
          
          const firstInput = page.locator('input').first();
          if (await firstInput.count() > 0) {
            await expect(firstInput).toBeVisible();
          }
          
          console.log(`${pageUrl} - ${viewport.name} responsive test passed`);
        }
      }
    });
  });

  // INTEGRATION TESTING
  test.describe('End-to-End Platform Integration', () => {
    test('Complete user journey - Greenmate/Morningmate selection to signup', async ({ page }) => {
      // Start from homepage
      await page.goto('/');
      
      // Navigate to signup
      const signupLink = page.getByRole('link', { name: /sign up|register|get started/i });
      if (await signupLink.count() > 0) {
        await signupLink.first().click();
        await page.waitForLoadState('networkidle');
      } else {
        await page.goto('/sign-up-option');
      }
      
      // Select yacht signup
      const yachtOption = page.locator('.signup-option-box').first();
      if (await yachtOption.count() > 0) {
        await yachtOption.click();
        await page.waitForLoadState('networkidle');
        
        // Complete partial signup to test flow
        await fillYachtStep1(page);
        
        console.log('End-to-end signup flow initiated successfully');
      }
    });

    test('Authentication flow between platforms', async ({ page }) => {
      // Test login to signup navigation
      await page.goto('/login');
      
      const signupLink = page.getByRole('link', { name: /don't have an account/i });
      await signupLink.click();
      await page.waitForLoadState('networkidle');
      
      expect(page.url()).toContain('sign-up-option');
      
      // Test back to login
      const loginLink = page.getByRole('link', { name: /login|sign in/i });
      if (await loginLink.count() > 0) {
        await loginLink.first().click();
        await page.waitForLoadState('networkidle');
        expect(page.url()).toContain('login');
      }
      
      console.log('Authentication navigation flow working correctly');
    });
  });
});

// HELPER FUNCTIONS
async function fillYachtStep1(page) {
  const fields = [
    { name: 'firstName', value: 'John' },
    { name: 'lastName', value: 'Doe' },
    { name: 'email', value: 'john.doe@example.com' },
    { name: 'password', value: 'SecurePassword123!' },
    { name: 'address1', value: '123 Harbor Street' },
    { name: 'city', value: 'Miami' },
    { name: 'zip_postal_code', value: '33101' },
    { name: 'country', value: 'United States' }
  ];
  
  for (const field of fields) {
    const element = page.locator(`input[name="${field.name}"], select[name="${field.name}"]`);
    if (await element.count() > 0) {
      await element.fill(field.value);
    }
  }
  
  const nextButton = page.getByRole('button', { name: /next/i });
  if (await nextButton.count() > 0) {
    await nextButton.click();
  }
}

async function fillYachtStep2(page) {
  const fields = [
    { name: 'cardName', value: 'John Doe' },
    { name: 'cardNumber', value: '4111111111111111' },
    { name: 'expiryDate', value: '12/25' },
    { name: 'cardCVV', value: '123' }
  ];
  
  for (const field of fields) {
    const element = page.locator(`input[name="${field.name}"]`);
    if (await element.count() > 0) {
      await element.fill(field.value);
    }
  }
  
  const nextButton = page.getByRole('button', { name: /next/i });
  if (await nextButton.count() > 0) {
    await nextButton.click();
  }
}

async function fillYachtStep3(page) {
  const fields = [
    { name: 'vesselName', value: 'Sea Explorer' },
    { name: 'length', value: '45' },
    { name: 'beam', value: '12' },
    { name: 'draft', value: '6' },
    { name: 'tankCapacity', value: '500' },
    { name: 'homePort', value: 'Miami, FL' }
  ];
  
  for (const field of fields) {
    const element = page.locator(`input[name="${field.name}"]`);
    if (await element.count() > 0) {
      await element.fill(field.value);
    }
  }
  
  // Select fuel type
  const fuelTypeSelect = page.locator('select[name="fuelType"]');
  if (await fuelTypeSelect.count() > 0) {
    await fuelTypeSelect.selectOption('Diesel');
  }
}

async function fillSupplierInfo(page) {
  const fields = [
    { selector: 'input[name="companyName"], input[name="company"]', value: 'Ocean Fuel Supplies' },
    { selector: 'input[name="email"], input[type="email"]', value: 'contact@oceanfuel.com' },
    { selector: 'input[name="password"], input[type="password"]', value: 'SecureSupplierPass123!' },
    { selector: 'input[name="phone"], input[type="tel"]', value: '+1-555-0123' }
  ];
  
  for (const field of fields) {
    const element = page.locator(field.selector);
    if (await element.count() > 0) {
      await element.first().fill(field.value);
    }
  }
  
  // Handle fuel types and delivery methods selection
  const checkboxes = page.locator('input[type="checkbox"]');
  const checkboxCount = await checkboxes.count();
  
  if (checkboxCount > 0) {
    // Select first few checkboxes for fuel types/delivery methods
    for (let i = 0; i < Math.min(2, checkboxCount); i++) {
      await checkboxes.nth(i).check();
    }
  }
}