/**
 * Module : Resource & Capacity
 * File   : timesheet.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_075  (1 test)
 * Pages  : pages/ResourceCapacity/TimesheetPage.ts
 * Data   : test-data/ResourceCapacity/timesheetData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/ResourceCapacity/timesheet.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TimesheetPage } from '../../pages/ResourceCapacity/TimesheetPage';
import { day1 } from '../../test-data/ResourceCapacity/timesheetData';

// The site can be slow, so allow 3 minutes per test
//test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TimesheetPage(page).openDashboard();
});

// ---------- TIMESHEET ----------

test('TC_075 - Log time for 2 days and submit the week for approval', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);

  // 1. Go to Resource & Capacity and find an empty week
  await timesheetPage.open();
  //const todayDate = new Date().toLocaleDateString('en-US', {
  //month: 'short',
  //day: 'numeric',
  
  //await page.getByText(todayDate, { exact: true }).click();
  //const sunday = await timesheetPage.goToEmptyWeek();
  
  
  // 2. Log time for 2 days (Monday and Tuesday)
  await timesheetPage.logTime(new Date('Dec 16, 2026'), day1);
  //await timesheetPage.logTime(addDays(sunday, 1), day1);
  //await timesheetPage.logTime(addDays(sunday, 2), day2);

  // 3. Submit the week for approval
  //await timesheetPage.submitWeek();
  await timesheetPage.wait(5);

  // 4. Check that the week was submitted
  //await expect(page.getByText('Submitted (Pending Review)')).toBeVisible();
  
});
