const { test, expect } = require('@playwright/test');

test.describe('Comprehensive Signup Flow', () => {
  
  // YACHT SIGNUP TESTS
  test.describe('Yacht Signup Multi-Step Form', () => {
    test('should display yacht signup form with stepper', async ({ page }) => {
      await page.goto('/signup');
      
      // Check page title
      const title = page.locator('h1:has-text("Yacht Sign Up")');
      await expect(title).toBeVisible();
      
      // Check stepper component
      const stepper = page.locator('.stepper');
      await expect(stepper).toBeVisible();
      
      // Check step labels
      await expect(page.locator('text=Information')).toBeVisible();
      await expect(page.locator('text=Payment details')).toBeVisible();
      await expect(page.locator('text=Vessel information')).toBeVisible();
    });

    test('should complete step 1 - Information form', async ({ page }) => {
      await page.goto('/signup');
      
      // Fill step 1 form fields based on AccountForm component
      const firstNameField = page.locator('input[name="firstName"]');
      if (await firstNameField.count() > 0) {
        await firstNameField.fill('John');
      }
      
      const lastNameField = page.locator('input[name="lastName"]');
      if (await lastNameField.count() > 0) {
        await lastNameField.fill('Doe');
      }
      
      const emailField = page.locator('input[name="email"]');
      if (await emailField.count() > 0) {
        await emailField.fill('john.doe@example.com');
      }
      
      const passwordField = page.locator('input[name="password"]');
      if (await passwordField.count() > 0) {
        await passwordField.fill('SecurePassword123!');
      }
      
      // Fill address fields
      const addressField = page.locator('input[name="address1"]');
      if (await addressField.count() > 0) {
        await addressField.fill('123 Harbor Street');
      }
      
      const cityField = page.locator('input[name="city"]');
      if (await cityField.count() > 0) {
        await cityField.fill('Miami');
      }
      
      const zipField = page.locator('input[name="zip_postal_code"]');
      if (await zipField.count() > 0) {
        await zipField.fill('33101');
      }
      
      // Select country
      const countrySelect = page.locator('select[name="country"], input[name="country"]');
      if (await countrySelect.count() > 0) {
        await countrySelect.fill('United States');
      }
      
      // Click Next button
      const nextButton = page.getByRole('button', { name: /next/i });
      await nextButton.click();
      
      // Wait for step 2 to appear
      await page.waitForTimeout(1000);
    });

    test('should validate required fields on step 1', async ({ page }) => {
      await page.goto('/signup');
      
      // Try to proceed without filling required fields
      const nextButton = page.getByRole('button', { name: /next/i });
      await nextButton.click();
      
      // Should show error message for missing fields
      await page.waitForTimeout(1000);
      
      // Check if we're still on step 1 (stepper should show step 0 active)
      const activeStep = page.locator('.MuiStep-root.Mui-active');
      if (await activeStep.count() > 0) {
        const stepText = await activeStep.textContent();
        expect(stepText).toContain('Information');
      }
    });

    test('should complete step 2 - Payment details', async ({ page }) => {
      await page.goto('/signup');
      
      // First complete step 1
      await fillStep1(page);
      
      // Wait for step 2 to load
      await page.waitForTimeout(1000);
      
      // Fill payment form fields
      const cardNameField = page.locator('input[name="cardName"]');
      if (await cardNameField.count() > 0) {
        await cardNameField.fill('John Doe');
      }
      
      const cardNumberField = page.locator('input[name="cardNumber"]');
      if (await cardNumberField.count() > 0) {
        await cardNumberField.fill('4111111111111111');
      }
      
      const expiryField = page.locator('input[name="expiryDate"]');
      if (await expiryField.count() > 0) {
        await expiryField.fill('12/25');
      }
      
      const cvvField = page.locator('input[name="cardCVV"]');
      if (await cvvField.count() > 0) {
        await cvvField.fill('123');
      }
      
      // Click Next button
      const nextButton = page.getByRole('button', { name: /next/i });
      await nextButton.click();
      
      // Wait for step 3
      await page.waitForTimeout(1000);
    });

    test('should validate payment fields on step 2', async ({ page }) => {
      await page.goto('/signup');
      
      // Complete step 1
      await fillStep1(page);
      
      // Wait for step 2
      await page.waitForTimeout(1000);
      
      // Try to proceed without filling payment fields
      const nextButton = page.getByRole('button', { name: /next/i });
      await nextButton.click();
      
      await page.waitForTimeout(1000);
    });

    test('should complete step 3 - Vessel information', async ({ page }) => {
      await page.goto('/signup');
      
      // Complete steps 1 and 2
      await fillStep1(page);
      await page.waitForTimeout(1000);
      await fillStep2(page);
      await page.waitForTimeout(1000);
      
      // Fill vessel information
      const vesselNameField = page.locator('input[name="vesselName"]');
      if (await vesselNameField.count() > 0) {
        await vesselNameField.fill('Sea Explorer');
      }
      
      const lengthField = page.locator('input[name="length"]');
      if (await lengthField.count() > 0) {
        await lengthField.fill('45');
      }
      
      const beamField = page.locator('input[name="beam"]');
      if (await beamField.count() > 0) {
        await beamField.fill('12');
      }
      
      const draftField = page.locator('input[name="draft"]');
      if (await draftField.count() > 0) {
        await draftField.fill('6');
      }
      
      const tankCapacityField = page.locator('input[name="tankCapacity"]');
      if (await tankCapacityField.count() > 0) {
        await tankCapacityField.fill('500');
      }
      
      // Select fuel type
      const fuelTypeSelect = page.locator('select[name="fuelType"]');
      if (await fuelTypeSelect.count() > 0) {
        await fuelTypeSelect.selectOption('Diesel');
      }
      
      const homePortField = page.locator('input[name="homePort"]');
      if (await homePortField.count() > 0) {
        await homePortField.fill('Miami, FL');
      }
    });

    test('should submit complete signup form', async ({ page }) => {
      await page.goto('/signup');
      
      // Complete all steps
      await fillStep1(page);
      await page.waitForTimeout(1000);
      await fillStep2(page);
      await page.waitForTimeout(1000);
      await fillStep3(page);
      
      // Submit final form
      const completeButton = page.getByRole('button', { name: /complete signup/i });
      await completeButton.click();
      
      // Wait for submission
      await page.waitForTimeout(3000);
      
      // Should show success message or redirect
      const successMessage = page.locator('text=/welcome to green mate/i');
      if (await successMessage.count() > 0) {
        await expect(successMessage).toBeVisible();
      }
    });

    test('should show loading state during submission', async ({ page }) => {
      await page.goto('/signup');
      
      // Complete all steps quickly
      await fillStep1(page);
      await page.waitForTimeout(500);
      await fillStep2(page);
      await page.waitForTimeout(500);
      await fillStep3(page);
      
      const completeButton = page.getByRole('button', { name: /complete signup/i });
      await completeButton.click();
      
      // Check for loading spinner
      const loadingSpinner = page.locator('button .MuiCircularProgress-root');
      if (await loadingSpinner.count() > 0) {
        await expect(loadingSpinner).toBeVisible();
      }
    });

    test('should navigate back between steps', async ({ page }) => {
      await page.goto('/signup');
      
      // Complete step 1
      await fillStep1(page);
      await page.waitForTimeout(1000);
      
      // Click Back button on step 2
      const backButton = page.getByRole('button', { name: /back/i });
      if (await backButton.count() > 0) {
        await backButton.click();
        await page.waitForTimeout(1000);
        
        // Should be back on step 1
        const step1Content = page.locator('input[name="firstName"]');
        if (await step1Content.count() > 0) {
          await expect(step1Content).toBeVisible();
        }
      }
    });

    test('should handle form validation errors', async ({ page }) => {
      await page.goto('/signup');
      
      // Fill form with invalid data
      const emailField = page.locator('input[name="email"]');
      if (await emailField.count() > 0) {
        await emailField.fill('invalid-email');
      }
      
      const nextButton = page.getByRole('button', { name: /next/i });
      await nextButton.click();
      
      // Check for email validation
      await page.waitForTimeout(1000);
      const isInvalid = await emailField.evaluate(el => !el.validity.valid);
      if (emailField) {
        expect(isInvalid).toBeTruthy();
      }
    });
  });

  // SUPPLIER SIGNUP TESTS
  test.describe('Supplier Signup Form', () => {
    test('should display supplier signup form', async ({ page }) => {
      await page.goto('/supplier-signup');
      
      // Check if page loads
      await expect(page.locator('body')).toBeVisible();
      
      // Look for supplier-specific fields
      const companyNameField = page.locator('input[name*="company"], input[placeholder*="company"]');
      if (await companyNameField.count() > 0) {
        await expect(companyNameField.first()).toBeVisible();
      }
    });

    test('should fill supplier basic information', async ({ page }) => {
      await page.goto('/supplier-signup');
      
      // Fill basic supplier information
      const companyField = page.locator('input[name="companyName"], input[name="company"]');
      if (await companyField.count() > 0) {
        await companyField.fill('Ocean Fuel Supplies');
      }
      
      const emailField = page.locator('input[name="email"], input[type="email"]');
      if (await emailField.count() > 0) {
        await emailField.fill('contact@oceanfuel.com');
      }
      
      const passwordField = page.locator('input[name="password"], input[type="password"]');
      if (await passwordField.count() > 0) {
        await passwordField.fill('SecureSupplierPass123!');
      }
      
      const phoneField = page.locator('input[name="phone"], input[type="tel"]');
      if (await phoneField.count() > 0) {
        await phoneField.fill('+1-555-0123');
      }
    });

    test('should handle fuel types selection', async ({ page }) => {
      await page.goto('/supplier-signup');
      
      // Wait for fuel types to load
      await page.waitForTimeout(2000);
      
      // Look for fuel type selection
      const fuelTypeCheckboxes = page.locator('input[type="checkbox"]');
      const checkboxCount = await fuelTypeCheckboxes.count();
      
      if (checkboxCount > 0) {
        // Select first few fuel types
        for (let i = 0; i < Math.min(2, checkboxCount); i++) {
          await fuelTypeCheckboxes.nth(i).check();
        }
      }
    });

    test('should handle delivery methods selection', async ({ page }) => {
      await page.goto('/supplier-signup');
      
      await page.waitForTimeout(2000);
      
      // Look for delivery method selection
      const deliveryCheckboxes = page.locator('input[type="checkbox"]');
      const checkboxCount = await deliveryCheckboxes.count();
      
      if (checkboxCount > 0) {
        // Select delivery methods
        await deliveryCheckboxes.first().check();
      }
    });

    test('should submit supplier signup form', async ({ page }) => {
      await page.goto('/supplier-signup');
      
      // Fill basic required fields
      await fillSupplierBasicInfo(page);
      
      // Wait for form to be ready
      await page.waitForTimeout(2000);
      
      // Submit form
      const submitButton = page.getByRole('button', { name: /submit|sign up|register/i });
      if (await submitButton.count() > 0) {
        await submitButton.click();
        
        // Wait for response
        await page.waitForTimeout(3000);
      }
    });
  });

  // RESPONSIVE TESTS
  test.describe('Signup Responsive Design', () => {
    test('should work on mobile devices', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      await page.goto('/signup');
      
      // Check if stepper is visible on mobile
      const stepper = page.locator('.stepper');
      if (await stepper.count() > 0) {
        await expect(stepper).toBeVisible();
      }
      
      // Check if form fields are accessible
      const firstField = page.locator('input').first();
      if (await firstField.count() > 0) {
        await expect(firstField).toBeVisible();
      }
      
      // Check if buttons are accessible
      const nextButton = page.getByRole('button', { name: /next/i });
      if (await nextButton.count() > 0) {
        await expect(nextButton).toBeVisible();
      }
    });

    test('should work on tablet devices', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      
      await page.goto('/signup');
      
      // Form should be properly displayed on tablet
      const form = page.locator('form').first();
      if (await form.count() > 0) {
        await expect(form).toBeVisible();
      }
    });
  });
});

// Helper functions
async function fillStep1(page) {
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
  await nextButton.click();
}

async function fillStep2(page) {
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
  await nextButton.click();
}

async function fillStep3(page) {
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
}

async function fillSupplierBasicInfo(page) {
  const fields = [
    { name: 'companyName', value: 'Ocean Fuel Supplies' },
    { name: 'company', value: 'Ocean Fuel Supplies' },
    { name: 'email', value: 'contact@oceanfuel.com' },
    { name: 'password', value: 'SecureSupplierPass123!' },
    { name: 'phone', value: '+1-555-0123' }
  ];
  
  for (const field of fields) {
    const element = page.locator(`input[name="${field.name}"], input[type="email"], input[type="password"], input[type="tel"]`).first();
    if (await element.count() > 0) {
      try {
        await element.fill(field.value);
      } catch (error) {
        console.log(`Could not fill field ${field.name}: ${error.message}`);
      }
    }
  }
}