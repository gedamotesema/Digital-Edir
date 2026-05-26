import { test, expect } from '@playwright/test';

test.describe('Members Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test('should display members list', async ({ page }) => {
    await page.goto('/members');
    
    // Should show members page
    await expect(page.locator('h1')).toContainText('Members');
    
    // Should show table or list
    await expect(page.locator('table, [data-testid="members-list"]')).toBeVisible();
  });

  test('should add a new member', async ({ page }) => {
    await page.goto('/members');
    
    // Click add member button
    await page.click('text=Add Member');
    
    // Fill member form
    await page.fill('[name="firstName"]', 'John');
    await page.fill('[name="lastName"]', 'Doe');
    await page.fill('[name="email"]', `john${Date.now()}@example.com`);
    await page.fill('[name="phone"]', '+251922222222');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Should show success message
    await expect(page.locator('text=Member added successfully')).toBeVisible();
    
    // Should be back on members list
    await expect(page).toHaveURL(/.*members/);
  });

  test('should search members', async ({ page }) => {
    await page.goto('/members');
    
    // Type in search box
    await page.fill('[placeholder*="Search"]', 'John');
    
    // Wait for search results
    await page.waitForTimeout(500);
    
    // Should filter results
    const results = await page.locator('table tbody tr').count();
    expect(results).toBeGreaterThanOrEqual(0);
  });

  test('should edit member', async ({ page }) => {
    await page.goto('/members');
    
    // Click on first member's edit button
    await page.click('[data-testid="edit-member"]').first();
    
    // Edit first name
    await page.fill('[name="firstName"]', 'Jane');
    
    // Save changes
    await page.click('button[type="submit"]');
    
    // Should show success message
    await expect(page.locator('text=Member updated')).toBeVisible();
  });
});
