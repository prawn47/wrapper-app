import { test } from '@playwright/test';

const RUN_E2E = process.env.RUN_E2E === 'true';

test.describe('Stripe integration', () => {
  test.skip(!RUN_E2E, 'Enable RUN_E2E=true to execute Stripe checkout flow with mocked webhooks.');

  test('launches checkout session', async ({ page }) => {
    await page.goto('/auth/signin');
  });
});
