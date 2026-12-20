/**
 * Module : Automate
 * File   : rulesBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_069, TC_072  (2 tests)
 * Pages  : pages/Automate/RulesPage.ts
 * Data   : test-data/Automate/rulesData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/rulesBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { RulesPage } from '../../pages/Automate/RulesPage';
import { searchRuleName } from '../../test-data/Automate/rulesData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new RulesPage(page).openDashboard();
});

// ---------- Bug-360: SEARCH WITH SPACES IN FRONT ----------

test('TC_069 - Rules search ignores spaces in front of the text', async ({ page }) => {
  const rulesPage = new RulesPage(page);
  const rule = rulesPage.textInMain(searchRuleName, true);

  // 1. Search without spaces: the rule is found
  await rulesPage.openPage();
  await rulesPage.search(searchRuleName);
  await expect(rule, `The rule "${searchRuleName}" should exist for this test`).toBeVisible();

  // 2. Search again with 3 spaces in front
  await rulesPage.search(`   ${searchRuleName}`);
  await rulesPage.wait(2);

  // 3. Expected: the rule is still found
  const found = await rule.isVisible();
  if (!found) {
    reportBug(`Bug-360: Searching "   ${searchRuleName}" (with spaces in front) finds nothing`);
  }
  expect(found, `Bug-360: Searching "   ${searchRuleName}" (with spaces in front) finds nothing`).toBe(true);
});

// ---------- Bug-404: RUN LOG REFRESH ----------

test('TC_072 - Run Log has one Refresh button and shows the last updated time', async ({ page }) => {
  const rulesPage = new RulesPage(page);

  // 1. Open Automate > Run Log
  await rulesPage.openRunLog();

  // 2. Count the refresh buttons and look for a "last updated" time
  const refreshButtons = await rulesPage.refreshButtonCount();
  const showsUpdatedTime = await rulesPage.showsUpdatedTime();

  // 3. Expected: only 1 refresh button, and the last updated time is shown
  if (refreshButtons > 1) reportBug(`Bug-404: Run Log has ${refreshButtons} refresh buttons that do the same thing`);
  if (!showsUpdatedTime) reportBug('Bug-404: Run Log does not show when it was last updated');
  expect.soft(refreshButtons, `Bug-404: Run Log has ${refreshButtons} refresh buttons that do the same thing`).toBe(1);
  expect.soft(showsUpdatedTime, 'Bug-404: Run Log does not show when it was last updated').toBe(true);
});
