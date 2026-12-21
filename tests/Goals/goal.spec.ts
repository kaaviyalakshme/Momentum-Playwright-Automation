/**
 * Module : Goals
 * File   : goal.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_027  (1 test)
 * Pages  : pages/Goals/GoalPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Goals/goalData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Goals/goal.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { GoalPage } from '../../pages/Goals/GoalPage';
import { newObjective } from '../../test-data/Goals/goalData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new GoalPage(page).openDashboard();
});

// ---------- CREATE OBJECTIVE ----------

test('TC_027 - Create a new objective with all the fields', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const goalPage = new GoalPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Goals and click New Objective
  await goalPage.openNewObjective();

  // 3. Fill all the fields
  await goalPage.fillObjective(newObjective, projectCode);

  // 4. Create the objective
  await goalPage.clickCreate();

  // 5. Check that the objective was created
  await expect(goalPage.popup()).toBeHidden(); // The pop-up closes
  await expect(goalPage.firstText(newObjective.title, true)).toBeVisible(); // The new objective is shown
});
