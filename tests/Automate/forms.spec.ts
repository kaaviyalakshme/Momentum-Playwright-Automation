/**
 * Module : Automate
 * File   : forms.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_063  (1 test)
 * Pages  : pages/Automate/FormsPage.ts, pages/Automate/RulesPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Automate/formsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/forms.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { RulesPage } from '../../pages/Automate/RulesPage';
import { FormsPage } from '../../pages/Automate/FormsPage';
import { newForm, field1, field2 } from '../../test-data/Automate/formsData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new FormsPage(page).openDashboard();
});

// ---------- CREATE FORM ----------

test('TC_063 - Create a new form with 2 fields', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const rulesPage = new RulesPage(page); // has the steps shared by all Automate tabs
  const formsPage = new FormsPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Automate, open the Forms tab and click New Form
  await rulesPage.open();
  await formsPage.openTab();
  await formsPage.clickNewForm();

  // 3. Give the title and description, and select the target project
  await formsPage.fillDetails(newForm.title, newForm.description);
  await formsPage.selectTargetProject(projectCode);

  // 4. Fill the 2 form fields
  await formsPage.fillField(1, field1);
  await formsPage.fillField(2, field2);

  // 5. Create the form
  await formsPage.clickCreate();
  await expect(rulesPage.popup()).toBeHidden(); // The pop-up closes

  // 6. Search for the form and check that it was created
  await rulesPage.search(newForm.title);
  await expect(rulesPage.text(newForm.title, true)).toBeVisible();
});
