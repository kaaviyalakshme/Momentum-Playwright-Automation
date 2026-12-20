/**
 * Module : Automate
 * File   : integrations.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_064  (1 test)
 * Pages  : pages/Automate/IntegrationsPage.ts, pages/Automate/RulesPage.ts
 * Data   : test-data/Automate/integrationsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/integrations.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { RulesPage } from '../../pages/Automate/RulesPage';
import { IntegrationsPage } from '../../pages/Automate/IntegrationsPage';
import { newConnector } from '../../test-data/Automate/integrationsData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new IntegrationsPage(page).openDashboard();
});

// ---------- ADD CONNECTOR ----------

test('TC_064 - Add a new connector', async ({ page }) => {
  const rulesPage = new RulesPage(page); // has the steps shared by all Automate tabs
  const integrationsPage = new IntegrationsPage(page);

  // 1. Go to Automate, open the Integrations tab and click Add Connector
  await rulesPage.open();
  await integrationsPage.openTab();
  await integrationsPage.clickAddConnector();

  // 2. Fill the sample data
  await integrationsPage.fillConnector(newConnector.platform, newConnector.url, newConnector.event);

  // 3. Connect
  await integrationsPage.clickConnect();
  await expect(rulesPage.popup()).toBeHidden(); // The pop-up closes

  // 4. Check that the new connector is in the list
  await expect(rulesPage.text(newConnector.url)).toBeVisible();
});
