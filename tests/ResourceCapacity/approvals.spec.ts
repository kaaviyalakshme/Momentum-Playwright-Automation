/**
 * Module : Resource & Capacity
 * File   : approvals.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_073  (1 test)
 * Pages  : pages/ResourceCapacity/ApprovalsPage.ts, pages/ResourceCapacity/TimesheetPage.ts
 * Data   : test-data/ResourceCapacity/approvalsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/ResourceCapacity/approvals.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TimesheetPage } from '../../pages/ResourceCapacity/TimesheetPage';
import { ApprovalsPage } from '../../pages/ResourceCapacity/ApprovalsPage';
import { addDays, toFormDate, toListDate } from '../../utils/dates';
import { submissionNote, loggedDay } from '../../test-data/ResourceCapacity/approvalsData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TimesheetPage(page).openDashboard();
});

// ---------- APPROVALS ----------

test('TC_073 - Submit a timesheet from My Submissions', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const approvalsPage = new ApprovalsPage(page);

  // 1. Go to Resource & Capacity, find an empty week and log Monday, so there are hours to submit
  await timesheetPage.open();
  const sunday = await timesheetPage.goToEmptyWeek();
  const saturday = addDays(sunday, 6);
  await timesheetPage.logTime(addDays(sunday, 1), loggedDay);

  // 2. Open Approvals and click My Submissions
  await approvalsPage.openMySubmissions();

  // 3. Give the start and end date, and check they are filled
  await approvalsPage.fillPeriod(toFormDate(sunday), toFormDate(saturday), submissionNote);
  await expect(approvalsPage.startDateBox()).toHaveValue(toFormDate(sunday));
  await expect(approvalsPage.endDateBox()).toHaveValue(toFormDate(saturday));

  // 4. Submit
  await approvalsPage.clickSubmit();

  // 5. Check that the period is shown in Submission History
  await expect(timesheetPage.text(`${toListDate(sunday)} → ${toListDate(saturday)}`)).toBeVisible();
});
