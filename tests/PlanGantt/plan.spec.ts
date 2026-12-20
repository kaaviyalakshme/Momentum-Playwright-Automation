/**
 * Module : Plan & Gantt
 * File   : plan.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_059  (1 test)
 * Pages  : pages/PlanGantt/PlanPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/PlanGantt/planData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/PlanGantt/plan.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { PlanPage } from '../../pages/PlanGantt/PlanPage';
import { newPhase } from '../../test-data/PlanGantt/planData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new PlanPage(page).openDashboard();
});

// ---------- ADD PHASE ----------

test('TC_059 - Add a new phase to the project', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const planPage = new PlanPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Plan & Gantt and select the project
  await planPage.open();
  await planPage.selectProject(projectCode);
  await expect(planPage.projectDropdown()).toContainText(projectCode); // Our project is selected

  // 3. Click Add Phase and fill all the fields
  await planPage.clickAddPhase();
  await planPage.fillPhase(newPhase);

  // 4. Create the phase
  await planPage.clickCreate();

  // 5. Check that the phase was created
  await expect(planPage.popup()).toBeHidden(); // The pop-up closes
  await expect(planPage.firstText(newPhase.name, true)).toBeVisible(); // The new phase is shown
});
