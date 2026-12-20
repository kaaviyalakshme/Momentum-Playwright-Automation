/**
 * Module : Teams
 * File   : teamsBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_093, TC_096  (2 tests)
 * Pages  : pages/Teams/TeamsPage.ts
 * Data   : test-data/Teams/teamsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Teams/teamsBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TeamsPage } from '../../pages/Teams/TeamsPage';
import { existingTeam, teamSearchWord } from '../../test-data/Teams/teamsData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TeamsPage(page).openDashboard();
});

// ---------- Bug-508: TEAM SEARCH WITH A SPACE ----------

test('TC_093 - All Teams search works with a space before the word', async ({ page }) => {
  const teamsPage = new TeamsPage(page);

  // 1. Open Teams (All Teams)
  await teamsPage.openTeams();

  // 2. Search the word normally, then with a space before it
  const normalCount = await teamsPage.searchTeams(teamSearchWord, existingTeam);
  const spaceCount = await teamsPage.searchTeams(` ${teamSearchWord}`, existingTeam);
  await teamsPage.searchTeams('', existingTeam); // clear the search

  // 3. Expected: the team is found both times
  expect(normalCount, `"${teamSearchWord}" did not find ${existingTeam}`).toBeGreaterThan(0);
  if (spaceCount === 0) {
    reportBug(`Bug-508: "${teamSearchWord}" finds ${existingTeam}, but " ${teamSearchWord}" (with a space) finds nothing`);
  }
  expect(spaceCount, `Bug-508: "${teamSearchWord}" finds ${existingTeam}, but " ${teamSearchWord}" (with a space) finds nothing`).toBe(normalCount);
});

// ---------- Bug-523: MY TEAMS SHOWS ALL TEAMS ----------

test('TC_096 - Clicking a team under My Teams shows only that team', async ({ page }) => {
  const teamsPage = new TeamsPage(page);

  // 1. Open Teams
  await teamsPage.openTeams();

  // 2. Click the team under My Teams
  await teamsPage.openMyTeam(existingTeam);

  // 3. Expected: no other team is shown
  const otherCount = await teamsPage.otherTeamRows(existingTeam).count();
  if (otherCount > 0) {
    reportBug(`Bug-523: ${existingTeam} was clicked under My Teams, but ${otherCount} other teams are still shown`);
  }
  expect(otherCount, `Bug-523: ${existingTeam} was clicked under My Teams, but ${otherCount} other teams are still shown`).toBe(0);
});
