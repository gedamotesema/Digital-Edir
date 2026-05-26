// Placeholder for Playwright E2E tests
// Run with: npx playwright test

import { test, expect } from '@playwright/test';

test('placeholder test', async ({ page }) => {
  // TODO: Add E2E tests
  await page.goto('http://localhost:5173');
  await expect(page).toHaveTitle(/Edir/);
});
