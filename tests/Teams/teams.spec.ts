/**
 * Module : Teams
 * File   : teams.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_092  (1 test)
 * Pages  : pages/Teams/TeamsPage.ts
 * Data   : test-data/Teams/teamsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Teams/teams.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TeamsPage } from '../../pages/Teams/TeamsPage';
import { newTeam } from '../../test-data/Teams/teamsData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TeamsPage(page).openDashboard();
});

// ---------- CREATE TEAM ----------

test('TC_092 - Create a new team with members', async ({ page }) => {
  const teamsPage = new TeamsPage(page);

  // 1. Go to Teams and click Create Team
  await teamsPage.openCreateTeam();

  // 2. Give the team name, handle, members and description
  await teamsPage.fillTeam(newTeam);

  // 3. Create the team
  await teamsPage.clickCreate();
  await expect(teamsPage.popup()).toBeHidden(); // The pop-up closes

  // 4. Check that the new team is in the list
  await expect(teamsPage.firstText(newTeam.name, true)).toBeVisible();
  await expect(teamsPage.firstText(newTeam.handle, true)).toBeVisible();
});
