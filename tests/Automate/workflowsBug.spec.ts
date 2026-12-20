/**
 * Module : Automate
 * File   : workflowsBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_068, TC_070, TC_071  (3 tests)
 * Pages  : pages/Automate/WorkflowsPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Automate/workflowsData.ts, test-data/Tasks/taskData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Automate/workflowsBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { WorkflowsPage } from '../../pages/Automate/WorkflowsPage';
import { bugBlueprint } from '../../test-data/Automate/workflowsData';
import { detailTask } from '../../test-data/Tasks/taskData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new WorkflowsPage(page).openDashboard();
});

// ---------- Bug-016: BLUEPRINT ORDER IS FOLLOWED ----------

test('TC_068 - Task status follows the active blueprint (no skipping a stage)', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const workflowsPage = new WorkflowsPage(page);
  const blueprint = bugBlueprint('016'); // To Do -> In Progress -> In Review -> Done

  // 1. Create an active blueprint for the latest project
  const projectCode = await taskPage.getLatestProjectCode();
  await workflowsPage.createBlueprint(projectCode, blueprint);

  // 2. Create a task in that project and open it (status: To Do)
  await taskPage.createAndOpenTask(detailTask('016'));

  // 3. A valid step: To Do -> In Progress (should be allowed)
  const afterValidStep = await taskPage.tryStatus('In Progress');
  expect(afterValidStep, 'To Do -> In Progress follows the blueprint, so it should be allowed').toMatch(/in progress/i);

  // 4. Skip a stage: In Progress -> Done (In Review is skipped, so it should be stopped)
  const afterSkip = await taskPage.tryStatus('Done');
  const skipped = /done/i.test(afterSkip);
  if (skipped) {
    reportBug('Bug-016: The task moved from In Progress to Done, skipping In Review in the active blueprint');
  }
  expect(skipped, 'Bug-016: The task moved from In Progress to Done, skipping In Review in the active blueprint').toBe(false);
});

// ---------- Bug-366: TO DO -> DONE IS STOPPED ----------

test('TC_070 - Active workflow stops moving a task from To Do straight to Done', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const workflowsPage = new WorkflowsPage(page);
  const blueprint = bugBlueprint('366'); // To Do -> In Progress -> In Review -> Done

  // 1. Create an active blueprint for the latest project
  const projectCode = await taskPage.getLatestProjectCode();
  await workflowsPage.createBlueprint(projectCode, blueprint);

  // 2. Create a task in that project and open it (status: To Do)
  await taskPage.createAndOpenTask(detailTask('366'));

  // 3. Try To Do -> Done
  const after = await taskPage.tryStatus('Done');

  // 4. Expected: stopped (or sent for approval), so the status is not Done
  const movedToDone = /done/i.test(after);
  if (movedToDone) {
    reportBug('Bug-366: The task moved from To Do straight to Done, which the active workflow does not allow');
  }
  expect(movedToDone, 'Bug-366: The task moved from To Do straight to Done, which the active workflow does not allow').toBe(false);
});

// ---------- Bug-367: NEW BLUEPRINT IS NOT ACTIVE BY ITSELF ----------

test('TC_071 - A new blueprint is not made active by itself', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const workflowsPage = new WorkflowsPage(page);
  const blueprint = bugBlueprint('367');

  // 1. Create a blueprint
  const projectCode = await taskPage.getLatestProjectCode();
  await workflowsPage.createBlueprint(projectCode, blueprint);

  // 2. Find it in the list and read its Active switch
  await expect(workflowsPage.textInMain(blueprint.name, true)).toBeVisible();
  const active = await workflowsPage.activeSwitchOf(blueprint.name).isChecked();

  // 3. Expected: it is not active until someone turns it on
  if (active) {
    reportBug(`Bug-367: The new blueprint "${blueprint.name}" was made active by itself, without asking`);
  }
  expect(active, `Bug-367: The new blueprint "${blueprint.name}" was made active by itself, without asking`).toBe(false);
});
