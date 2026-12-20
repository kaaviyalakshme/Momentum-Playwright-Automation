/**
 * Module : Resource & Capacity
 * File   : approvalsBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_085  (1 test)
 * Pages  : pages/ResourceCapacity/ApprovalsPage.ts, pages/ResourceCapacity/TimesheetPage.ts
 * Data   : test-data/ResourceCapacity/approvalsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/ResourceCapacity/approvalsBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TimesheetPage } from '../../pages/ResourceCapacity/TimesheetPage';
import { ApprovalsPage } from '../../pages/ResourceCapacity/ApprovalsPage';
import { searchName } from '../../test-data/ResourceCapacity/approvalsData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TimesheetPage(page).openDashboard();
});

// ---------- Bug-431: SEARCH WITH SPACES ----------

test('TC_085 - Pending Approvals search ignores spaces before and after the name', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const approvalsPage = new ApprovalsPage(page);

  // 1. Open Approvals (Pending Approvals)
  await timesheetPage.openPage();
  await approvalsPage.openTab();

  // 2. Search the name normally, then with spaces before and after it
  const normalCount = await approvalsPage.searchCount(searchName);
  const spacesCount = await approvalsPage.searchCount(`  ${searchName}  `);
  await approvalsPage.searchCount(''); // clear the search

  // 3. Expected: the same results
  expect(normalCount, `No pending timesheet was found for "${searchName}"`).toBeGreaterThan(0);
  if (spacesCount !== normalCount) {
    reportBug(`Bug-431: "${searchName}" shows ${normalCount} timesheets, but "  ${searchName}  " shows ${spacesCount}`);
  }
  expect(spacesCount, `Bug-431: "${searchName}" shows ${normalCount} timesheets, but "  ${searchName}  " shows ${spacesCount}`).toBe(normalCount);
});
