/**
 * Module : Plan & Gantt
 * File   : planBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_060  (1 test)
 * Pages  : pages/PlanGantt/PlanPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/PlanGantt/planData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/PlanGantt/planBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { PlanPage } from '../../pages/PlanGantt/PlanPage';
import { undatedTaskName } from '../../test-data/PlanGantt/planData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new PlanPage(page).openDashboard();
});

// ---------- Bug-322: CRITICAL PATH ----------

test('TC_060 - A task with no dates is not marked as critical path (CPM)', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const planPage = new PlanPage(page);

  // 1. Create a task with no dates and no dependencies
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, undatedTaskName);

  // 2. Open Plan & Gantt for that project
  await planPage.open();
  await planPage.selectProject(projectCode);
  await expect(planPage.taskLink(undatedTaskName)).toBeVisible();

  // 3. Expected: no "CPM" badge, because the task has no dates or dependencies
  const markedCpm = await planPage.cpmBadgeOf(undatedTaskName).count() > 0;
  if (markedCpm) {
    reportBug(`Bug-322: "${undatedTaskName}" has no dates or dependencies, but it is marked CPM (critical path)`);
  }
  expect(markedCpm, `Bug-322: "${undatedTaskName}" has no dates or dependencies, but it is marked CPM (critical path)`).toBe(false);
});
