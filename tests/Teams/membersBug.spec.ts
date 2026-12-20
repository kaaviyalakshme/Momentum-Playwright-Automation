/**
 * Module : Teams
 * File   : membersBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_094 to TC_095  (2 tests)
 * Pages  : pages/Teams/MembersPage.ts
 * Data   : test-data/Teams/membersData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Teams/membersBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { MembersPage } from '../../pages/Teams/MembersPage';
import { existingPerson } from '../../test-data/Teams/membersData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new MembersPage(page).openDashboard();
});

// ---------- Bug-512: SYNC FROM PEOPLE ----------

test('TC_094 - Sync from People works without an error', async ({ page }) => {
  const membersPage = new MembersPage(page);

  // 1. Open Teams > All People
  await membersPage.openAllPeople();

  // 2. Click Sync from People
  const error = await membersPage.syncFromPeople();

  // 3. Expected: no "not available" error
  if (error) {
    reportBug(`Bug-512: Sync from People shows "${error}"`);
  }
  expect(error, `Bug-512: Sync from People shows "${error}"`).toBe('');
});

// ---------- Bug-514: PEOPLE SEARCH WITH A SPACE ----------

test('TC_095 - All People search works with a space before the name', async ({ page }) => {
  const membersPage = new MembersPage(page);

  // 1. Open Teams > All People
  await membersPage.openAllPeople();

  // 2. Search the name normally, then with a space before it
  const foundNormal = await membersPage.searchPeople(existingPerson.name, existingPerson.email);
  const foundWithSpace = await membersPage.searchPeople(` ${existingPerson.name}`, existingPerson.email);
  await membersPage.searchPeople('', existingPerson.email); // clear the search

  // 3. Expected: the person is found both times
  expect(foundNormal, `"${existingPerson.name}" did not find ${existingPerson.email}`).toBe(true);
  if (!foundWithSpace) {
    reportBug(`Bug-514: "${existingPerson.name}" finds the person, but " ${existingPerson.name}" (with a space) shows "No members found"`);
  }
  expect(foundWithSpace, `Bug-514: "${existingPerson.name}" finds the person, but " ${existingPerson.name}" (with a space) shows "No members found"`).toBe(true);
});
