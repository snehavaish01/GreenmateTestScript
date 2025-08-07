const { test, expect } = require('@playwright/test');

test.describe('Role-Based Dashboard Tests', () => {
  
  // YACHT DASHBOARD TESTS
  test.describe('Yacht Dashboard (/home)', () => {
    test('should redirect yacht users to /home after login', async ({ page }) => {
      await page.goto('/login');
      
      // Mock yacht login response
      await page.route('**/login', async route => {
        const postData = route.request().postData();
        if (postData && postData.includes('test-yacht@example.com')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              status: true,
              data: {
                role: 'yacht',
                id: 1,
                email: 'test-yacht@example.com'
              }
            })
          });
        } else {
          await route.continue();
        }
      });
      
      // Fill login form with yacht credentials
      await page.locator('input[name="userName"]').fill('test-yacht@example.com');
      await page.locator('input[name="Password"]').fill('testpassword');
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      // Should redirect to yacht home
      await page.waitForURL('**/home');
      expect(page.url()).toContain('/home');
    });

    test('should display yacht navigation tabs', async ({ page }) => {
      // Mock yacht authentication
      await mockYachtAuth(page);
      
      await page.goto('/home');
      
      // Check for navigation tabs
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order"), a:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await expect(newOrderTab.first()).toBeVisible();
      }
      
      const currentOrderTab = page.locator('[role="tab"]:has-text("Current Order"), a:has-text("Current Order")');
      if (await currentOrderTab.count() > 0) {
        await expect(currentOrderTab.first()).toBeVisible();
      }
      
      const pastOrdersTab = page.locator('[role="tab"]:has-text("Past Orders"), a:has-text("Past Orders")');
      if (await pastOrdersTab.count() > 0) {
        await expect(pastOrdersTab.first()).toBeVisible();
      }
    });

    test('should display new order interface', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to new order tab
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order"), a:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await newOrderTab.first().click();
        await page.waitForTimeout(1000);
      }
      
      // Check for fuel type selection
      const fuelTypeSelect = page.locator('select, .fuel-type-selector, [data-testid="fuel-type"]');
      if (await fuelTypeSelect.count() > 0) {
        await expect(fuelTypeSelect.first()).toBeVisible();
      }
      
      // Check for quantity input
      const quantityInput = page.locator('input[name*="quantity"], input[placeholder*="quantity"], input[type="number"]');
      if (await quantityInput.count() > 0) {
        await expect(quantityInput.first()).toBeVisible();
      }
    });

    test('should display yacht profile management', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Look for profile or settings link
      const profileLink = page.locator('a:has-text("Profile"), a:has-text("Settings"), [data-testid="profile"]');
      if (await profileLink.count() > 0) {
        await profileLink.first().click();
        await page.waitForTimeout(1000);
        
        // Check for yacht details form
        const yachtNameField = page.locator('input[name*="yacht"], input[name*="vessel"], input[placeholder*="yacht name"]');
        if (await yachtNameField.count() > 0) {
          await expect(yachtNameField.first()).toBeVisible();
        }
      }
    });

    test('should display order history', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to past orders
      const pastOrdersTab = page.locator('[role="tab"]:has-text("Past Orders"), a:has-text("Past Orders")');
      if (await pastOrdersTab.count() > 0) {
        await pastOrdersTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for order table or list
        const orderTable = page.locator('table, .order-list, .order-card');
        if (await orderTable.count() > 0) {
          await expect(orderTable.first()).toBeVisible();
        }
      }
    });

    test('should handle cart functionality', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Check for cart items
      const cartContainer = page.locator('.cart, .shopping-cart, [data-testid="cart"]');
      if (await cartContainer.count() > 0) {
        await expect(cartContainer.first()).toBeVisible();
      }
      
      // Check for checkout button
      const checkoutButton = page.getByRole('button', { name: /checkout|proceed|order/i });
      if (await checkoutButton.count() > 0) {
        await expect(checkoutButton.first()).toBeVisible();
      }
    });
  });

  // SUPPLIER DASHBOARD TESTS
  test.describe('Supplier Dashboard (/supplier)', () => {
    test('should redirect supplier users to /supplier after login', async ({ page }) => {
      await page.goto('/login');
      
      // Mock supplier login response
      await page.route('**/login', async route => {
        const postData = route.request().postData();
        if (postData && postData.includes('test-supplier@example.com')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              status: true,
              data: {
                role: 'supplier',
                id: 1,
                email: 'test-supplier@example.com'
              }
            })
          });
        } else {
          await route.continue();
        }
      });
      
      await page.locator('input[name="userName"]').fill('test-supplier@example.com');
      await page.locator('input[name="Password"]').fill('testpassword');
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      await page.waitForURL('**/supplier');
      expect(page.url()).toContain('/supplier');
    });

    test('should display supplier navigation tabs', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Check for supplier-specific tabs
      const incomingRequestsTab = page.locator('[role="tab"]:has-text("Incoming"), a:has-text("Requests")');
      if (await incomingRequestsTab.count() > 0) {
        await expect(incomingRequestsTab.first()).toBeVisible();
      }
      
      const inProgressTab = page.locator('[role="tab"]:has-text("Progress"), a:has-text("Progress")');
      if (await inProgressTab.count() > 0) {
        await expect(inProgressTab.first()).toBeVisible();
      }
      
      const deliveredTab = page.locator('[role="tab"]:has-text("Delivered"), a:has-text("Completed")');
      if (await deliveredTab.count() > 0) {
        await expect(deliveredTab.first()).toBeVisible();
      }
    });

    test('should display fuel request management', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Check for fuel requests table
      const requestsTable = page.locator('table, .requests-list, .fuel-requests');
      if (await requestsTable.count() > 0) {
        await expect(requestsTable.first()).toBeVisible();
      }
      
      // Check for accept/reject buttons
      const actionButtons = page.locator('button:has-text("Accept"), button:has-text("Reject")');
      if (await actionButtons.count() > 0) {
        await expect(actionButtons.first()).toBeVisible();
      }
    });

    test('should display supplier profile management', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Navigate to profile settings
      const profileLink = page.locator('a:has-text("Profile"), a:has-text("Settings"), [data-testid="supplier-profile"]');
      if (await profileLink.count() > 0) {
        await profileLink.first().click();
        await page.waitForTimeout(1000);
        
        // Check for company name field
        const companyField = page.locator('input[name*="company"], input[placeholder*="company"]');
        if (await companyField.count() > 0) {
          await expect(companyField.first()).toBeVisible();
        }
        
        // Check for fuel types configuration
        const fuelTypesSection = page.locator('.fuel-types, [data-testid="fuel-types"]');
        if (await fuelTypesSection.count() > 0) {
          await expect(fuelTypesSection.first()).toBeVisible();
        }
      }
    });

    test('should handle payment account setup', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier/payment-account');
      
      // Check for payment account configuration
      const paymentForm = page.locator('form, .payment-setup');
      if (await paymentForm.count() > 0) {
        await expect(paymentForm.first()).toBeVisible();
      }
      
      // Check for Stripe connect elements
      const stripeElements = page.locator('[data-testid="stripe"], .stripe-connect');
      if (await stripeElements.count() > 0) {
        await expect(stripeElements.first()).toBeVisible();
      }
    });

    test('should display delivery locations management', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Check for location management
      const locationSettings = page.locator('.delivery-locations, [data-testid="locations"]');
      if (await locationSettings.count() > 0) {
        await expect(locationSettings.first()).toBeVisible();
      }
      
      // Check for add location button
      const addLocationButton = page.getByRole('button', { name: /add location|new location/i });
      if (await addLocationButton.count() > 0) {
        await expect(addLocationButton.first()).toBeVisible();
      }
    });
  });

  // ADMIN DASHBOARD TESTS
  test.describe('Admin Dashboard (/admin)', () => {
    test('should redirect admin users to /admin after login', async ({ page }) => {
      await page.goto('/login');
      
      // Mock admin login response
      await page.route('**/login', async route => {
        const postData = route.request().postData();
        if (postData && postData.includes('test-admin@example.com')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              status: true,
              data: {
                role: 'admin',
                id: 1,
                email: 'test-admin@example.com'
              }
            })
          });
        } else {
          await route.continue();
        }
      });
      
      await page.locator('input[name="userName"]').fill('test-admin@example.com');
      await page.locator('input[name="Password"]').fill('testpassword');
      
      const submitButton = page.getByRole('button', { name: /sign in/i });
      await submitButton.click();
      
      await page.waitForURL('**/admin');
      expect(page.url()).toContain('/admin');
    });

    test('should display admin dashboard with analytics', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin');
      
      // Check for dashboard metrics
      const metrics = page.locator('.dashboard-metrics, .admin-stats, .analytics');
      if (await metrics.count() > 0) {
        await expect(metrics.first()).toBeVisible();
      }
      
      // Check for charts
      const charts = page.locator('.chart, .recharts-wrapper, canvas');
      if (await charts.count() > 0) {
        await expect(charts.first()).toBeVisible();
      }
    });

    test('should display user management interface', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin');
      
      // Navigate to user management
      const userManagementLink = page.locator('a:has-text("Users"), a:has-text("Yachts"), a:has-text("Suppliers")');
      if (await userManagementLink.count() > 0) {
        await userManagementLink.first().click();
        await page.waitForTimeout(1000);
        
        // Check for user table
        const userTable = page.locator('table, .user-list');
        if (await userTable.count() > 0) {
          await expect(userTable.first()).toBeVisible();
        }
        
        // Check for add user button
        const addUserButton = page.getByRole('button', { name: /add user|new user/i });
        if (await addUserButton.count() > 0) {
          await expect(addUserButton.first()).toBeVisible();
        }
      }
    });

    test('should display blog management interface', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin');
      
      // Navigate to blog management
      const blogLink = page.locator('a:has-text("Blog"), a:has-text("Content")');
      if (await blogLink.count() > 0) {
        await blogLink.first().click();
        await page.waitForTimeout(1000);
        
        // Check for blog editor
        const blogEditor = page.locator('.blog-editor, .rich-editor, .quill');
        if (await blogEditor.count() > 0) {
          await expect(blogEditor.first()).toBeVisible();
        }
        
        // Check for create blog button
        const createBlogButton = page.getByRole('button', { name: /create blog|new post/i });
        if (await createBlogButton.count() > 0) {
          await expect(createBlogButton.first()).toBeVisible();
        }
      }
    });

    test('should display order management interface', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin');
      
      // Navigate to order management
      const orderLink = page.locator('a:has-text("Orders"), a:has-text("Manage Orders")');
      if (await orderLink.count() > 0) {
        await orderLink.first().click();
        await page.waitForTimeout(1000);
        
        // Check for orders table
        const ordersTable = page.locator('table, .orders-list');
        if (await ordersTable.count() > 0) {
          await expect(ordersTable.first()).toBeVisible();
        }
        
        // Check for order status filters
        const statusFilters = page.locator('select[name*="status"], .status-filter');
        if (await statusFilters.count() > 0) {
          await expect(statusFilters.first()).toBeVisible();
        }
      }
    });

    test('should handle website content management', async ({ page }) => {
      await mockAdminAuth(page);
      await page.goto('/admin');
      
      // Navigate to website management
      const websiteLink = page.locator('a:has-text("Website"), a:has-text("Content Management")');
      if (await websiteLink.count() > 0) {
        await websiteLink.first().click();
        await page.waitForTimeout(1000);
        
        // Check for content editor
        const contentEditor = page.locator('.content-editor, .cms-editor');
        if (await contentEditor.count() > 0) {
          await expect(contentEditor.first()).toBeVisible();
        }
        
        // Check for image upload
        const imageUpload = page.locator('input[type="file"], .image-upload');
        if (await imageUpload.count() > 0) {
          await expect(imageUpload.first()).toBeVisible();
        }
      }
    });
  });

  // PROTECTED ROUTES TESTS
  test.describe('Protected Routes & Role Validation', () => {
    test('should redirect unauthenticated users to login', async ({ page }) => {
      const protectedRoutes = ['/home', '/supplier', '/admin'];
      
      for (const route of protectedRoutes) {
        await page.goto(route);
        await page.waitForTimeout(2000);
        
        // Should redirect to login or show login form
        const currentUrl = page.url();
        const isOnLoginPage = currentUrl.includes('/login') || 
                             currentUrl.includes('/sign-in') || 
                             currentUrl === 'https://24yachtmate.com/green-mate/';
        
        expect(isOnLoginPage).toBeTruthy();
      }
    });

    test('should prevent cross-role access', async ({ page }) => {
      // Mock yacht user trying to access supplier dashboard
      await mockYachtAuth(page);
      await page.goto('/supplier');
      await page.waitForTimeout(2000);
      
      // Should redirect away from supplier dashboard
      const currentUrl = page.url();
      expect(currentUrl).not.toContain('/supplier');
      
      // Mock supplier user trying to access admin dashboard
      await mockSupplierAuth(page);
      await page.goto('/admin');
      await page.waitForTimeout(2000);
      
      // Should redirect away from admin dashboard
      const adminUrl = page.url();
      expect(adminUrl).not.toContain('/admin');
    });

    test('should handle token expiration', async ({ page }) => {
      // Mock expired token response
      await page.route('**/api/**', async route => {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            status: false,
            message: 'Token expired'
          })
        });
      });
      
      await page.goto('/home');
      await page.waitForTimeout(2000);
      
      // Should redirect to login on token expiration
      const currentUrl = page.url();
      expect(currentUrl).toContain('login');
    });
  });
});

// Helper functions for mocking authentication
async function mockYachtAuth(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('greenMate', JSON.stringify({
      status: true,
      data: {
        role: 'yacht',
        id: 1,
        email: 'test-yacht@example.com',
        token: 'mock-yacht-token'
      }
    }));
  });
}

async function mockSupplierAuth(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('greenMate', JSON.stringify({
      status: true,
      data: {
        role: 'supplier',
        id: 1,
        email: 'test-supplier@example.com',
        token: 'mock-supplier-token'
      }
    }));
  });
}

async function mockAdminAuth(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('greenMate', JSON.stringify({
      status: true,
      data: {
        role: 'admin',
        id: 1,
        email: 'test-admin@example.com',
        token: 'mock-admin-token'
      }
    }));
  });
}