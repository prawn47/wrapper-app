import { test } from '@playwright/test';

const RUN_E2E = process.env.RUN_E2E === 'true';

test.describe('Auth flows', () => {
  test.skip(!RUN_E2E, 'Enable RUN_E2E=true to execute auth flow tests with a running dev server.');

  test('credentials sign up and login', async ({ page }) => {
    await page.goto('/auth/signup');
    // Implementation placeholder – requires seeded email pipeline.
  });
});
