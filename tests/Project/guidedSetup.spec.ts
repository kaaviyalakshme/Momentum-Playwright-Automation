/**
 * Module : Projects
 * File   : guidedSetup.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_009  (1 test)
 * Pages  : pages/Project/GuidedSetup.ts, pages/Project/ProjectPage.ts
 * Data   : test-data/Project/guidedSetupData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Project/guidedSetup.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { ProjectPage } from '../../pages/Project/ProjectPage';
import { GuidedSetup } from '../../pages/Project/GuidedSetup';
import { guidedProject, guidedMilestone, guidedTask } from '../../test-data/Project/guidedSetupData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new ProjectPage(page).openDashboard();
});

// ---------- GUIDED SETUP ----------

test('TC_009 - Create a project with guided setup', async ({ page }) => {
  const guidedSetup = new GuidedSetup(page);
  const projectPage = new ProjectPage(page);

  // 1. Go to Projects and click Guided setup
  await guidedSetup.open();

  // 2. Project: fill the details and click Next
  await guidedSetup.fillProject(guidedProject);
  await guidedSetup.clickNext();

  // 3. Structure: add a milestone and click Next
  await guidedSetup.addMilestone(guidedMilestone);
  await guidedSetup.clickNext();

  // 4. Tasks: add a task and click Next
  await guidedSetup.addTask(guidedTask, guidedMilestone.name);
  await guidedSetup.clickNext();

  // 5. Review: check the details, then create the project
  await expect(guidedSetup.text(`${guidedProject.code} — ${guidedProject.name}`)).toBeVisible();
  await expect(guidedSetup.text(guidedMilestone.name, true)).toBeVisible();
  await expect(guidedSetup.text('1 task', true)).toBeVisible();
  await guidedSetup.clickCreateProject();
  await expect(page).not.toHaveURL(/wizard/, { timeout: 30_000 }); // The wizard closes

  // 6. Open the new project from the list and check its milestone
  await projectPage.openProjectsList();
  await projectPage.openProjectByName(guidedProject.name);
  await expect(projectPage.firstText(guidedMilestone.name, true)).toBeVisible();
});
