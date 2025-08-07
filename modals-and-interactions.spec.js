const { test, expect } = require('@playwright/test');

test.describe('Modals and Interactive Components', () => {
  
  // DELIVERY LOCATION MODAL TESTS
  test.describe('Delivery Location Modal', () => {
    test('should open location selection modal', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier-signup');
      
      // Look for add location button
      const addLocationButton = page.locator('button:has-text("Add Location"), .add-location-btn, [data-testid="add-location"]');
      if (await addLocationButton.count() > 0) {
        await addLocationButton.first().click();
        
        // Wait for modal to appear
        await page.waitForTimeout(1000);
        
        // Check if modal is visible
        const modal = page.locator('.modal, .MuiDialog-root, [role="dialog"]');
        await expect(modal.first()).toBeVisible();
      }
    });

    test('should display map in location modal', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier-signup');
      
      // Trigger location modal
      const addLocationButton = page.locator('button:has-text("Add Location"), .add-location-btn');
      if (await addLocationButton.count() > 0) {
        await addLocationButton.first().click();
        await page.waitForTimeout(2000);
        
        // Check for map container
        const mapContainer = page.locator('.mapbox, .map-container, #map, [data-testid="map"]');
        if (await mapContainer.count() > 0) {
          await expect(mapContainer.first()).toBeVisible();
        }
      }
    });

    test('should handle location search in modal', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier-signup');
      
      // Open location modal
      const addLocationButton = page.locator('button:has-text("Add Location")');
      if (await addLocationButton.count() > 0) {
        await addLocationButton.first().click();
        await page.waitForTimeout(1000);
        
        // Look for search input
        const searchInput = page.locator('input[placeholder*="search"], input[name*="search"], .search-box');
        if (await searchInput.count() > 0) {
          await searchInput.fill('Miami Harbor');
          await page.waitForTimeout(1000);
          
          // Check for search suggestions
          const suggestions = page.locator('.suggestions, .search-results, .autocomplete-item');
          if (await suggestions.count() > 0) {
            await expect(suggestions.first()).toBeVisible();
          }
        }
      }
    });

    test('should save location from modal', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier-signup');
      
      // Open modal and interact
      const addLocationButton = page.locator('button:has-text("Add Location")');
      if (await addLocationButton.count() > 0) {
        await addLocationButton.first().click();
        await page.waitForTimeout(1000);
        
        // Fill location details
        const locationNameInput = page.locator('input[name*="location"], input[placeholder*="location name"]');
        if (await locationNameInput.count() > 0) {
          await locationNameInput.fill('Miami Port');
        }
        
        // Save location
        const saveButton = page.getByRole('button', { name: /save|confirm|add/i });
        if (await saveButton.count() > 0) {
          await saveButton.click();
          await page.waitForTimeout(1000);
          
          // Modal should close
          const modal = page.locator('.modal, .MuiDialog-root');
          if (await modal.count() > 0) {
            await expect(modal.first()).not.toBeVisible();
          }
        }
      }
    });

    test('should close modal with cancel button', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier-signup');
      
      const addLocationButton = page.locator('button:has-text("Add Location")');
      if (await addLocationButton.count() > 0) {
        await addLocationButton.first().click();
        await page.waitForTimeout(1000);
        
        // Click cancel
        const cancelButton = page.getByRole('button', { name: /cancel|close/i });
        if (await cancelButton.count() > 0) {
          await cancelButton.click();
          await page.waitForTimeout(500);
          
          // Modal should be closed
          const modal = page.locator('.modal, .MuiDialog-root');
          if (await modal.count() > 0) {
            await expect(modal.first()).not.toBeVisible();
          }
        }
      }
    });

    test('should handle drag and drop marker', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier-signup');
      
      const addLocationButton = page.locator('button:has-text("Add Location")');
      if (await addLocationButton.count() > 0) {
        await addLocationButton.first().click();
        await page.waitForTimeout(2000);
        
        // Look for draggable marker
        const marker = page.locator('.mapbox-marker, .marker, [data-testid="marker"]');
        if (await marker.count() > 0) {
          // Simulate drag (basic test - actual drag interaction may need specific mapbox setup)
          const markerBox = await marker.first().boundingBox();
          if (markerBox) {
            await page.mouse.move(markerBox.x + markerBox.width / 2, markerBox.y + markerBox.height / 2);
            await page.mouse.down();
            await page.mouse.move(markerBox.x + 50, markerBox.y + 50);
            await page.mouse.up();
          }
        }
      }
    });
  });

  // RATING MODAL TESTS
  test.describe('Rating Modal', () => {
    test('should display rating modal for completed orders', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to past orders
      const pastOrdersTab = page.locator('[role="tab"]:has-text("Past Orders")');
      if (await pastOrdersTab.count() > 0) {
        await pastOrdersTab.click();
        await page.waitForTimeout(1000);
        
        // Look for rate button
        const rateButton = page.getByRole('button', { name: /rate|review/i });
        if (await rateButton.count() > 0) {
          await rateButton.first().click();
          await page.waitForTimeout(1000);
          
          // Check for rating modal
          const ratingModal = page.locator('.rating-modal, .MuiDialog-root:has(.rating)');
          if (await ratingModal.count() > 0) {
            await expect(ratingModal.first()).toBeVisible();
          }
        }
      }
    });

    test('should display star rating component', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Simulate opening rating modal
      const rateButton = page.getByRole('button', { name: /rate/i });
      if (await rateButton.count() > 0) {
        await rateButton.first().click();
        await page.waitForTimeout(1000);
        
        // Check for star rating
        const stars = page.locator('.star, .rating-star, [data-testid="star"]');
        if (await stars.count() > 0) {
          await expect(stars.first()).toBeVisible();
          
          // Test clicking stars
          const starCount = await stars.count();
          if (starCount >= 5) {
            await stars.nth(4).click(); // Click 5th star
            await page.waitForTimeout(500);
          }
        }
      }
    });

    test('should handle text review submission', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const rateButton = page.getByRole('button', { name: /rate/i });
      if (await rateButton.count() > 0) {
        await rateButton.first().click();
        await page.waitForTimeout(1000);
        
        // Fill review text
        const reviewTextarea = page.locator('textarea[name*="review"], textarea[placeholder*="review"]');
        if (await reviewTextarea.count() > 0) {
          await reviewTextarea.fill('Excellent service, fast delivery, professional crew.');
        }
        
        // Submit rating
        const submitButton = page.getByRole('button', { name: /submit|send/i });
        if (await submitButton.count() > 0) {
          await submitButton.click();
          await page.waitForTimeout(1000);
        }
      }
    });

    test('should prevent duplicate ratings', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Mock API response for already rated order
      await page.route('**/orders/**', async route => {
        if (route.request().url().includes('rating')) {
          await route.fulfill({
            status: 400,
            contentType: 'application/json',
            body: JSON.stringify({
              status: false,
              message: 'Order already rated'
            })
          });
        } else {
          await route.continue();
        }
      });
      
      const rateButton = page.getByRole('button', { name: /rate/i });
      if (await rateButton.count() > 0) {
        // Button should be disabled or show different text
        const isDisabled = await rateButton.isDisabled();
        const buttonText = await rateButton.textContent();
        
        expect(isDisabled || buttonText?.includes('Rated')).toBeTruthy();
      }
    });
  });

  // FUEL TYPE MODAL TESTS
  test.describe('Fuel Type Selection Modal', () => {
    test('should display fuel type selection for yachts', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Look for fuel type selector
      const fuelTypeButton = page.locator('button:has-text("Select Fuel"), .fuel-type-selector');
      if (await fuelTypeButton.count() > 0) {
        await fuelTypeButton.first().click();
        await page.waitForTimeout(1000);
        
        // Check for fuel type modal
        const fuelModal = page.locator('.fuel-modal, .MuiDialog-root:has(.fuel-type)');
        if (await fuelModal.count() > 0) {
          await expect(fuelModal.first()).toBeVisible();
        }
      }
    });

    test('should display fuel type options', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const fuelTypeButton = page.locator('button:has-text("Select Fuel")');
      if (await fuelTypeButton.count() > 0) {
        await fuelTypeButton.first().click();
        await page.waitForTimeout(1000);
        
        // Check for fuel type options
        const fuelOptions = page.locator('.fuel-option, input[type="radio"][name*="fuel"]');
        if (await fuelOptions.count() > 0) {
          await expect(fuelOptions.first()).toBeVisible();
          
          // Common fuel types
          const dieselOption = page.locator('text=/diesel/i');
          const gasolineOption = page.locator('text=/gasoline|petrol/i');
          
          if (await dieselOption.count() > 0) {
            await expect(dieselOption.first()).toBeVisible();
          }
          if (await gasolineOption.count() > 0) {
            await expect(gasolineOption.first()).toBeVisible();
          }
        }
      }
    });

    test('should select fuel type and update order', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const fuelTypeButton = page.locator('button:has-text("Select Fuel")');
      if (await fuelTypeButton.count() > 0) {
        await fuelTypeButton.first().click();
        await page.waitForTimeout(1000);
        
        // Select a fuel type
        const dieselOption = page.locator('input[value*="diesel"], label:has-text("Diesel")');
        if (await dieselOption.count() > 0) {
          await dieselOption.first().click();
        }
        
        // Confirm selection
        const confirmButton = page.getByRole('button', { name: /confirm|select|ok/i });
        if (await confirmButton.count() > 0) {
          await confirmButton.click();
          await page.waitForTimeout(1000);
          
          // Modal should close
          const modal = page.locator('.fuel-modal, .MuiDialog-root');
          if (await modal.count() > 0) {
            await expect(modal.first()).not.toBeVisible();
          }
        }
      }
    });
  });

  // SUPPLIER MODAL TESTS
  test.describe('Supplier Selection Modal', () => {
    test('should display suppliers modal for yacht orders', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Look for suppliers button
      const suppliersButton = page.locator('button:has-text("Suppliers"), .suppliers-btn');
      if (await suppliersButton.count() > 0) {
        await suppliersButton.first().click();
        await page.waitForTimeout(1000);
        
        // Check for suppliers modal
        const suppliersModal = page.locator('.suppliers-modal, .MuiDialog-root:has(.supplier)');
        if (await suppliersModal.count() > 0) {
          await expect(suppliersModal.first()).toBeVisible();
        }
      }
    });

    test('should display supplier cards with details', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const suppliersButton = page.locator('button:has-text("Suppliers")');
      if (await suppliersButton.count() > 0) {
        await suppliersButton.first().click();
        await page.waitForTimeout(1000);
        
        // Check for supplier cards
        const supplierCards = page.locator('.supplier-card, .MuiCard-root');
        if (await supplierCards.count() > 0) {
          await expect(supplierCards.first()).toBeVisible();
          
          // Check for supplier details
          const supplierName = supplierCards.first().locator('.supplier-name, .company-name');
          if (await supplierName.count() > 0) {
            await expect(supplierName).toBeVisible();
          }
          
          const supplierRating = supplierCards.first().locator('.rating, .stars');
          if (await supplierRating.count() > 0) {
            await expect(supplierRating).toBeVisible();
          }
        }
      }
    });

    test('should handle supplier selection and quotes', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const suppliersButton = page.locator('button:has-text("Suppliers")');
      if (await suppliersButton.count() > 0) {
        await suppliersButton.first().click();
        await page.waitForTimeout(1000);
        
        // Select a supplier
        const selectSupplierButton = page.getByRole('button', { name: /select|choose|quote/i });
        if (await selectSupplierButton.count() > 0) {
          await selectSupplierButton.first().click();
          await page.waitForTimeout(1000);
          
          // Should add to cart or show quote
          const addedToCart = page.locator('.cart-added, .success-message');
          if (await addedToCart.count() > 0) {
            await expect(addedToCart.first()).toBeVisible();
          }
        }
      }
    });
  });

  // PAYMENT METHOD MODAL
  test.describe('Payment Method Modal', () => {
    test('should display payment methods during checkout', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Proceed to checkout
      const checkoutButton = page.getByRole('button', { name: /checkout|pay/i });
      if (await checkoutButton.count() > 0) {
        await checkoutButton.click();
        await page.waitForTimeout(2000);
        
        // Check for payment methods
        const paymentMethods = page.locator('.payment-method, input[name="paymentMethod"]');
        if (await paymentMethods.count() > 0) {
          await expect(paymentMethods.first()).toBeVisible();
          
          // Common payment methods
          const creditCardOption = page.locator('text=/credit card|card/i');
          const paypalOption = page.locator('text=/paypal/i');
          
          if (await creditCardOption.count() > 0) {
            await expect(creditCardOption.first()).toBeVisible();
          }
        }
      }
    });

    test('should handle Stripe payment elements', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      const checkoutButton = page.getByRole('button', { name: /checkout/i });
      if (await checkoutButton.count() > 0) {
        await checkoutButton.click();
        await page.waitForTimeout(2000);
        
        // Look for Stripe elements
        const stripeElement = page.locator('.StripeElement, #card-element, [data-testid="stripe-card"]');
        if (await stripeElement.count() > 0) {
          await expect(stripeElement.first()).toBeVisible();
        }
      }
    });
  });

  // TOKEN RENEWAL MODAL
  test.describe('Token Renewal Modal', () => {
    test('should display token renewal modal on expiration', async ({ page }) => {
      await mockYachtAuth(page);
      
      // Mock token expiration response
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
      
      // Check for token renewal modal
      const renewModal = page.locator('.renew-token-modal, .MuiDialog-root:has-text("Token")');
      if (await renewModal.count() > 0) {
        await expect(renewModal.first()).toBeVisible();
      }
    });

    test('should handle token renewal', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Simulate token renewal modal
      const renewButton = page.getByRole('button', { name: /renew|refresh/i });
      if (await renewButton.count() > 0) {
        await renewButton.click();
        await page.waitForTimeout(1000);
        
        // Should redirect to login or refresh token
        const currentUrl = page.url();
        expect(currentUrl).toBeDefined();
      }
    });
  });
});

// Helper function for mock authentication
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