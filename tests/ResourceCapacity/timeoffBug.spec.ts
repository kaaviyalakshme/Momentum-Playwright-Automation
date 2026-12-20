/**
 * Module : Resource & Capacity
 * File   : timeoffBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_086 to TC_089  (4 tests)
 * Pages  : pages/ResourceCapacity/TimeOffPage.ts, pages/ResourceCapacity/TimesheetPage.ts
 * Data   : test-data/ResourceCapacity/timeOffData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/ResourceCapacity/timeoffBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TimesheetPage } from '../../pages/ResourceCapacity/TimesheetPage';
import { TimeOffPage } from '../../pages/ResourceCapacity/TimeOffPage';
import { addDays, toFormDate, toListDate } from '../../utils/dates';
import { timeOff } from '../../test-data/ResourceCapacity/timeOffData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TimesheetPage(page).openDashboard();
});

// ---------- Bug-446: SUBMIT ENABLED FOR ALREADY REQUESTED DATES ----------

test('TC_086 - Submit is disabled for dates that are already requested', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const timeOffPage = new TimeOffPage(page);

  // 1. Open Time Off and submit a request for 2 free days
  await timesheetPage.openPage();
  await timeOffPage.openTab();
  const monday = await timeOffPage.findFreeMonday();
  const tuesday = addDays(monday, 1);
  await timeOffPage.fillRequest(timeOff, toFormDate(monday), toFormDate(tuesday));
  await timeOffPage.clickSubmit();
  await expect(timesheetPage.text(`${toListDate(monday)} → ${toListDate(tuesday)}`)).toBeVisible();

  // 2. Fill the same dates again (do not submit)
  await timeOffPage.fillRequest(timeOff, toFormDate(monday), toFormDate(tuesday));

  // 3. Expected: Submit Request is disabled
  const enabled = await timeOffPage.submitButton().isEnabled();
  if (enabled) {
    reportBug(`Bug-446: ${toListDate(monday)} → ${toListDate(tuesday)} is already requested, but Submit Request is still enabled`);
  }
  expect(enabled, `Bug-446: ${toListDate(monday)} → ${toListDate(tuesday)} is already requested, but Submit Request is still enabled`).toBe(false);
});

// ---------- Bug-448: PENDING LEAVE SHOWN AS SCHEDULED ----------

test('TC_087 - A pending request is not shown as scheduled in Who\'s Out', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const timeOffPage = new TimeOffPage(page);

  // 1. Open Time Off and submit a 1-day request in the next 14 days (it stays pending)
  await timesheetPage.openPage();
  await timeOffPage.openTab();
  const day = await timeOffPage.findFreeDaySoon();
  const range = `${toListDate(day)} → ${toListDate(day)}`;
  await timeOffPage.fillRequest(timeOff, toFormDate(day), toFormDate(day));
  await timeOffPage.clickSubmit();
  await expect(timesheetPage.firstText(range)).toBeVisible();

  // 2. Open the page again and look at Who's Out & Upcoming Absences
  await timesheetPage.openPage();
  await timeOffPage.openTab();
  await timesheetPage.waitForLoad();
  const card = timeOffPage.whosOutCard(range);
  const shown = await card.count() > 0;
  const markedPending = shown && /pending/i.test(await card.first().innerText());

  // 3. Expected: it is not shown, or it is clearly marked "Pending"
  if (shown && !markedPending) {
    reportBug(`Bug-448: The pending request ${range} is shown in Who's Out as scheduled leave, without "Pending"`);
  }
  expect(shown && !markedPending, `Bug-448: The pending request ${range} is shown in Who's Out as scheduled leave, without "Pending"`).toBe(false);
});

// ---------- Bug-454: HALF DAY COUNTED AS 1 DAY IN PENDING APPROVALS ----------

test('TC_088 - Pending Approvals shows a half-day leave as 0.5 day', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const timeOffPage = new TimeOffPage(page);

  // 1. Open Time Off > Pending Approvals
  await timesheetPage.openPage();
  await timeOffPage.openTab();
  await timeOffPage.openPendingApprovals();

  // 2. Read the duration of every half-day request
  const durations = await timeOffPage.halfDayDurations();
  expect(durations.length, 'No half-day request was found in Pending Approvals').toBeGreaterThan(0);

  // 3. Expected: each one says 0.5 day
  const wrong = durations.filter(text => !text.includes('0.5 day'));
  if (wrong.length > 0) {
    reportBug(`Bug-454: Half-day leave is shown as a full day in Pending Approvals: ${wrong.join(', ')}`);
  }
  expect(wrong, `Bug-454: Half-day leave is shown as a full day in Pending Approvals: ${wrong.join(', ')}`).toEqual([]);
});

// ---------- Bug-455: HALF DAY COUNTED AS 1 DAY IN MY LEAVE HISTORY ----------

test('TC_089 - My Leave History shows a half-day leave as 0.5 day', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const timeOffPage = new TimeOffPage(page);

  // 1. Open Time Off > My Leave History
  await timesheetPage.openPage();
  await timeOffPage.openTab();
  await timeOffPage.openLeaveHistory();

  // 2. Read the duration of every half-day request
  const durations = await timeOffPage.halfDayDurations();
  expect(durations.length, 'No half-day request was found in My Leave History').toBeGreaterThan(0);

  // 3. Expected: each one says 0.5 day
  const wrong = durations.filter(text => !text.includes('0.5 day'));
  if (wrong.length > 0) {
    reportBug(`Bug-455: Half-day leave is shown as a full day in My Leave History: ${wrong.join(', ')}`);
  }
  expect(wrong, `Bug-455: Half-day leave is shown as a full day in My Leave History: ${wrong.join(', ')}`).toEqual([]);
});
