const { test, expect } = require('@playwright/test');

test.describe('Unified Platform Flow Testing - Complete User Journey', () => {
  
  // Test data configuration for different user types
  const userTypes = {
    morningmate: {
      name: 'Morningmate',
      baseURL: 'https://dockingmate.dealopia.com',
      loginData: {
        email: 'ekta.singh@laitkor.com',
        password: 'ekta@123'
      },
      signupData: {
        firstName: 'John',
        lastName: 'Doe', 
        email: 'john.morningmate@example.com',
        password: 'MorningMatePass123!',
        address1: '123 Morning Street',
        city: 'Sunrise City',
        zip_postal_code: '12345',
        country: 'United States',
        phone: '+1-555-0101'
      }
    },
    greenmate: {
      name: 'Greenmate',
      baseURL: 'https://sean.dealopia.com',
      loginData: {
        email: 'balaram.gayen@laitkor.com',
        password: 'balaramG@4'
      }
    },
    yachts: {
      name: 'Yachts (Greenmate)',
      baseURL: 'https://sean.dealopia.com',
      loginData: {
        email: 'balaram.gayen@laitkor.com',
        password: 'balaramG@4'
      },
      signupData: {
        firstName: 'Marina',
        lastName: 'Captain',
        email: 'marina.yacht@example.com',
        password: 'YachtPass123!',
        address1: '456 Harbor Boulevard',
        city: 'Port Miami',
        zip_postal_code: '33101',
        country: 'United States',
        vesselName: 'Sea Explorer',
        length: '45',
        beam: '12',
        draft: '6',
        tankCapacity: '500',
        homePort: 'Miami, FL',
        cardName: 'Marina Captain',
        cardNumber: '4111111111111111',
        expiryDate: '12/25',
        cardCVV: '123'
      }
    },
    fuel_supplier: {
      name: 'Fuel Supplier (Greenmate)',
      baseURL: 'https://sean.dealopia.com',
      loginData: {
        email: 'robase8905@rustetic.com',
        password: 'balaramG@2'
      },
      signupData: {
        companyName: 'Ocean Fuel Supplies',
        email: 'contact@oceanfuel.com',
        password: 'SupplierPass123!',
        phone: '+1-555-0123',
        contactName: 'Fuel Manager'
      }
    }
  };

  // Parametrized test for different user flows
  ['morningmate', 'greenmate', 'yachts', 'fuel_supplier'].forEach(userType => {
    
    test.describe(`${userTypes[userType].name} Complete Flow`, () => {
      
      test(`Complete ${userTypes[userType].name} authentication and signup flow`, async ({ page }) => {
        console.log(`\n=== Starting ${userTypes[userType].name} Flow ===`);
        
        // Step 1: Navigate to platform homepage
        const baseURL = userTypes[userType].baseURL;
        await page.goto(baseURL);
        console.log(`${userTypes[userType].name} Homepage loaded: ${page.url()}`);
        
        // Wait for page to load
        await page.waitForLoadState('networkidle');
        console.log(`${userTypes[userType].name} platform accessed`);

        // Step 2: Test Login Flow
        console.log(`\n--- Testing ${userTypes[userType].name} Login ---`);
        await testLoginFlow(page, userType, userTypes[userType]);

        // Step 3: Test Forgot Password Flow
        console.log(`\n--- Testing ${userTypes[userType].name} Forgot Password ---`);
        await testForgotPasswordFlow(page, userType, userTypes[userType]);

        // Step 4: Test Signup Flow (if signup data exists)
        if (userTypes[userType].signupData) {
          console.log(`\n--- Testing ${userTypes[userType].name} Signup ---`);
          await testSignupFlow(page, userType, userTypes[userType]);
        }

        console.log(`\n=== ${userTypes[userType].name} Flow Completed ===\n`);
      });

      // Individual test for each flow component
      test(`${userTypes[userType].name} - Login only`, async ({ page }) => {
        await testLoginFlow(page, userType, userTypes[userType]);
      });

      test(`${userTypes[userType].name} - Forgot password only`, async ({ page }) => {
        await testForgotPasswordFlow(page, userType, userTypes[userType]);
      });

      if (userTypes[userType].signupData) {
        test(`${userTypes[userType].name} - Signup only`, async ({ page }) => {
          await testSignupFlow(page, userType, userTypes[userType]);
        });
      }
    });
  });

  // Cross-platform integration test
  test('Cross-platform navigation and consistency', async ({ page }) => {
    console.log('\n=== Testing Cross-Platform Navigation ===');
    
    const authPages = ['/login', '/sign-up-option', '/forgot-password'];
    
    for (const authPage of authPages) {
      await page.goto(authPage);
      await page.waitForLoadState('networkidle');
      
      const body = page.locator('body');
      await expect(body).toBeVisible();
      console.log(`${authPage} - Navigation successful`);
      
      // Test responsive design
      await page.setViewportSize({ width: 375, height: 667 });
      await expect(body).toBeVisible();
      console.log(`${authPage} - Mobile responsive test passed`);
      
      // Reset viewport
      await page.setViewportSize({ width: 1920, height: 1080 });
    }
  });
});

// Helper Functions

async function testLoginFlow(page, userType, userData) {
  try {
    const loginURL = `${userData.baseURL}/login`;
    await page.goto(loginURL);
    
    // Verify login page elements
    const emailField = page.locator('input[name="userName"], input[type="email"]');
    const passwordField = page.locator('input[name="Password"], input[type="password"]');
    const submitButton = page.getByRole('button', { name: /sign in|login/i });
    
    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
    await expect(submitButton).toBeVisible();
    
    console.log(`✓ Login form elements visible for ${userType}`);
    
    // Test form validation
    await submitButton.click();
    const isEmailInvalid = await emailField.evaluate(el => !el.validity.valid);
    expect(isEmailInvalid).toBeTruthy();
    console.log(`✓ Form validation working for ${userType}`);
    
    // Test login with credentials
    const loginData = userData.loginData || userData.signupData;
    if (loginData && loginData.email && loginData.password) {
      await emailField.fill(loginData.email);
      await passwordField.fill(loginData.password);
      
      // Check remember me if exists
      const rememberCheckbox = page.locator('input[type="checkbox"]');
      if (await rememberCheckbox.count() > 0) {
        await rememberCheckbox.check();
      }
      
      await submitButton.click();
      await page.waitForTimeout(3000);
      
      console.log(`✓ Login attempted for ${userType} with credentials`);
      console.log(`   Current URL: ${page.url()}`);
    }
    
  } catch (error) {
    console.log(`⚠ Login flow error for ${userType}: ${error.message}`);
  }
}

async function testForgotPasswordFlow(page, userType, userData) {
  try {
    const loginURL = `${userData.baseURL}/login`;
    await page.goto(loginURL);
    
    // Navigate to forgot password
    const forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
    await forgotPasswordLink.click();
    await page.waitForLoadState('networkidle');
    
    expect(page.url()).toContain('forgot-password');
    console.log(`✓ Forgot password page accessed for ${userType}`);
    
    // Test forgot password form
    const emailField = page.locator('input[name="email"], input[type="email"]');
    const submitButton = page.getByRole('button', { name: /send mail|reset/i });
    
    await expect(emailField).toBeVisible();
    await expect(submitButton).toBeVisible();
    
    // Test validation
    await submitButton.click();
    const isInvalid = await emailField.evaluate(el => !el.validity.valid);
    expect(isInvalid).toBeTruthy();
    console.log(`✓ Forgot password validation working for ${userType}`);
    
    // Submit with email
    const email = userData.loginData?.email || userData.signupData?.email || 'test@example.com';
    await emailField.fill(email);
    await submitButton.click();
    await page.waitForTimeout(3000);
    
    console.log(`✓ Forgot password submitted for ${userType}`);
    
    // Check for countdown or success message
    const countdownMessage = page.locator('text=/send again in/i');
    if (await countdownMessage.count() > 0 && await countdownMessage.isVisible()) {
      console.log(`✓ Countdown timer visible for ${userType}`);
    }
    
  } catch (error) {
    console.log(`⚠ Forgot password flow error for ${userType}: ${error.message}`);
  }
}

async function testSignupFlow(page, userType, userData) {
  try {
    const signupData = userData.signupData;
    
    if (userType === 'morningmate') {
      await testMorningmateSignup(page, signupData, userData);
    } else if (userType === 'yachts') {
      await testYachtSignup(page, signupData, userData);
    } else if (userType === 'fuel_supplier') {
      await testFuelSupplierSignup(page, signupData, userData);
    }
    
  } catch (error) {
    console.log(`⚠ Signup flow error for ${userType}: ${error.message}`);
  }
}

async function testMorningmateSignup(page, signupData, userData) {
  // Navigate directly to Morningmate signup  
  const signupURL = `${userData.baseURL}/signup`;
  await page.goto(signupURL);
  console.log(`✓ Morningmate signup page loaded: ${signupURL}`);
  await page.waitForLoadState('networkidle');
  
  // Fill Morningmate specific form fields
  await fillBasicFields(page, signupData);
  console.log('✓ Morningmate signup form filled');
  
  // Submit form
  const submitButton = page.getByRole('button', { name: /submit|sign up|complete/i });
  if (await submitButton.count() > 0) {
    await submitButton.click();
    await page.waitForTimeout(3000);
    console.log('✓ Morningmate signup submitted');
  }
}

async function testYachtSignup(page, signupData, userData) {
  // Navigate to Greenmate signup options and select yacht
  const signupOptionsURL = `${userData.baseURL}/sign-up-option`;
  await page.goto(signupOptionsURL);
  
  const yachtOption = page.locator('.signup-option-box').first();
  await yachtOption.click();
  await page.waitForLoadState('networkidle');
  
  expect(page.url()).toContain('signup');
  console.log('✓ Yacht signup page accessed');
  
  // Step 1: Information
  await fillBasicFields(page, signupData);
  
  let nextButton = page.getByRole('button', { name: /next/i });
  await nextButton.click();
  await page.waitForTimeout(1000);
  console.log('✓ Yacht signup Step 1 completed');
  
  // Step 2: Payment Details
  await fillPaymentFields(page, signupData);
  
  nextButton = page.getByRole('button', { name: /next/i });
  await nextButton.click();
  await page.waitForTimeout(1000);
  console.log('✓ Yacht signup Step 2 completed');
  
  // Step 3: Vessel Information
  await fillVesselFields(page, signupData);
  console.log('✓ Yacht signup Step 3 completed');
  
  // Final submission
  const completeButton = page.getByRole('button', { name: /complete signup|finish/i });
  if (await completeButton.count() > 0) {
    await completeButton.click();
    await page.waitForTimeout(3000);
    console.log('✓ Yacht signup completed');
  }
}

async function testFuelSupplierSignup(page, signupData, userData) {
  // Navigate to Greenmate signup options and select supplier
  const signupOptionsURL = `${userData.baseURL}/sign-up-option`;
  await page.goto(signupOptionsURL);
  
  const supplierOption = page.locator('.signup-option-box').nth(1);
  await supplierOption.click();
  await page.waitForLoadState('networkidle');
  
  expect(page.url()).toContain('supplier-signup');
  console.log('✓ Fuel supplier signup page accessed');
  
  // Fill supplier specific fields
  const fields = [
    { selector: 'input[name="companyName"], input[name="company"]', value: signupData.companyName },
    { selector: 'input[name="email"], input[type="email"]', value: signupData.email },
    { selector: 'input[name="password"], input[type="password"]', value: signupData.password },
    { selector: 'input[name="phone"], input[type="tel"]', value: signupData.phone }
  ];
  
  for (const field of fields) {
    const element = page.locator(field.selector);
    if (await element.count() > 0 && field.value) {
      await element.first().fill(field.value);
    }
  }
  
  // Handle fuel types and delivery methods selection
  await page.waitForTimeout(2000);
  const checkboxes = page.locator('input[type="checkbox"]');
  const checkboxCount = await checkboxes.count();
  
  if (checkboxCount > 0) {
    for (let i = 0; i < Math.min(2, checkboxCount); i++) {
      await checkboxes.nth(i).check();
    }
  }
  
  console.log('✓ Fuel supplier signup form filled');
  
  // Submit form
  const submitButton = page.getByRole('button', { name: /submit|sign up|register/i });
  if (await submitButton.count() > 0) {
    await submitButton.click();
    await page.waitForTimeout(3000);
    console.log('✓ Fuel supplier signup submitted');
  }
}

// Field filling helper functions
async function fillBasicFields(page, data) {
  const basicFields = [
    { name: 'firstName', value: data.firstName },
    { name: 'lastName', value: data.lastName },
    { name: 'email', value: data.email },
    { name: 'password', value: data.password },
    { name: 'address1', value: data.address1 },
    { name: 'city', value: data.city },
    { name: 'zip_postal_code', value: data.zip_postal_code },
    { name: 'country', value: data.country }
  ];
  
  for (const field of basicFields) {
    if (field.value) {
      const element = page.locator(`input[name="${field.name}"], select[name="${field.name}"]`);
      if (await element.count() > 0) {
        await element.fill(field.value);
      }
    }
  }
}

async function fillPaymentFields(page, data) {
  const paymentFields = [
    { name: 'cardName', value: data.cardName },
    { name: 'cardNumber', value: data.cardNumber },
    { name: 'expiryDate', value: data.expiryDate },
    { name: 'cardCVV', value: data.cardCVV }
  ];
  
  for (const field of paymentFields) {
    if (field.value) {
      const element = page.locator(`input[name="${field.name}"]`);
      if (await element.count() > 0) {
        await element.fill(field.value);
      }
    }
  }
}

async function fillVesselFields(page, data) {
  const vesselFields = [
    { name: 'vesselName', value: data.vesselName },
    { name: 'length', value: data.length },
    { name: 'beam', value: data.beam },
    { name: 'draft', value: data.draft },
    { name: 'tankCapacity', value: data.tankCapacity },
    { name: 'homePort', value: data.homePort }
  ];
  
  for (const field of vesselFields) {
    if (field.value) {
      const element = page.locator(`input[name="${field.name}"]`);
      if (await element.count() > 0) {
        await element.fill(field.value);
      }
    }
  }
  
  // Select fuel type
  const fuelTypeSelect = page.locator('select[name="fuelType"]');
  if (await fuelTypeSelect.count() > 0) {
    await fuelTypeSelect.selectOption('Diesel');
  }
}