/**
 * Module : Automate
 * File   : rules.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_065  (1 test)
 * Pages  : pages/Automate/RulesPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Automate/rulesData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/rules.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { RulesPage } from '../../pages/Automate/RulesPage';
import { newRule } from '../../test-data/Automate/rulesData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new RulesPage(page).openDashboard();
});

// ---------- CREATE RULE ----------

test('TC_065 - Create a new rule with conditions', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const rulesPage = new RulesPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Automate and select the project
  await rulesPage.open();
  await rulesPage.selectProject(projectCode);
  await expect(rulesPage.projectDropdown()).toHaveValue(new RegExp(projectCode)); // Our project is selected

  // 3. Click New Rule, give the name and select the conditions
  await rulesPage.clickNewRule();
  await rulesPage.fillRule(newRule);

  // 4. Create the rule
  await rulesPage.clickCreate();
  await expect(rulesPage.popup()).toBeHidden(); // The pop-up closes

  // 5. Search for the rule and check that it was created for our project only
  await rulesPage.search(newRule.name);
  await expect(rulesPage.text(newRule.name, true)).toBeVisible();
  await expect(rulesPage.text('Project-scoped')).toBeVisible();
});
