import { test, expect } from '@playwright/test';

test.describe('Funeral Cases Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test('should display funeral cases list', async ({ page }) => {
    await page.goto('/funeral-cases');
    
    // Should show funeral cases page
    await expect(page.locator('h1')).toContainText('Funeral Cases');
  });

  test('should create a new funeral case', async ({ page }) => {
    await page.goto('/funeral-cases');
    
    // Click add case button
    await page.click('text=New Case');
    
    // Select deceased type
    await page.selectOption('[name="deceasedType"]', 'MEMBER');
    
    // Select deceased member
    await page.click('[data-testid="select-deceased"]');
    await page.click('[data-testid="member-option"]').first();
    
    // Select beneficiary
    await page.click('[data-testid="select-beneficiary"]');
    await page.click('[data-testid="beneficiary-option"]').first();
    
    // Set incident date
    await page.fill('[name="incidentDate"]', '2024-01-15');
    
    // Add description
    await page.fill('[name="description"]', 'Test funeral case');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Should show success message
    await expect(page.locator('text=Case created successfully')).toBeVisible();
  });

  test('should disburse funds', async ({ page }) => {
    await page.goto('/funeral-cases');
    
    // Click on first case
    await page.click('table tbody tr').first();
    
    // Wait for case details page
    await expect(page).toHaveURL(/.*case-details/);
    
    // Click disburse button
    await page.click('text=Disburse');
    
    // Fill disbursement form
    await page.fill('[name="amount"]', '5000');
    await page.fill('[name="description"]', 'Initial disbursement');
    await page.selectOption('[name="paymentMethod"]', 'cash');
    
    // Submit disbursement
    await page.click('button[type="submit"]');
    
    // Should show success message
    await expect(page.locator('text=Disbursement successful')).toBeVisible();
  });

  test('should filter cases by status', async ({ page }) => {
    await page.goto('/funeral-cases');
    
    // Click on status filter
    await page.click('text=Open');
    
    // Should show filtered results
    await page.waitForTimeout(500);
    
    // Results should be visible
    await expect(page.locator('table, [data-testid="cases-list"]')).toBeVisible();
  });
});
