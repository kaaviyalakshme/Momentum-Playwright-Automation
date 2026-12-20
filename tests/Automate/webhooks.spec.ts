/**
 * Module : Automate
 * File   : webhooks.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_066  (1 test)
 * Pages  : pages/Automate/RulesPage.ts, pages/Automate/WebhooksPage.ts
 * Data   : test-data/Automate/webhooksData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/webhooks.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { RulesPage } from '../../pages/Automate/RulesPage';
import { WebhooksPage } from '../../pages/Automate/WebhooksPage';
import { newWebhook } from '../../test-data/Automate/webhooksData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new WebhooksPage(page).openDashboard();
});

// ---------- REGISTER WEBHOOK ----------

test('TC_066 - Register a new webhook', async ({ page }) => {
  const rulesPage = new RulesPage(page); // has the steps shared by all Automate tabs
  const webhooksPage = new WebhooksPage(page);

  // 1. Go to Automate, open the Webhooks tab and click Register Webhook
  await rulesPage.open();
  await webhooksPage.openTab();
  await webhooksPage.clickRegisterWebhook();

  // 2. Fill the sample data
  await webhooksPage.fillWebhook(newWebhook.url, newWebhook.secretKey, newWebhook.events);

  // 3. Register
  await webhooksPage.clickSave();
  await expect(rulesPage.popup()).toBeHidden(); // The pop-up closes

  // 4. Check that the new webhook is in the list
  await expect(rulesPage.text(newWebhook.url)).toBeVisible();
});
