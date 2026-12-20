/**
 * Module : Teams
 * File   : members.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_091  (1 test)
 * Pages  : pages/Teams/MembersPage.ts
 * Data   : test-data/Teams/membersData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Teams/members.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { MembersPage } from '../../pages/Teams/MembersPage';
import { newMember } from '../../test-data/Teams/membersData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new MembersPage(page).openDashboard();
});

// ---------- INVITE MEMBER ----------

test('TC_091 - Invite a new member', async ({ page }) => {
  const membersPage = new MembersPage(page);

  // 1. Go to Teams, open All People and click Invite Member
  await membersPage.openInviteMember();

  // 2. Give the full name, email, role and temporary password
  await membersPage.fillMember(newMember);

  // 3. Create the account
  await membersPage.clickCreate();

  // 4. Check that the new member is shown
  await expect(membersPage.firstText(newMember.email)).toBeVisible({ timeout: 30_000 });
});
