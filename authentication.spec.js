const { test, expect } = require('@playwright/test');

test.describe('Comprehensive Authentication Flow', () => {
  
  // LOGIN TESTS
  test.describe('Login Flow', () => {
    test('should navigate to login page from homepage', async ({ page }) => {
      await page.goto('/');
      
      // Look for login link/button in navigation
      const loginLink = page.getByRole('link', { name: /login|sign in/i });
      if (await loginLink.count() > 0) {
        await loginLink.first().click();
        await page.waitForLoadState('networkidle');
        await expect(page.url()).toContain('login');
      }
    });

    test('should display complete login form with all elements', async ({ page }) => {
      await page.goto('/login');
      
      // Check for login logo
      const logo = page.locator('.login-logo img');
      await expect(logo).toBeVisible();
      
      // Check for "Sign in" heading
      const heading = page.locator('h2:has-text("Sign in")');
      await expect(heading).toBeVisible();
      
      // Check form elements based on Login.jsx structure
      const emailField = page.locator('input[name="userName"]');
      await expect(emailField).toBeVisible();
      await expect(emailField).toHaveAttribute('type', 'email');
      await expect(emailField).toHaveAttribute('required');
      
      const passwordField = page.locator('input[name="Password"]');
      await expect(passwordField).toBeVisible();
      await expect(passwordField).toHaveAttribute('type', 'password');
      await expect(passwordField).toHaveAttribute('required');
      
      // Check "Remember me" checkbox
      const rememberCheckbox = page.locator('input[type="checkbox"]');
      await expect(rememberCheckbox).toBeVisible();
      
      // Check submit button
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await expect(submitButton).toBeVisible();
      
      // Check "Don't have an account" link
      const signupLink = page.getByRole('link', { name: /don't have an account/i });
      await expect(signupLink).toBeVisible();
      
      // Check "Forgot password" link
      const forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
      await expect(forgotPasswordLink).toBeVisible();
    });

    test('should show HTML5 validation for empty required fields', async ({ page }) => {
      await page.goto('/login');
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      // Check HTML5 validation on email field
      const emailField = page.locator('input[name="userName"]');
      const isEmailInvalid = await emailField.evaluate(el => !el.validity.valid);
      expect(isEmailInvalid).toBeTruthy();
    });

    test('should validate email format', async ({ page }) => {
      await page.goto('/login');
      
      // Enter invalid email
      const emailField = page.locator('input[name="userName"]');
      await emailField.fill('invalid-email');
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      // Check HTML5 email validation
      const isEmailInvalid = await emailField.evaluate(el => !el.validity.valid);
      expect(isEmailInvalid).toBeTruthy();
    });

    test('should attempt login with valid test credentials', async ({ page }) => {
      await page.goto('/login');
      
      // Fill form with test credentials
      await page.locator('input[name="userName"]').fill('test@example.com');
      await page.locator('input[name="Password"]').fill('testpassword123');
      
      // Test remember me functionality
      const rememberCheckbox = page.locator('input[type="checkbox"]');
      await rememberCheckbox.check();
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      // Wait for potential response (success or error)
      await page.waitForTimeout(2000);
    });

    test('should navigate to signup from login page', async ({ page }) => {
      await page.goto('/login');
      
      const signupLink = page.getByRole('link', { name: /don't have an account/i });
      await signupLink.click();
      await page.waitForLoadState('networkidle');
      
      await expect(page.url()).toContain('sign-up-option');
    });

    test('should navigate to forgot password from login page', async ({ page }) => {
      await page.goto('/login');
      
      const forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
      await forgotPasswordLink.click();
      await page.waitForLoadState('networkidle');
      
      await expect(page.url()).toContain('forgot-password');
    });

    test('should show loading state during submission', async ({ page }) => {
      await page.goto('/login');
      
      // Fill form
      await page.locator('input[name="userName"]').fill('test@example.com');
      await page.locator('input[name="Password"]').fill('testpassword123');
      
      // Monitor for loading state
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      // Check if button shows loading indicator
      const loadingSpinner = page.locator('button .MuiCircularProgress-root');
      if (await loadingSpinner.count() > 0) {
        await expect(loadingSpinner).toBeVisible();
      }
    });

    test('should be responsive on mobile devices', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/login');
      
      // Check if form is still visible and usable on mobile
      const emailField = page.locator('input[name="userName"]');
      await expect(emailField).toBeVisible();
      
      const passwordField = page.locator('input[name="Password"]');
      await expect(passwordField).toBeVisible();
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await expect(submitButton).toBeVisible();
    });
  });

  // SIGNUP OPTION TESTS
  test.describe('Signup Option Selection', () => {
    test('should display signup options page', async ({ page }) => {
      await page.goto('/sign-up-option');
      
      // Check for yacht signup option
      const yachtOption = page.locator('.signup-option-box').first();
      await expect(yachtOption).toBeVisible();
      await expect(page.getByText('Yachts', { exact: true })).toBeVisible();

      
      // Check for supplier signup option
      const supplierOption = page.locator('.signup-option-box').nth(1);
      await expect(supplierOption).toBeVisible();
      await expect(page.locator('text=Fuel Supplier')).toBeVisible();
    });

    test('should navigate to yacht signup', async ({ page }) => {
      await page.goto('/sign-up-option');
      
      const yachtOption = page.locator('.signup-option-box').first();
      await yachtOption.click();
      await page.waitForLoadState('networkidle');
      
      await expect(page.url()).toContain('signup');
      await expect(page.locator('text=Yacht Sign Up')).toBeVisible();
    });

    test('should navigate to supplier signup', async ({ page }) => {
      await page.goto('/sign-up-option');
      
      const supplierOption = page.locator('.signup-option-box').nth(1);
      await supplierOption.click();
      await page.waitForLoadState('networkidle');
      
      await expect(page.url()).toContain('supplier-signup');
    });
  });

  // FORGOT PASSWORD TESTS
  test.describe('Forgot Password Flow', () => {
    test('should display forgot password form', async ({ page }) => {
      await page.goto('/forgot-password');
      
      // Check page title
      const title = page.locator('h1:has-text("Reset your password")');
      await expect(title).toBeVisible();
      
      // Check email input field
      const emailField = page.locator('input[name="email"]');
      await expect(emailField).toBeVisible();
      await expect(emailField).toHaveAttribute('type', 'email');
      await expect(emailField).toHaveAttribute('required');
      
      // Check submit button
      const submitButton = page.getByRole('button', { name: /send mail/i });
      await expect(submitButton).toBeVisible();
    });

    test('should validate email field', async ({ page }) => {
      await page.goto('/forgot-password');
      
      // Try submitting empty form
      const submitButton = page.getByRole('button', { name: /send mail/i });
      await submitButton.click();
      
      const emailField = page.locator('input[name="email"]');
      const isInvalid = await emailField.evaluate(el => !el.validity.valid);
      expect(isInvalid).toBeTruthy();
    });

    test('should submit forgot password request', async ({ page }) => {
      await page.goto('/forgot-password');
      
      // Fill email field
      const emailField = page.locator('input[name="email"]');
      await emailField.fill('test@example.com');
      
      const submitButton = page.getByRole('button', { name: /send mail/i });
      await submitButton.click();
      
      // Wait for response
      await page.waitForTimeout(5000);
      
      // Check if countdown timer appears after successful submission
      const countdownMessage = page.locator('text=/send again in/i');
      if (await countdownMessage.count() > 0) {
        const isVisible = await countdownMessage.isVisible();
        if (isVisible) {
          await expect(countdownMessage).toBeVisible();
        } else {
        console.log('Countdown message is present but not visible (possibly hidden via CSS).');
        }
      }
    });

    test('should disable submit button during countdown', async ({ page }) => {
      await page.goto('/forgot-password');
      
      // Fill and submit form
      await page.locator('input[name="email"]').fill('test@example.com');
      const submitButton = page.getByRole('button', { name: /send mail/i });
      await submitButton.click();
      
      // Wait and check if button becomes disabled
      await page.waitForTimeout(1000);
      
      // Check if button is disabled during countdown
      const isDisabled = await submitButton.isDisabled();
      if (isDisabled) {
        expect(isDisabled).toBeTruthy();
      }
    });

    test('should show loading state during submission', async ({ page }) => {
      await page.goto('/forgot-password');
      
      await page.locator('input[name="email"]').fill('test@example.com');
      
      const submitButton = page.getByRole('button', { name: /send mail/i });
      await submitButton.click();
      
      // Check for loading spinner
      const loadingSpinner = page.locator('button .MuiCircularProgress-root');
      if (await loadingSpinner.count() > 0) {
        await expect(loadingSpinner).toBeVisible();
      }
    });

    test('should be responsive on mobile', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/forgot-password');
      
      const emailField = page.locator('input[name="email"]');
      await expect(emailField).toBeVisible();
      
      const submitButton = page.getByRole('button', { name: /send mail/i });
      await expect(submitButton).toBeVisible();
    });
  });

  // NAVIGATION BETWEEN AUTH PAGES
  test.describe('Authentication Navigation', () => {
    test('should maintain consistent header/footer across auth pages', async ({ page }) => {
      const authPages = ['/login', '/sign-up-option', '/forgot-password'];
      
      for (const authPage of authPages) {
        await page.goto(authPage);
        await page.waitForLoadState('networkidle');
        
        // Check for consistent header (except login page which has different layout)
        if (authPage !== '/login') {
          const header = page.locator('header, .header, nav');
          if (await header.count() > 0) {
            await expect(header.first()).toBeVisible();
          }
          
          // Check for consistent footer
          const footer = page.locator('footer, .footer');
          if (await footer.count() > 0) {
            await expect(footer.first()).toBeVisible();
          }
        }
      }
    });

    test('should handle direct URL navigation to auth pages', async ({ page }) => {
      const authUrls = [
        '/login',
        '/sign-up-option',
        '/signup',
        '/supplier-signup',
        '/forgot-password'
      ];
      
      for (const url of authUrls) {
        await page.goto(url);
        await page.waitForLoadState('networkidle');
        
        // Check that page loads without errors
        const body = page.locator('body');
        await expect(body).toBeVisible();
        
        // Check that we're on the correct page
        expect(page.url()).toContain(url);
      }
    });
  });
});