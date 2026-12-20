/**
 * Module : Automate
 * File   : workflows.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_067  (1 test)
 * Pages  : pages/Automate/RulesPage.ts, pages/Automate/WorkflowsPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Automate/workflowsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/workflows.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { RulesPage } from '../../pages/Automate/RulesPage';
import { WorkflowsPage } from '../../pages/Automate/WorkflowsPage';
import { newBlueprint } from '../../test-data/Automate/workflowsData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new WorkflowsPage(page).openDashboard();
});

// ---------- CREATE BLUEPRINT ----------

test('TC_067 - Create a new workflow blueprint', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const rulesPage = new RulesPage(page); // has the steps shared by all Automate tabs
  const workflowsPage = new WorkflowsPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Automate, open the Workflows tab and select the project
  await rulesPage.open();
  await workflowsPage.openTab();
  await rulesPage.selectProject(projectCode);
  await expect(rulesPage.projectDropdown()).toHaveValue(new RegExp(projectCode)); // Our project is selected

  // 3. Click New Blueprint, give the name and description
  await workflowsPage.clickNewBlueprint();
  await workflowsPage.fillDetails(newBlueprint.name, newBlueprint.description);

  // 4. Click the statuses in order, and check the number of each one (1. To Do, 2. In Progress...)
  let number = 1;
  for (const status of newBlueprint.statuses) {
    await workflowsPage.clickStatus(status);
    await expect(workflowsPage.popupText(`${number}. ${status}`)).toBeVisible();
    number++;
  }

  // 5. Create the blueprint
  await workflowsPage.clickCreate();
  await expect(rulesPage.popup()).toBeHidden(); // The pop-up closes

  // 6. Search for the blueprint and check that it was created
  await rulesPage.search(newBlueprint.name);
  await expect(rulesPage.text(newBlueprint.name, true)).toBeVisible();
});
