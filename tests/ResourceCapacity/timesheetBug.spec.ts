/**
 * Module : Resource & Capacity
 * File   : timesheetBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_076 to TC_084  (9 tests)
 * Pages  : pages/ResourceCapacity/TimesheetPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/ResourceCapacity/timesheetData.ts, test-data/Tasks/taskData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/ResourceCapacity/timesheetBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TimesheetPage } from '../../pages/ResourceCapacity/TimesheetPage';
import { bugLog, overLimitHours, otherProject, capacityProject, notOnTeam } from '../../test-data/ResourceCapacity/timesheetData';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { detailTask } from '../../test-data/Tasks/taskData';
import { lastWeekday, lastWeekendDay } from '../../utils/dates';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
//test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TimesheetPage(page).openDashboard();
});

// ---------- Bug-017: A LOGGED TASK LEAVES THE SUGGESTIONS ----------

test('TC_076 - A task logged on a day is no longer suggested for that day', async ({ page }) => {
  test.setTimeout(180_000);
  const timesheetPage = new TimesheetPage(page);

  // 1. Open the last working day and take the first suggested task
  await timesheetPage.openPage();
  await timesheetPage.openDay(lastWeekday());
  const suggested = await timesheetPage.suggestedNames();
  expect(suggested.length, 'There are no suggested tasks to test with').toBeGreaterThan(0);
  const taskName = suggested[0];

  // 2. Log a little time on it (its "+ Log" opens the form; the task is chosen again because of Bug-411)
  await timesheetPage.clickFirstSuggestedLog();
  const saved = await timesheetPage.saveEntry(taskName, bugLog.hours, bugLog.notes);
  expect(saved, `The time entry for "${taskName}" could not be saved`).toBe(true);

  // 3. Expected: the task is now logged, so it is no longer suggested
  const stillSuggested = (await timesheetPage.suggestedNames()).includes(taskName);
  await timesheetPage.closeDay();
  if (stillSuggested) {
    reportBug(`Bug-017: "${taskName}" is in Logged Tasks and still in Suggested Tasks for the same day`);
  }
  expect(stillSuggested, `Bug-017: "${taskName}" is in Logged Tasks and still in Suggested Tasks for the same day`).toBe(false);
});

// ---------- Bug-029: SELECT TASK SHOWS ONLY THE CHOSEN PROJECT ----------

test('TC_077 - Log Time offers only tasks of the chosen project', async ({ page }) => {
  test.setTimeout(180_000);
  const taskPage = new TaskPage(page);
  const timesheetPage = new TimesheetPage(page);
  const taskName = detailTask('029');

  // 1. Create a task in the latest TEST project
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, taskName);

  // 2. In Resource & Capacity, choose a different project (HRMS) and open the last working day
  await timesheetPage.openPage();
  await timesheetPage.chooseProject(otherProject);
  await timesheetPage.openDay(lastWeekday());

  // 3. Search for the new task in Log Time
  const offered = await timesheetPage.isTaskOffered(taskName);

  // 4. Clean up: close the form without saving
  await timesheetPage.cancelEntry();
  await timesheetPage.closeDay();

  // 5. Expected: a task from another project is not offered
  if (offered) {
    reportBug(`Bug-029: ${otherProject} is chosen, but Select Task offers "${taskName}" from ${projectCode}`);
  }
  expect(offered, `Bug-029: ${otherProject} is chosen, but Select Task offers "${taskName}" from ${projectCode}`).toBe(false);
});

// ---------- Bug-405: TIMESHEET OPENS THE CURRENT WEEK ----------

test('TC_078 - Timesheet opens on the current week, and Today shows it too', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. Open the Timesheet: is today in the week shown?
  await timesheetPage.openPage();
  const opened = await timesheetPage.shownWeek();
  const opensOnToday = today >= opened.start && today <= opened.end;

  // 2. Click Today: is today in the week shown?
  await timesheetPage.clickToday();
  const afterToday = await timesheetPage.shownWeek();
  const todayButtonWorks = today >= afterToday.start && today <= afterToday.end;

  // 3. Expected: both show the week that has today
  const todayText = today.toDateString();
  if (!opensOnToday) reportBug(`Bug-405: The Timesheet opens on ${opened.text}, which does not include today (${todayText})`);
  if (!todayButtonWorks) reportBug(`Bug-405: After clicking Today, it shows ${afterToday.text}, which does not include today (${todayText})`);
  expect.soft(opensOnToday, `Bug-405: The Timesheet opens on ${opened.text}, which does not include today (${todayText})`).toBe(true);
  expect.soft(todayButtonWorks, `Bug-405: After clicking Today, it shows ${afterToday.text}, which does not include today (${todayText})`).toBe(true);
});

// ---------- Bug-411: "+ LOG" CHOOSES THE SUGGESTED TASK ----------

test('TC_079 - "+ Log" on a suggested task chooses that task in the form', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);

  // 1. Open the last working day and click "+ Log" on the first suggested task
  await timesheetPage.openPage();
  await timesheetPage.openDay(lastWeekday());
  const taskName = (await timesheetPage.suggestedNames())[0];
  await timesheetPage.clickFirstSuggestedLog();

  // 2. Read the task chosen in the form
  const chosen = await timesheetPage.chosenTask();

  // 3. Clean up: close the form without saving
  await timesheetPage.cancelEntry();
  await timesheetPage.closeDay();

  // 4. Expected: the suggested task is already chosen
  const isChosen = chosen.includes(taskName);
  if (!isChosen) {
    reportBug(`Bug-411: "+ Log" on "${taskName}" opens the form, but the task is not chosen (it shows "${chosen}")`);
  }
  expect(isChosen, `Bug-411: "+ Log" on "${taskName}" opens the form, but the task is not chosen (it shows "${chosen}")`).toBe(true);
});

// ---------- Bug-414: NO MORE THAN THE DAILY HOURS ----------

test('TC_080 - Logging more than the daily working hours is not allowed', async ({ page }) => {
  test.setTimeout(180_000);
  const taskPage = new TaskPage(page);
  const timesheetPage = new TimesheetPage(page);
  const taskName = detailTask('414');

  // 1. Create a task in the latest TEST project
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, taskName);

  // 2. Try to log 10 hours on the last working day (Settings allow 8 hours per day)
  await timesheetPage.openPage();
  await timesheetPage.openDay(lastWeekday());
  const saved = await timesheetPage.saveEntry(taskName, overLimitHours, bugLog.notes);

  // 3. Clean up: close the form and the panel
  await timesheetPage.cancelEntry();
  await timesheetPage.closeDay();

  // 4. Expected: it is not saved (a message should say the daily limit is 8 hours)
  if (saved) {
    reportBug(`Bug-414: ${overLimitHours} hours were saved for one day, but Settings allow only 8 hours per day`);
  }
  expect(saved, `Bug-414: ${overLimitHours} hours were saved for one day, but Settings allow only 8 hours per day`).toBe(false);
});

// ---------- Bug-415: NO TIME ON SATURDAY OR SUNDAY ----------

test('TC_081 - Logging time on a Saturday or Sunday is not allowed', async ({ page }) => {
  test.setTimeout(180_000);
  const taskPage = new TaskPage(page);
  const timesheetPage = new TimesheetPage(page);
  const taskName = detailTask('415');
  const weekendDay = lastWeekendDay();

  // 1. Create a task in the latest TEST project
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, taskName);

  // 2. Try to log a little time on the last Saturday or Sunday (Settings: working days are Mon to Fri)
  await timesheetPage.openPage();
  await timesheetPage.openDay(weekendDay);
  const saved = await timesheetPage.saveEntry(taskName, bugLog.hours, bugLog.notes);

  // 3. Clean up: close the form and the panel
  await timesheetPage.cancelEntry();
  await timesheetPage.closeDay();

  // 4. Expected: it is not saved
  if (saved) {
    reportBug(`Bug-415: Time was saved on ${weekendDay.toDateString()}, but the working days are Mon to Fri`);
  }
  expect(saved, `Bug-415: Time was saved on ${weekendDay.toDateString()}, but the working days are Mon to Fri`).toBe(false);
});

// ---------- Bug-423: CAPACITY MATRIX PROJECT FILTER ----------

test('TC_082 - Capacity Matrix shows only the chosen project team', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);
  const memberRow = timesheetPage.matrixRow(notOnTeam);

  // 1. Open Capacity Matrix (all projects): the member is shown
  await timesheetPage.openPage();
  await timesheetPage.openCapacityMatrix();
  await expect(memberRow).toBeVisible();

  // 2. Choose a project the member is not on
  await timesheetPage.chooseProject(capacityProject);

  // 3. Expected: the member is no longer shown
  const stillShown = await memberRow.count() > 0;
  if (stillShown) {
    reportBug(`Bug-423: ${capacityProject} is chosen, but ${notOnTeam} (not on its team) is still shown with the same hours`);
  }
  expect(stillShown, `Bug-423: ${capacityProject} is chosen, but ${notOnTeam} (not on its team) is still shown with the same hours`).toBe(false);
});

// ---------- Bug-424: CAPACITY MATRIX SHOWS HUGE VALUES ----------

test('TC_083 - Capacity Matrix shows normal hours and utilization', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);

  // 1. Open the Capacity Matrix
  await timesheetPage.openPage();
  await timesheetPage.openCapacityMatrix();

  // 2. Look for huge numbers like "1e+51h" or "6.25e+50%"
  const text = await timesheetPage.mainText();
  const hugeValues = text.match(/\d+(\.\d+)?e\+\d+\S*/g) ?? [];

  // 3. Expected: no such values
  if (hugeValues.length > 0) {
    reportBug(`Bug-424: Capacity Matrix shows huge values: ${[...new Set(hugeValues)].join(', ')}`);
  }
  expect(hugeValues, `Bug-424: Capacity Matrix shows huge values: ${[...new Set(hugeValues)].join(', ')}`).toEqual([]);
});

// ---------- Bug-425: TEAM WORKLOAD MISSES MEMBERS ----------

test('TC_084 - Team Workload shows all the members of the Capacity Matrix', async ({ page }) => {
  const timesheetPage = new TimesheetPage(page);

  // 1. Count the members in the Capacity Matrix
  await timesheetPage.openPage();
  await timesheetPage.openCapacityMatrix();
  const matrixCount = await timesheetPage.matrixMemberCount();

  // 2. Count the members in Team Workload
  await timesheetPage.openTeamWorkload();
  const workloadCount = await timesheetPage.workloadMemberCount();

  // 3. Expected: the same members (those with no hours should show 0h / 0%)
  if (workloadCount !== matrixCount) {
    reportBug(`Bug-425: Capacity Matrix has ${matrixCount} members, but Team Workload shows only ${workloadCount}`);
  }
  expect(workloadCount, `Bug-425: Capacity Matrix has ${matrixCount} members, but Team Workload shows only ${workloadCount}`).toBe(matrixCount);
});
