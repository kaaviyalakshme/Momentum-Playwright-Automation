/**
 * Module : Dashboard
 * File   : dashboardBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_006 to TC_008  (3 tests)
 * Pages  : pages/Dashboard/DashboardPage.ts, pages/Login/LoginPage.ts
 * Data   : test-data/Dashboard/dashboardData.ts, test-data/users.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Dashboard/dashboardBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { ProjectPage } from '../../pages/Project/ProjectPage';
import { DashboardPage } from '../../pages/Dashboard/DashboardPage';
import { loginAsMember } from '../../utils/memberLogin';
import { searchText, notAssignedProject } from '../../test-data/Dashboard/dashboardData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new DashboardPage(page).openDashboard();
});

// ---------- Bug-005: PAGE REFRESH ----------

test('TC_006 - Refresh the page and stay logged in', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Open the Projects page
  await projectPage.openProjectsList();
  await expect(projectPage.heading('Projects')).toBeVisible();

  // 2. Refresh the page
  await projectPage.reload();
  await projectPage.wait(3); // Give the site time to redirect, if it wrongly does

  // 3. Expected: still on the Projects page, not the login page
  if (projectPage.currentUrl().includes('/login')) {
    reportBug('Bug-005: Refreshing the page redirects to the login page');
  }
  await expect(page, 'Bug-005: Refreshing the page redirects to the login page').toHaveURL(/\/projects/);
});

// ---------- Bug-006: TOP SEARCH ----------

test('TC_007 - Type in the top search field', async ({ page }) => {
  const dashboardPage = new DashboardPage(page);
  await dashboardPage.open();

  // 1. Click the search field and type
  await dashboardPage.clickSearch();
  await dashboardPage.typeText(searchText);

  // 2. Expected: the typed text is in a search box
  if (await dashboardPage.focusedBox().count() === 0) {
    reportBug('Bug-006: The search field is clickable, but you cannot type in it');
  }
  await expect(dashboardPage.focusedBox(), 'Bug-006: The search field is clickable, but you cannot type in it').toHaveValue(searchText);
});

// ---------- Bug-524: MEMBER DASHBOARD ----------

test('TC_008 - Member sees only assigned projects on the Dashboard', async ({ browser }) => {
  // 1. Log in as the member (Gokul), in a new and separate browser window
  const member = await loginAsMember(browser);

  // 2. Open the Dashboard and wait for its data
  const dashboardPage = new DashboardPage(member.memberPage);
  await dashboardPage.open();
  await dashboardPage.waitForLoad();

  // 3. Expected: a project he is not assigned to is NOT shown
  const otherProject = dashboardPage.text(notAssignedProject, true);
  if (await otherProject.count() > 0) {
    reportBug(`Bug-524: Member can see "${notAssignedProject}", which is not assigned to him`);
  }
  await expect(otherProject, `Bug-524: Member can see "${notAssignedProject}", which is not assigned to him`).toHaveCount(0);

  await member.close();
});
