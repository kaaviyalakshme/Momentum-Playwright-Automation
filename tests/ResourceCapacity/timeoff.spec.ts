/**
 * Module : Resource & Capacity
 * File   : timeoff.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_074  (1 test)
 * Pages  : pages/ResourceCapacity/TimeOffPage.ts, pages/ResourceCapacity/TimesheetPage.ts
 * Data   : test-data/ResourceCapacity/timeOffData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/ResourceCapacity/timeoff.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TimesheetPage } from '../../pages/ResourceCapacity/TimesheetPage';
import { TimeOffPage } from '../../pages/ResourceCapacity/TimeOffPage';
import { addDays, toFormDate, toListDate } from '../../utils/dates';
import { timeOff } from '../../test-data/ResourceCapacity/timeOffData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TimesheetPage(page).openDashboard();
});

// ---------- TIME OFF ----------

test('TC_074 - Submit a time-off request', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page); // has the step to open Resource & Capacity
  const timeOffPage = new TimeOffPage(page);

  // 1. Go to Resource & Capacity and open the Time Off tab
  await timesheetPage.open();
  await timeOffPage.openTab();

  // 2. Find 2 free days (Monday and Tuesday)
  const monday = await timeOffPage.findFreeMonday();
  const tuesday = addDays(monday, 1);

  // 3. Select the leave category and duration, and give the start and end date
  await timeOffPage.fillRequest(timeOff, toFormDate(monday), toFormDate(tuesday));
  await expect(timeOffPage.startDateBox()).toHaveValue(toFormDate(monday));
  await expect(timeOffPage.endDateBox()).toHaveValue(toFormDate(tuesday));

  // 4. Submit the request
  await timeOffPage.clickSubmit();

  // 5. Check that the request is in the Active Submissions Pipeline
  await expect(timesheetPage.text(`${toListDate(monday)} → ${toListDate(tuesday)}`)).toBeVisible();
});
