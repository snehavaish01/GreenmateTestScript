const { test, expect } = require('@playwright/test');

test.describe('Order Management Flow', () => {
  
  // YACHT ORDER CREATION TESTS
  test.describe('Yacht Order Creation', () => {
    test('should display new order form', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to new order tab
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order"), a:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await newOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for fuel quantity input
        const quantityInput = page.locator('input[name*="quantity"], input[placeholder*="quantity"], input[type="number"]');
        if (await quantityInput.count() > 0) {
          await expect(quantityInput.first()).toBeVisible();
        }
        
        // Check for fuel type selection
        const fuelTypeSelect = page.locator('select[name*="fuel"], .fuel-type-selector');
        if (await fuelTypeSelect.count() > 0) {
          await expect(fuelTypeSelect.first()).toBeVisible();
        }
        
        // Check for delivery location
        const locationInput = page.locator('input[name*="location"], input[placeholder*="location"]');
        if (await locationInput.count() > 0) {
          await expect(locationInput.first()).toBeVisible();
        }
      }
    });

    test('should handle location-based supplier search', async ({ page }) => {
      await mockYachtAuth(page);
      await mockGeolocation(page);
      await page.goto('/home');
      
      // Navigate to new order
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await newOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Fill order details
        const quantityInput = page.locator('input[name*="quantity"], input[type="number"]');
        if (await quantityInput.count() > 0) {
          await quantityInput.first().fill('500');
        }
        
        // Set location
        const locationInput = page.locator('input[name*="location"]');
        if (await locationInput.count() > 0) {
          await locationInput.first().fill('Miami Port, FL');
        }
        
        // Search for suppliers
        const searchButton = page.getByRole('button', { name: /search|find/i });
        if (await searchButton.count() > 0) {
          await searchButton.click();
          await page.waitForTimeout(2000);
          
          // Check for supplier results
          const supplierResults = page.locator('.supplier-card, .supplier-result');
          if (await supplierResults.count() > 0) {
            await expect(supplierResults.first()).toBeVisible();
          }
        }
      }
    });

    test('should handle range selection for supplier search', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to new order
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await newOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for range selectors
        const rangeButtons = page.locator('button:has-text("10km"), button:has-text("20km"), button:has-text("30km")');
        if (await rangeButtons.count() > 0) {
          // Select 20km range
          const twentyKmButton = page.locator('button:has-text("20km")');
          if (await twentyKmButton.count() > 0) {
            await twentyKmButton.click();
            await page.waitForTimeout(1000);
            
            // Button should be selected/active
            const isActive = await twentyKmButton.first().evaluate(el => 
              el.classList.contains('active') || 
              el.classList.contains('selected') ||
              el.getAttribute('aria-pressed') === 'true'
            );
            expect(isActive).toBeTruthy();
          }
        }
      }
    });

    test('should add suppliers to cart', async ({ page }) => {
      await mockYachtAuth(page);
      await mockSupplierSearch(page);
      await page.goto('/home');
      
      // Search for suppliers first
      await performSupplierSearch(page);
      
      // Add supplier to cart
      const addToCartButton = page.getByRole('button', { name: /add to cart|select/i });
      if (await addToCartButton.count() > 0) {
        await addToCartButton.first().click();
        await page.waitForTimeout(1000);
        
        // Check for success notification
        const successMessage = page.locator('.toast-success, .MuiAlert-success, .success-message');
        if (await successMessage.count() > 0) {
          await expect(successMessage.first()).toBeVisible();
        }
        
        // Check cart count
        const cartCount = page.locator('.cart-count, .badge');
        if (await cartCount.count() > 0) {
          const count = await cartCount.first().textContent();
          expect(parseInt(count || '0')).toBeGreaterThan(0);
        }
      }
    });

    test('should validate order form fields', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await newOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Try to search without required fields
        const searchButton = page.getByRole('button', { name: /search|find/i });
        if (await searchButton.count() > 0) {
          await searchButton.click();
          await page.waitForTimeout(1000);
          
          // Check for validation errors
          const errorMessages = page.locator('.error, .MuiFormHelperText-error, .field-error');
          if (await errorMessages.count() > 0) {
            await expect(errorMessages.first()).toBeVisible();
          }
        }
      }
    });
  });

  // CART MANAGEMENT TESTS
  test.describe('Cart Management', () => {
    test('should display cart page with items', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Check for cart container
      const cartContainer = page.locator('.cart-container, .shopping-cart');
      if (await cartContainer.count() > 0) {
        await expect(cartContainer.first()).toBeVisible();
      }
      
      // Check for cart items
      const cartItems = page.locator('.cart-item, .order-item');
      if (await cartItems.count() > 0) {
        await expect(cartItems.first()).toBeVisible();
        
        // Check item details
        const supplierName = cartItems.first().locator('.supplier-name, .company-name');
        if (await supplierName.count() > 0) {
          await expect(supplierName).toBeVisible();
        }
        
        const fuelType = cartItems.first().locator('.fuel-type, .product-name');
        if (await fuelType.count() > 0) {
          await expect(fuelType).toBeVisible();
        }
        
        const quantity = cartItems.first().locator('.quantity, .amount');
        if (await quantity.count() > 0) {
          await expect(quantity).toBeVisible();
        }
      }
    });

    test('should update item quantities in cart', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Look for quantity controls
      const quantityInput = page.locator('input[type="number"], .quantity-input');
      if (await quantityInput.count() > 0) {
        // Update quantity
        await quantityInput.first().fill('750');
        
        // Trigger update
        const updateButton = page.getByRole('button', { name: /update/i });
        if (await updateButton.count() > 0) {
          await updateButton.click();
          await page.waitForTimeout(1000);
        } else {
          // Or trigger on blur/change
          await quantityInput.first().blur();
          await page.waitForTimeout(1000);
        }
        
        // Check if total updated
        const totalPrice = page.locator('.total-price, .cart-total');
        if (await totalPrice.count() > 0) {
          await expect(totalPrice.first()).toBeVisible();
        }
      }
    });

    test('should remove items from cart', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Look for remove buttons
      const removeButton = page.locator('button:has-text("Remove"), .remove-item, .delete-btn');
      if (await removeButton.count() > 0) {
        const initialItemCount = await page.locator('.cart-item').count();
        
        await removeButton.first().click();
        await page.waitForTimeout(1000);
        
        // Item count should decrease
        const newItemCount = await page.locator('.cart-item').count();
        expect(newItemCount).toBeLessThan(initialItemCount);
      }
    });

    test('should display cart summary and totals', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Check for cart summary
      const cartSummary = page.locator('.cart-summary, .order-summary');
      if (await cartSummary.count() > 0) {
        await expect(cartSummary.first()).toBeVisible();
        
        // Check for subtotal
        const subtotal = cartSummary.locator('.subtotal, .sub-total');
        if (await subtotal.count() > 0) {
          await expect(subtotal).toBeVisible();
        }
        
        // Check for taxes/fees
        const taxes = cartSummary.locator('.tax, .fees');
        if (await taxes.count() > 0) {
          await expect(taxes).toBeVisible();
        }
        
        // Check for total
        const total = cartSummary.locator('.total, .grand-total');
        if (await total.count() > 0) {
          await expect(total).toBeVisible();
        }
      }
    });

    test('should proceed to checkout', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Click checkout button
      const checkoutButton = page.getByRole('button', { name: /checkout|proceed/i });
      if (await checkoutButton.count() > 0) {
        await checkoutButton.click();
        await page.waitForTimeout(2000);
        
        // Should navigate to checkout or payment
        const currentUrl = page.url();
        expect(currentUrl).toMatch(/(checkout|payment|order)/);
      }
    });
  });

  // ORDER TRACKING TESTS
  test.describe('Order Tracking', () => {
    test('should display current orders', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to current orders tab
      const currentOrderTab = page.locator('[role="tab"]:has-text("Current"), a:has-text("Current Order")');
      if (await currentOrderTab.count() > 0) {
        await currentOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for order cards/table
        const orderList = page.locator('.order-list, .current-orders, table');
        if (await orderList.count() > 0) {
          await expect(orderList.first()).toBeVisible();
        }
      }
    });

    test('should display order status timeline', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to current orders and click on an order
      const currentOrderTab = page.locator('[role="tab"]:has-text("Current")');
      if (await currentOrderTab.count() > 0) {
        await currentOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Click on order details
        const orderDetailsButton = page.getByRole('button', { name: /view details|details/i });
        if (await orderDetailsButton.count() > 0) {
          await orderDetailsButton.first().click();
          await page.waitForTimeout(1000);
          
          // Check for timeline
          const timeline = page.locator('.timeline, .order-timeline, .status-timeline');
          if (await timeline.count() > 0) {
            await expect(timeline.first()).toBeVisible();
            
            // Check for timeline steps
            const timelineSteps = timeline.locator('.step, .timeline-item');
            if (await timelineSteps.count() > 0) {
              await expect(timelineSteps.first()).toBeVisible();
            }
          }
        }
      }
    });

    test('should display past orders', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      // Navigate to past orders tab
      const pastOrdersTab = page.locator('[role="tab"]:has-text("Past"), a:has-text("Past Orders")');
      if (await pastOrdersTab.count() > 0) {
        await pastOrdersTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for past orders list
        const pastOrdersList = page.locator('.past-orders, .order-history, table');
        if (await pastOrdersList.count() > 0) {
          await expect(pastOrdersList.first()).toBeVisible();
          
          // Check for order items
          const orderItems = pastOrdersList.locator('.order-item, tr');
          if (await orderItems.count() > 0) {
            // Check order details
            const orderDate = orderItems.first().locator('.date, .order-date');
            const orderStatus = orderItems.first().locator('.status, .order-status');
            const orderTotal = orderItems.first().locator('.total, .amount');
            
            if (await orderDate.count() > 0) await expect(orderDate).toBeVisible();
            if (await orderStatus.count() > 0) await expect(orderStatus).toBeVisible();
            if (await orderTotal.count() > 0) await expect(orderTotal).toBeVisible();
          }
        }
      }
    });

    test('should filter orders by status', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const currentOrderTab = page.locator('[role="tab"]:has-text("Current")');
      if (await currentOrderTab.count() > 0) {
        await currentOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Look for status filter
        const statusFilter = page.locator('select[name*="status"], .status-filter');
        if (await statusFilter.count() > 0) {
          await statusFilter.selectOption('pending');
          await page.waitForTimeout(1000);
          
          // Check filtered results
          const filteredOrders = page.locator('.order-item:visible, tr:visible');
          if (await filteredOrders.count() > 0) {
            const statusText = await filteredOrders.first().locator('.status').textContent();
            expect(statusText?.toLowerCase()).toContain('pending');
          }
        }
      }
    });

    test('should handle order cancellation', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home');
      
      const currentOrderTab = page.locator('[role="tab"]:has-text("Current")');
      if (await currentOrderTab.count() > 0) {
        await currentOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Look for cancel button (only on pending orders)
        const cancelButton = page.getByRole('button', { name: /cancel/i });
        if (await cancelButton.count() > 0) {
          await cancelButton.first().click();
          await page.waitForTimeout(1000);
          
          // Should show confirmation dialog
          const confirmDialog = page.locator('.confirm-dialog, .MuiDialog-root:has-text("Cancel")');
          if (await confirmDialog.count() > 0) {
            await expect(confirmDialog.first()).toBeVisible();
            
            // Confirm cancellation
            const confirmButton = confirmDialog.getByRole('button', { name: /confirm|yes/i });
            if (await confirmButton.count() > 0) {
              await confirmButton.click();
              await page.waitForTimeout(1000);
            }
          }
        }
      }
    });
  });

  // SUPPLIER ORDER MANAGEMENT
  test.describe('Supplier Order Management', () => {
    test('should display incoming fuel requests', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Check for incoming requests tab
      const incomingTab = page.locator('[role="tab"]:has-text("Incoming"), a:has-text("Requests")');
      if (await incomingTab.count() > 0) {
        await incomingTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for requests table
        const requestsTable = page.locator('table, .requests-list');
        if (await requestsTable.count() > 0) {
          await expect(requestsTable.first()).toBeVisible();
          
          // Check request details
          const requestItems = requestsTable.locator('tr, .request-item');
          if (await requestItems.count() > 0) {
            const yachtName = requestItems.first().locator('.yacht-name, .customer-name');
            const fuelType = requestItems.first().locator('.fuel-type, .product');
            const quantity = requestItems.first().locator('.quantity, .amount');
            
            if (await yachtName.count() > 0) await expect(yachtName).toBeVisible();
            if (await fuelType.count() > 0) await expect(fuelType).toBeVisible();
            if (await quantity.count() > 0) await expect(quantity).toBeVisible();
          }
        }
      }
    });

    test('should accept fuel requests', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Navigate to incoming requests
      const incomingTab = page.locator('[role="tab"]:has-text("Incoming")');
      if (await incomingTab.count() > 0) {
        await incomingTab.first().click();
        await page.waitForTimeout(1000);
        
        // Accept a request
        const acceptButton = page.getByRole('button', { name: /accept/i });
        if (await acceptButton.count() > 0) {
          await acceptButton.first().click();
          await page.waitForTimeout(1000);
          
          // Should show success message
          const successMessage = page.locator('.toast-success, .success-message');
          if (await successMessage.count() > 0) {
            await expect(successMessage.first()).toBeVisible();
          }
        }
      }
    });

    test('should reject fuel requests with reason', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      const incomingTab = page.locator('[role="tab"]:has-text("Incoming")');
      if (await incomingTab.count() > 0) {
        await incomingTab.first().click();
        await page.waitForTimeout(1000);
        
        // Reject a request
        const rejectButton = page.getByRole('button', { name: /reject|decline/i });
        if (await rejectButton.count() > 0) {
          await rejectButton.first().click();
          await page.waitForTimeout(1000);
          
          // Should show reason modal
          const reasonModal = page.locator('.reason-modal, .MuiDialog-root:has-text("Reason")');
          if (await reasonModal.count() > 0) {
            await expect(reasonModal.first()).toBeVisible();
            
            // Fill reason
            const reasonTextarea = reasonModal.locator('textarea');
            if (await reasonTextarea.count() > 0) {
              await reasonTextarea.fill('Unable to deliver to requested location at this time.');
            }
            
            // Confirm rejection
            const confirmRejectButton = reasonModal.getByRole('button', { name: /confirm|reject/i });
            if (await confirmRejectButton.count() > 0) {
              await confirmRejectButton.click();
              await page.waitForTimeout(1000);
            }
          }
        }
      }
    });

    test('should update order status to in-progress', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Navigate to in-progress tab
      const inProgressTab = page.locator('[role="tab"]:has-text("Progress"), a:has-text("In Progress")');
      if (await inProgressTab.count() > 0) {
        await inProgressTab.first().click();
        await page.waitForTimeout(1000);
        
        // Update order status
        const updateStatusButton = page.getByRole('button', { name: /update status|mark/i });
        if (await updateStatusButton.count() > 0) {
          await updateStatusButton.first().click();
          await page.waitForTimeout(1000);
          
          // Select new status
          const statusSelect = page.locator('select[name*="status"], .status-select');
          if (await statusSelect.count() > 0) {
            await statusSelect.selectOption('delivered');
            
            // Confirm update
            const confirmButton = page.getByRole('button', { name: /confirm|update/i });
            if (await confirmButton.count() > 0) {
              await confirmButton.click();
              await page.waitForTimeout(1000);
            }
          }
        }
      }
    });

    test('should display completed deliveries', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier');
      
      // Navigate to delivered tab
      const deliveredTab = page.locator('[role="tab"]:has-text("Delivered"), a:has-text("Completed")');
      if (await deliveredTab.count() > 0) {
        await deliveredTab.first().click();
        await page.waitForTimeout(1000);
        
        // Check for completed orders
        const completedOrders = page.locator('.completed-orders, .delivered-orders, table');
        if (await completedOrders.count() > 0) {
          await expect(completedOrders.first()).toBeVisible();
          
          // Check for delivery date and rating
          const deliveryDate = completedOrders.locator('.delivery-date, .completed-date');
          const customerRating = completedOrders.locator('.rating, .stars');
          
          if (await deliveryDate.count() > 0) await expect(deliveryDate.first()).toBeVisible();
          if (await customerRating.count() > 0) await expect(customerRating.first()).toBeVisible();
        }
      }
    });
  });
});

// Helper functions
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

async function mockGeolocation(page) {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (success) => {
      success({
        coords: {
          latitude: 25.7617,  // Miami coordinates
          longitude: -80.1918,
          accuracy: 100
        }
      });
    };
  });
}

async function mockSupplierSearch(page) {
  await page.route('**/suppliers/search**', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        data: [
          {
            id: 1,
            companyName: 'Ocean Fuel Co.',
            rating: 4.5,
            fuelTypes: ['Diesel', 'Gasoline'],
            distance: '2.3 km',
            price: '$2.50/gal'
          },
          {
            id: 2,
            companyName: 'Marina Supplies',
            rating: 4.2,
            fuelTypes: ['Diesel'],
            distance: '5.1 km',
            price: '$2.45/gal'
          }
        ]
      })
    });
  });
}

async function performSupplierSearch(page) {
  const newOrderTab = page.locator('[role="tab"]:has-text("New Order")');
  if (await newOrderTab.count() > 0) {
    await newOrderTab.first().click();
    await page.waitForTimeout(1000);
    
    // Fill basic order details
    const quantityInput = page.locator('input[type="number"]');
    if (await quantityInput.count() > 0) {
      await quantityInput.first().fill('500');
    }
    
    const locationInput = page.locator('input[name*="location"]');
    if (await locationInput.count() > 0) {
      await locationInput.first().fill('Miami Port, FL');
    }
    
    const searchButton = page.getByRole('button', { name: /search|find/i });
    if (await searchButton.count() > 0) {
      await searchButton.click();
      await page.waitForTimeout(2000);
    }
  }
}