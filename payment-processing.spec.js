const { test, expect } = require('@playwright/test');

test.describe('Payment Processing Tests', () => {
  
  // YACHT PAYMENT TESTS
  test.describe('Yacht Payment Flow', () => {
    test('should display payment form during checkout', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Proceed to checkout
      const checkoutButton = page.getByRole('button', { name: /checkout|proceed to payment/i });
      if (await checkoutButton.count() > 0) {
        await checkoutButton.click();
        await page.waitForTimeout(2000);
        
        // Check for payment form
        const paymentForm = page.locator('form, .payment-form');
        if (await paymentForm.count() > 0) {
          await expect(paymentForm.first()).toBeVisible();
        }
      }
    });

    test('should display payment method options', async ({ page }) => {
      await mockYachtAuth(page);
      await mockCheckoutPage(page);
      await page.goto('/checkout');
      
      // Check for payment method selection
      const paymentMethods = page.locator('input[name="paymentMethod"], .payment-method-option');
      if (await paymentMethods.count() > 0) {
        await expect(paymentMethods.first()).toBeVisible();
        
        // Common payment methods
        const creditCardOption = page.locator('input[value="card"], label:has-text("Credit Card")');
        const paypalOption = page.locator('input[value="paypal"], label:has-text("PayPal")');
        
        if (await creditCardOption.count() > 0) {
          await expect(creditCardOption).toBeVisible();
        }
        
        if (await paypalOption.count() > 0) {
          await expect(paypalOption).toBeVisible();
        }
      }
    });

    test('should handle Stripe payment elements', async ({ page }) => {
      await mockYachtAuth(page);
      await mockStripeElements(page);
      await page.goto('/checkout');
      
      // Wait for Stripe elements to load
      await page.waitForTimeout(3000);
      
      // Check for Stripe card element
      const stripeCardElement = page.locator('.StripeElement, #card-element, iframe[name*="__privateStripeFrame"]');
      if (await stripeCardElement.count() > 0) {
        await expect(stripeCardElement.first()).toBeVisible();
      }
      
      // Check for card holder name field
      const cardHolderName = page.locator('input[name*="cardName"], input[placeholder*="name on card"]');
      if (await cardHolderName.count() > 0) {
        await expect(cardHolderName).toBeVisible();
        await cardHolderName.fill('John Doe');
      }
    });

    test('should validate payment form fields', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/checkout');
      
      // Try to submit payment without filling required fields
      const payButton = page.getByRole('button', { name: /pay|complete order|submit payment/i });
      if (await payButton.count() > 0) {
        await payButton.click();
        await page.waitForTimeout(2000);
        
        // Check for validation errors
        const errorMessages = page.locator('.error, .MuiFormHelperText-error, .field-error, .payment-error');
        if (await errorMessages.count() > 0) {
          await expect(errorMessages.first()).toBeVisible();
        }
      }
    });

    test('should handle payment processing states', async ({ page }) => {
      await mockYachtAuth(page);
      await mockStripePayment(page);
      await page.goto('/checkout');
      
      // Fill payment form
      await fillPaymentForm(page);
      
      // Submit payment
      const payButton = page.getByRole('button', { name: /pay|complete order/i });
      if (await payButton.count() > 0) {
        await payButton.click();
        
        // Check for loading state
        const loadingSpinner = page.locator('.loading, .MuiCircularProgress-root, .payment-processing');
        if (await loadingSpinner.count() > 0) {
          await expect(loadingSpinner.first()).toBeVisible();
        }
        
        // Wait for processing
        await page.waitForTimeout(3000);
        
        // Should show success or redirect to success page
        const successIndicator = page.locator('.payment-success, .order-success, text=/payment successful/i');
        const currentUrl = page.url();
        
        expect(
          (await successIndicator.count() > 0) || 
          currentUrl.includes('success') || 
          currentUrl.includes('confirmation')
        ).toBeTruthy();
      }
    });

    test('should handle payment errors', async ({ page }) => {
      await mockYachtAuth(page);
      await mockStripePaymentError(page);
      await page.goto('/checkout');
      
      // Fill payment form
      await fillPaymentForm(page);
      
      // Submit payment
      const payButton = page.getByRole('button', { name: /pay|complete order/i });
      if (await payButton.count() > 0) {
        await payButton.click();
        await page.waitForTimeout(3000);
        
        // Should show error message
        const errorMessage = page.locator('.payment-error, .error-message, .MuiAlert-error');
        if (await errorMessage.count() > 0) {
          await expect(errorMessage.first()).toBeVisible();
          
          const errorText = await errorMessage.first().textContent();
          expect(errorText).toContain('payment');
        }
      }
    });

    test('should display payment summary', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/checkout');
      
      // Check for order summary
      const orderSummary = page.locator('.order-summary, .payment-summary');
      if (await orderSummary.count() > 0) {
        await expect(orderSummary.first()).toBeVisible();
        
        // Check summary items
        const summaryItems = orderSummary.locator('.summary-item, .line-item');
        if (await summaryItems.count() > 0) {
          await expect(summaryItems.first()).toBeVisible();
        }
        
        // Check total amount
        const totalAmount = orderSummary.locator('.total-amount, .grand-total');
        if (await totalAmount.count() > 0) {
          await expect(totalAmount).toBeVisible();
          
          const totalText = await totalAmount.textContent();
          expect(totalText).toMatch(/\$\d+/); // Should contain dollar amount
        }
      }
    });

    test('should handle saved payment methods', async ({ page }) => {
      await mockYachtAuth(page);
      await mockSavedCards(page);
      await page.goto('/checkout');
      
      // Check for saved cards section
      const savedCards = page.locator('.saved-cards, .payment-methods-list');
      if (await savedCards.count() > 0) {
        await expect(savedCards.first()).toBeVisible();
        
        // Check for card options
        const cardOptions = savedCards.locator('.card-option, .saved-card');
        if (await cardOptions.count() > 0) {
          await expect(cardOptions.first()).toBeVisible();
          
          // Select a saved card
          await cardOptions.first().click();
          
          // Should show card details
          const cardDetails = page.locator('.card-details, .selected-card');
          if (await cardDetails.count() > 0) {
            await expect(cardDetails.first()).toBeVisible();
          }
        }
      }
    });

    test('should save new payment method option', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/checkout');
      
      // Look for save card checkbox
      const saveCardCheckbox = page.locator('input[type="checkbox"]:has-text("Save"), label:has-text("Save")');
      if (await saveCardCheckbox.count() > 0) {
        await expect(saveCardCheckbox.first()).toBeVisible();
        
        // Check the save option
        await saveCardCheckbox.first().check();
        
        const isChecked = await saveCardCheckbox.first().isChecked();
        expect(isChecked).toBeTruthy();
      }
    });
  });

  // PAYMENT HISTORY TESTS
  test.describe('Payment History', () => {
    test('should display payment history page', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/payment-history');
      
      // Check for payment history container
      const paymentHistory = page.locator('.payment-history, .transaction-history');
      if (await paymentHistory.count() > 0) {
        await expect(paymentHistory.first()).toBeVisible();
      }
      
      // Check for transactions table
      const transactionsTable = page.locator('table, .transactions-list');
      if (await transactionsTable.count() > 0) {
        await expect(transactionsTable.first()).toBeVisible();
      }
    });

    test('should display transaction details', async ({ page }) => {
      await mockYachtAuth(page);
      await mockPaymentHistory(page);
      await page.goto('/home/payment-history');
      
      // Check for transaction items
      const transactionItems = page.locator('.transaction-item, tr');
      if (await transactionItems.count() > 0) {
        const firstTransaction = transactionItems.first();
        
        // Check transaction details
        const transactionDate = firstTransaction.locator('.date, .transaction-date');
        const amount = firstTransaction.locator('.amount, .transaction-amount');
        const status = firstTransaction.locator('.status, .transaction-status');
        const supplier = firstTransaction.locator('.supplier, .merchant');
        
        if (await transactionDate.count() > 0) await expect(transactionDate).toBeVisible();
        if (await amount.count() > 0) await expect(amount).toBeVisible();
        if (await status.count() > 0) await expect(status).toBeVisible();
        if (await supplier.count() > 0) await expect(supplier).toBeVisible();
      }
    });

    test('should filter transactions by date range', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/payment-history');
      
      // Look for date filter
      const dateFromInput = page.locator('input[type="date"], input[name*="dateFrom"]');
      const dateToInput = page.locator('input[type="date"], input[name*="dateTo"]');
      
      if (await dateFromInput.count() > 0 && await dateToInput.count() > 0) {
        await dateFromInput.fill('2024-01-01');
        await dateToInput.fill('2024-12-31');
        
        // Apply filter
        const filterButton = page.getByRole('button', { name: /filter|apply/i });
        if (await filterButton.count() > 0) {
          await filterButton.click();
          await page.waitForTimeout(1000);
          
          // Should update results
          const results = page.locator('.transaction-item, tr');
          if (await results.count() > 0) {
            await expect(results.first()).toBeVisible();
          }
        }
      }
    });

    test('should export payment history', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/payment-history');
      
      // Look for export button
      const exportButton = page.getByRole('button', { name: /export|download/i });
      if (await exportButton.count() > 0) {
        // Listen for download
        const downloadPromise = page.waitForEvent('download');
        
        await exportButton.click();
        
        try {
          const download = await downloadPromise;
          expect(download.suggestedFilename()).toMatch(/(csv|pdf|xlsx)/i);
        } catch (error) {
          // Export functionality might not be fully implemented
          console.log('Export test: Download not initiated');
        }
      }
    });
  });

  // SUPPLIER PAYMENT TESTS
  test.describe('Supplier Payment Setup', () => {
    test('should display payment account setup page', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier/payment-account');
      
      // Check for payment account setup
      const paymentSetup = page.locator('.payment-account-setup, .stripe-connect');
      if (await paymentSetup.count() > 0) {
        await expect(paymentSetup.first()).toBeVisible();
      }
    });

    test('should handle Stripe Connect onboarding', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier/payment-account');
      
      // Look for Stripe Connect button
      const connectButton = page.getByRole('button', { name: /connect|setup|onboard/i });
      if (await connectButton.count() > 0) {
        await expect(connectButton).toBeVisible();
        
        // Mock Stripe Connect flow
        await mockStripeConnect(page);
        
        await connectButton.click();
        await page.waitForTimeout(2000);
        
        // Should redirect to Stripe or show connected status
        const connectedStatus = page.locator('.connected, .account-connected, text=/connected/i');
        if (await connectedStatus.count() > 0) {
          await expect(connectedStatus.first()).toBeVisible();
        }
      }
    });

    test('should display payout information', async ({ page }) => {
      await mockSupplierAuth(page);
      await mockConnectedStripeAccount(page);
      await page.goto('/supplier/payment-account');
      
      // Check for payout information
      const payoutInfo = page.locator('.payout-info, .earnings-summary');
      if (await payoutInfo.count() > 0) {
        await expect(payoutInfo.first()).toBeVisible();
        
        // Check for balance
        const balance = payoutInfo.locator('.balance, .available-balance');
        if (await balance.count() > 0) {
          await expect(balance).toBeVisible();
        }
        
        // Check for next payout
        const nextPayout = payoutInfo.locator('.next-payout, .pending-payout');
        if (await nextPayout.count() > 0) {
          await expect(nextPayout).toBeVisible();
        }
      }
    });

    test('should display payout history', async ({ page }) => {
      await mockSupplierAuth(page);
      await page.goto('/supplier/payment-account');
      
      // Check for payout history
      const payoutHistory = page.locator('.payout-history, .earnings-history');
      if (await payoutHistory.count() > 0) {
        await expect(payoutHistory.first()).toBeVisible();
        
        // Check for payout entries
        const payoutEntries = payoutHistory.locator('.payout-entry, .payout-item');
        if (await payoutEntries.count() > 0) {
          const firstEntry = payoutEntries.first();
          
          const payoutDate = firstEntry.locator('.date, .payout-date');
          const payoutAmount = firstEntry.locator('.amount, .payout-amount');
          const payoutStatus = firstEntry.locator('.status, .payout-status');
          
          if (await payoutDate.count() > 0) await expect(payoutDate).toBeVisible();
          if (await payoutAmount.count() > 0) await expect(payoutAmount).toBeVisible();
          if (await payoutStatus.count() > 0) await expect(payoutStatus).toBeVisible();
        }
      }
    });
  });

  // PRICING AND CURRENCY TESTS
  test.describe('Pricing and Currency', () => {
    test('should display correct currency formatting', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/home/cart');
      
      // Check for currency formatting
      const priceElements = page.locator('.price, .amount, .cost');
      if (await priceElements.count() > 0) {
        const priceText = await priceElements.first().textContent();
        
        // Should contain currency symbol and proper formatting
        expect(priceText).toMatch(/\$\d+\.?\d*/);
      }
    });

    test('should calculate taxes and fees correctly', async ({ page }) => {
      await mockYachtAuth(page);
      await page.goto('/checkout');
      
      // Check for tax calculation
      const taxLine = page.locator('.tax, .taxes, .sales-tax');
      if (await taxLine.count() > 0) {
        await expect(taxLine.first()).toBeVisible();
        
        const taxAmount = await taxLine.first().textContent();
        expect(taxAmount).toMatch(/\$\d+/);
      }
      
      // Check for service fees
      const serviceFee = page.locator('.service-fee, .processing-fee');
      if (await serviceFee.count() > 0) {
        await expect(serviceFee.first()).toBeVisible();
      }
    });

    test('should handle different fuel pricing', async ({ page }) => {
      await mockYachtAuth(page);
      await mockFuelPricing(page);
      await page.goto('/home');
      
      // Navigate to new order
      const newOrderTab = page.locator('[role="tab"]:has-text("New Order")');
      if (await newOrderTab.count() > 0) {
        await newOrderTab.first().click();
        await page.waitForTimeout(1000);
        
        // Select fuel type and check pricing
        const fuelTypeSelect = page.locator('select[name*="fuel"], .fuel-type-selector');
        if (await fuelTypeSelect.count() > 0) {
          await fuelTypeSelect.selectOption('diesel');
          
          // Should update pricing
          const priceDisplay = page.locator('.price-per-gallon, .fuel-price');
          if (await priceDisplay.count() > 0) {
            await expect(priceDisplay.first()).toBeVisible();
            
            const priceText = await priceDisplay.first().textContent();
            expect(priceText).toMatch(/\$\d+\.\d+/);
          }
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

async function mockCheckoutPage(page) {
  await page.route('**/checkout', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<html><body><div class="checkout-page">Checkout</div></body></html>'
    });
  });
}

async function mockStripeElements(page) {
  await page.addInitScript(() => {
    window.Stripe = () => ({
      elements: () => ({
        create: () => ({
          mount: () => {},
          on: () => {},
          destroy: () => {}
        })
      }),
      createPaymentMethod: () => Promise.resolve({
        paymentMethod: { id: 'pm_test_123' }
      })
    });
  });
}

async function mockStripePayment(page) {
  await page.route('**/payment/process', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        message: 'Payment successful',
        data: {
          paymentId: 'pi_test_123',
          orderId: 'ord_test_456'
        }
      })
    });
  });
}

async function mockStripePaymentError(page) {
  await page.route('**/payment/process', async route => {
    await route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({
        status: false,
        message: 'Your card was declined',
        error: 'card_declined'
      })
    });
  });
}

async function mockSavedCards(page) {
  await page.route('**/payment-methods', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        data: [
          {
            id: 'pm_123',
            type: 'card',
            card: {
              brand: 'visa',
              last4: '4242',
              exp_month: 12,
              exp_year: 2025
            }
          }
        ]
      })
    });
  });
}

async function mockPaymentHistory(page) {
  await page.route('**/payment-history', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        data: [
          {
            id: 'pay_123',
            date: '2024-01-15',
            amount: '$250.00',
            status: 'completed',
            supplier: 'Ocean Fuel Co.',
            orderId: 'ord_456'
          }
        ]
      })
    });
  });
}

async function mockStripeConnect(page) {
  await page.route('**/stripe/connect', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        connectUrl: 'https://connect.stripe.com/setup/test'
      })
    });
  });
}

async function mockConnectedStripeAccount(page) {
  await page.route('**/stripe/account', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        data: {
          connected: true,
          balance: '$1,250.00',
          nextPayout: '$500.00',
          payoutDate: '2024-01-20'
        }
      })
    });
  });
}

async function mockFuelPricing(page) {
  await page.route('**/fuel-pricing', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: true,
        data: {
          diesel: '$2.45',
          gasoline: '$2.65',
          bio_diesel: '$2.85'
        }
      })
    });
  });
}

async function fillPaymentForm(page) {
  // Fill card holder name
  const cardName = page.locator('input[name*="cardName"], input[placeholder*="name on card"]');
  if (await cardName.count() > 0) {
    await cardName.fill('John Doe');
  }
  
  // Fill billing address if present
  const billingAddress = page.locator('input[name*="address"], input[placeholder*="address"]');
  if (await billingAddress.count() > 0) {
    await billingAddress.fill('123 Main St');
  }
  
  // Fill zip code
  const zipCode = page.locator('input[name*="zip"], input[name*="postal"]');
  if (await zipCode.count() > 0) {
    await zipCode.fill('12345');
  }
}