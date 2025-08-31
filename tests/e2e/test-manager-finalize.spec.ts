import { test, expect } from '@playwright/test';

test('manager first login → onboarding → finalize → schedule/manage', async ({ page }) => {
  test.slow();
  // Precondition: a test account should be available or use a seeded environment.
  // Navigate to root and trigger auth flow (assumes already logged in for staging)
  await page.goto('/');

  // If redirected to onboarding, fill optional store name and submit
  if (page.url().includes('/onboarding/store')) {
    const input = page.locator('input[placeholder*="store"]');
    if (await input.count()) {
      await input.first().fill('E2E Test Store');
    }
    await page.getByRole('button', { name: '시작하기' }).click();
  }

  // Expect to land on schedule/manage
  await page.waitForURL('**/schedule/manage', { timeout: 30000 });
  await expect(page).toHaveURL(/\/schedule\/manage/);
});


