/**
 * Module : Tasks
 * File   : taskBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_027 to TC_051  (25 tests)
 * Pages  : pages/Login/LoginPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Tasks/taskData.ts, test-data/users.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Tasks/taskBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { newTask, overviewProject, overviewProjectName, draftTaskName, detailTask, newSubtaskName, taskTemplate, otherUserName } from '../../test-data/Tasks/taskData';
import { Browser, Page } from '@playwright/test';
import { loginAsMember } from '../../utils/memberLogin';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TaskPage(page).openDashboard();
});

// ==================== Overview ====================

// ---------- Bug-008: RECENT TASK COUNTS ----------

test('TC_027 - Recent task counts are correct for the selected project', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Open Overview and choose a project with only a few tasks
  await taskPage.openOverview();
  await taskPage.chooseOverviewProject(overviewProject);

  // 2. Read the project's total tasks and the count of each Recent item
  const total = await taskPage.recentTotal();
  const counts = await taskPage.recentItemCounts();

  // 3. Expected: no Recent item has more tasks than the whole project
  const tooBig = counts.filter((count) => count > total);
  const message = `Bug-008: Recent shows items with ${tooBig.join(', ')} tasks, but the project has only ${total} tasks`;
  if (tooBig.length > 0) {
    reportBug(message);
  }
  expect(tooBig, message).toEqual([]);
});

// ---------- Bug-009: OPEN A DOC AND A BOOKMARK ----------

test('TC_028 - Docs and Bookmarks open when clicked', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Click the first doc. Expected: the doc opens (we leave the Overview)
  await taskPage.openOverview();
  const docName = await taskPage.firstItemOf('Docs').innerText();
  await taskPage.clickFirstItemOf('Docs');
  await taskPage.wait(2);
  const docOpened = !(await taskPage.overviewIsShown());

  // 2. Click the first bookmark. Expected: its link opens (in a new tab or this tab)
  await taskPage.openOverview();
  const bookmarkName = await taskPage.firstItemOf('Bookmarks').innerText();
  const openedNewTab = await taskPage.clickFirstBookmark();
  const bookmarkOpened = openedNewTab || !(await taskPage.overviewIsShown());

  // 3. Report what did not open
  if (!docOpened) reportBug(`Bug-009: The doc "${docName}" does not open when clicked`);
  if (!bookmarkOpened) reportBug(`Bug-009: The bookmark "${bookmarkName}" does not open when clicked`);
  expect.soft(docOpened, `Bug-009: The doc "${docName}" does not open when clicked`).toBe(true);
  expect.soft(bookmarkOpened, `Bug-009: The bookmark "${bookmarkName}" does not open when clicked`).toBe(true);
});

// ---------- Bug-012: OPEN A FOLDER ----------

test('TC_029 - Clicking a folder opens that folder', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Click the first folder
  await taskPage.openOverview();
  const folderName = await taskPage.firstItemOf('Folders').innerText();
  await taskPage.clickFirstItemOf('Folders');
  await taskPage.wait(2);

  // 2. Expected: the folder opens and its name is shown
  const folderShown = await taskPage.textInMain(folderName, true).count() > 0;
  if (!folderShown) {
    reportBug(`Bug-012: Clicking the folder "${folderName}" opens the task list, not the folder`);
  }
  expect(folderShown, `Bug-012: Clicking the folder "${folderName}" opens the task list, not the folder`).toBe(true);
});

// ---------- Bug-181: AUTO REFRESH ----------

test('TC_030 - Auto Refresh updates the refreshed time', async ({ page }) => {
  const taskPage = new TaskPage(page);
  await taskPage.openOverview();
  const refreshed = taskPage.refreshedText();

  // 1. Click Auto refresh twice (Off, then On again)
  await taskPage.clickAutoRefresh();
  await taskPage.clickAutoRefresh();
  await taskPage.wait(3);

  // 2. Expected: the data was just refreshed
  const refreshedText = await refreshed.innerText();
  if (!/just now|second/i.test(refreshedText)) {
    reportBug(`Bug-181: After clicking Auto refresh, it still says "${refreshedText}"`);
  }
  await expect(refreshed, `Bug-181: After clicking Auto refresh, it still says "${refreshedText}"`).toHaveText(/just now|second/i);
});

// ---------- Bug-183: ADD CARD ----------

test('TC_031 - Add card adds a card, not a task', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Click Add card
  await taskPage.openOverview();
  await taskPage.clickAddCard();
  await taskPage.wait(2);

  // 2. Expected: an option to add a card, not the Create Task form
  const createTaskForm = taskPage.popupText('Create Task', true);
  const opensCreateTask = await createTaskForm.count() > 0;
  await taskPage.pressKey('Escape'); // Close the form without saving
  if (opensCreateTask) {
    reportBug('Bug-183: Add card opens the Create Task form instead of adding a card');
  }
  expect(opensCreateTask, 'Bug-183: Add card opens the Create Task form instead of adding a card').toBe(false);
});

// ---------- Bug-185, Bug-186, Bug-187: ADD DOC, ADD BOOKMARK, ADD NEW FOLDER ----------

test('TC_032 - Add Doc opens a form to add a doc', async ({ page }) => {
  const taskPage = new TaskPage(page);
  await taskPage.openOverview();

  // Expected: something opens (a form or the Docs page)
  const opened = await taskPage.somethingOpensAfterClicking('Add Doc');
  if (!opened) reportBug('Bug-185: Add Doc does nothing when clicked');
  expect(opened, 'Bug-185: Add Doc does nothing when clicked').toBe(true);
});

test('TC_033 - Add Bookmark opens a form to add a bookmark', async ({ page }) => {
  const taskPage = new TaskPage(page);
  await taskPage.openOverview();

  // Expected: something opens (a form to add the bookmark)
  const opened = await taskPage.somethingOpensAfterClicking('Add Bookmark');
  if (!opened) reportBug('Bug-186: Add Bookmark does nothing when clicked');
  expect(opened, 'Bug-186: Add Bookmark does nothing when clicked').toBe(true);
});

test('TC_034 - Add new Folder opens a form to add a folder', async ({ page }) => {
  const taskPage = new TaskPage(page);
  await taskPage.openOverview();

  // Expected: something opens (a form to add the folder)
  const opened = await taskPage.somethingOpensAfterClicking('Add new Folder');
  if (!opened) reportBug('Bug-187: Add new Folder does nothing when clicked');
  expect(opened, 'Bug-187: Add new Folder does nothing when clicked').toBe(true);
});

// ---------- Bug-188: PROJECT FILTER ON OVERVIEW ----------

test('TC_035 - Choosing a project updates Recent, Docs, Bookmarks and Folders', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Open Overview (all projects) and read the first item of each card
  await taskPage.openOverview();
  const before = await taskPage.overviewFirstItems();

  // 2. Choose a project
  await taskPage.chooseOverviewProject(overviewProject);
  const after = await taskPage.overviewFirstItems();

  // 3. Expected: the cards show the project's own items, so at least one of them changes
  const changed = before.some((item, i) => item !== after[i]);
  if (!changed) {
    reportBug(`Bug-188: Choosing ${overviewProject} does not change Recent, Docs, Bookmarks or Folders`);
  }
  expect(changed, `Bug-188: Choosing ${overviewProject} does not change Recent, Docs, Bookmarks or Folders`).toBe(true);
});

// ==================== List ====================

// ---------- Bug-190: SPRINT GROUPS WITHOUT PROJECT NAMES ----------

test('TC_036 - Sprint groups from different projects can be told apart', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Open the Tasks list (all projects) and read the sprint group names
  await taskPage.openTasksList();
  const names = await taskPage.sprintGroupNames();

  // 2. Expected: no two groups have the same name (each shows its project)
  const repeated = [...new Set(names.filter((name, i) => names.indexOf(name) !== i))];
  const message = `Bug-190: These sprint groups appear more than once with no project name: ${repeated.join(', ')}`;
  if (repeated.length > 0) {
    reportBug(message);
  }
  expect(repeated, message).toEqual([]);
});

// ---------- Bug-195: ADD TASK KEEPS THE SELECTED PROJECT ----------

test('TC_037 - Add Task keeps the project chosen at the top', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Choose a project at the top of the Tasks page
  await taskPage.openTasksList();
  await taskPage.filterByProject(overviewProject);

  // 2. Click Add Task. The form should already have the same project
  await taskPage.clickAddTask();
  const shownProject = await taskPage.createTaskProject().innerText();
  const kept = shownProject.includes(overviewProjectName);

  // 3. Click the project box in the form. It should NOT open a list to choose another project
  await taskPage.tryClickCreateTaskProject();
  const asksAgain = await taskPage.projectSearchBox().isVisible();

  // 4. Close the form without saving
  await taskPage.pressKey('Escape');
  await taskPage.pressKey('Escape');

  // 5. Expected: the project is kept and you are not asked to choose it again
  const message = asksAgain
    ? `Bug-195: ${overviewProjectName} was chosen at the top, but Add Task still lets you choose another project`
    : `Bug-195: ${overviewProjectName} was chosen at the top, but Add Task shows "${shownProject}"`;
  if (!kept || asksAgain) {
    reportBug(message);
  }
  expect.soft(kept, message).toBe(true);
  expect.soft(asksAgain, message).toBe(false);
});

// ---------- Bug-201: CLOSE CLEARS THE CREATE TASK FORM ----------

test('TC_038 - Closing the Create Task form clears what was typed', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Open Add Task, type a name, then close the form with X
  await taskPage.openTasksList();
  await taskPage.clickAddTask();
  await taskPage.fillTaskName(draftTaskName);
  await taskPage.closeCreateTask();

  // 2. Open Add Task again and read the name box
  await taskPage.clickAddTask();
  const leftOver = await taskPage.taskNameBox().inputValue();

  // 3. Clean up: empty the box and close the form (nothing is saved)
  await taskPage.fillTaskName('');
  await taskPage.closeCreateTask();

  // 4. Expected: the form was blank
  if (leftOver !== '') {
    reportBug(`Bug-201: After closing the form, "${leftOver}" is still in Task Name when it is opened again`);
  }
  expect(leftOver, `Bug-201: After closing the form, "${leftOver}" is still in Task Name when it is opened again`).toBe('');
});

// ==================== Task Details ====================
// (Bug-022 is TC_026 in task.spec.ts)

// ---------- Bug-020: NEW SUBTASK IS SHOWN AT ONCE ----------

test('TC_039 - A new subtask is shown right after adding it', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Create a task and open its details
  await taskPage.createAndOpenTask(detailTask('020'));

  // 2. Add a subtask
  await taskPage.addSubtaskInDetails(newSubtaskName);
  await taskPage.wait(3);

  // 3. Expected: the subtask is shown without closing and reopening the task
  const shown = await taskPage.popupText(newSubtaskName, true).count() > 0;
  if (!shown) {
    reportBug(`Bug-020: The new subtask "${newSubtaskName}" is not shown until the task is closed and opened again`);
  }
  expect(shown, `Bug-020: The new subtask "${newSubtaskName}" is not shown until the task is closed and opened again`).toBe(true);
});

// ---------- Bug-023: TIMER STARTS ON IN PROGRESS ----------

test('TC_040 - The timer starts by itself when the status is In Progress', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Create a task, open it and change the status to In Progress
  await taskPage.createAndOpenTask(detailTask('023'));
  await taskPage.changeStatus('In Progress');
  await taskPage.wait(3);

  // 2. Expected: the timer is running
  const running = await taskPage.timerIsRunning();
  await taskPage.stopTimerIfRunning(); // Clean up
  if (!running) {
    reportBug('Bug-023: The timer does not start by itself when the status changes to In Progress');
  }
  expect(running, 'Bug-023: The timer does not start by itself when the status changes to In Progress').toBe(true);
});

// ---------- Bug-024, Bug-025, Bug-026: TIMER STOPS ON IN REVIEW / BLOCKED / DONE ----------

// Start the timer in In Progress, change the status, and tell if the timer is still running
async function timerStillRunsAfter(page: Page, newStatus: string, label: string) {
  const taskPage = new TaskPage(page);

  // 1. Create a task, open it, set In Progress and start the timer
  await taskPage.createAndOpenTask(detailTask(label));
  await taskPage.changeStatus('In Progress');
  if (!(await taskPage.timerIsRunning())) {
    await taskPage.clickTimer();
  }
  await expect(taskPage.trackTimeButton()).toHaveAttribute('aria-label', /^Stop/); // Timer is running

  // 2. Change the status
  await taskPage.changeStatus(newStatus);
  await taskPage.wait(3);

  // 3. Is the timer still running? Then stop it (clean up)
  const stillRunning = await taskPage.timerIsRunning();
  await taskPage.stopTimerIfRunning();
  return stillRunning;
}

test('TC_041 - The timer stops when the status is In Review', async ({ page }) => {
  const stillRunning = await timerStillRunsAfter(page, 'In Review', '024');
  if (stillRunning) reportBug('Bug-024: The timer keeps running after the status changes to In Review');
  expect(stillRunning, 'Bug-024: The timer keeps running after the status changes to In Review').toBe(false);
});

test('TC_042 - The timer stops when the status is Blocked', async ({ page }) => {
  const stillRunning = await timerStillRunsAfter(page, 'Blocked', '025');
  if (stillRunning) reportBug('Bug-025: The timer keeps running after the status changes to Blocked');
  expect(stillRunning, 'Bug-025: The timer keeps running after the status changes to Blocked').toBe(false);
});

test('TC_043 - The timer stops when the status is Done', async ({ page }) => {
  const stillRunning = await timerStillRunsAfter(page, 'Done', '026');
  if (stillRunning) reportBug('Bug-026: The timer keeps running after the status changes to Done');
  expect(stillRunning, 'Bug-026: The timer keeps running after the status changes to Done').toBe(false);
});

// ---------- Bug-027: SHORT TIMER RUNS ARE NOT ROUNDED UP ----------

test('TC_044 - Short timer runs are not rounded up to 1 minute each', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Create a task and open it
  await taskPage.createAndOpenTask(detailTask('027'));

  // 2. Run the timer twice, about 5 seconds each time (about 10 seconds in total)
  for (let run = 1; run <= 2; run++) {
    await taskPage.clickTimer();           // Start
    await taskPage.wait(5);
    await taskPage.clickTimer();           // Stop
  }

  // 3. Expected: less than 1 minute is tracked
  const minutes = await taskPage.trackedMinutes();
  if (minutes >= 1) {
    reportBug(`Bug-027: About 10 seconds were tracked, but it shows ${minutes} minute(s)`);
  }
  expect(minutes, `Bug-027: About 10 seconds were tracked, but it shows ${minutes} minute(s)`).toBe(0);
});

// ---------- Bug-214: BACK FROM A TASK CREATED FROM A TEMPLATE ----------

test('TC_045 - Back from a task created from a template goes to Templates', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Create a task from a template (its page opens)
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createTaskFromTemplate(taskTemplate, projectCode);

  // 2. Click the Back button ("Tasks") at the top
  await taskPage.clickBackToTasks();
  await taskPage.wait(2);

  // 3. Expected: back on the Templates page
  if (!taskPage.currentUrl().includes('/tasks/templates')) {
    reportBug('Bug-214: Back goes to the Tasks page instead of the Templates page');
  }
  await expect(page, 'Bug-214: Back goes to the Tasks page instead of the Templates page').toHaveURL(/\/tasks\/templates/);
});

// ---------- Bug-227: BACK WHILE EDITING A TASK ----------

test('TC_046 - Back while editing a task returns to the task', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Create a task from a template (its page opens) and remember its address
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createTaskFromTemplate(taskTemplate, projectCode);
  const taskUrl = taskPage.currentUrl();

  // 2. Click Edit, then the Back button ("Tasks") at the top
  await taskPage.clickEdit();
  await taskPage.clickBackToTasks();
  await taskPage.wait(2);

  // 3. Expected: back on the task's own page (the page before Edit)
  if (taskPage.currentUrl() !== taskUrl) {
    reportBug('Bug-227: Back while editing does not return to the task page');
  }
  expect(taskPage.currentUrl(), 'Bug-227: Back while editing does not return to the task page').toBe(taskUrl);
});

// ---------- Bug-266 and Bug-267: WHAT A MEMBER CAN CHANGE ----------

// Log in as the member (Gokul) in a new, separate browser window and open the Tasks list of a project
async function openTasksAsMember(browser: Browser, projectCode: string) {
  const member = await loginAsMember(browser);
  const memberTasks = new TaskPage(member.memberPage);
  await memberTasks.openTasksList();
  await memberTasks.filterByProject(projectCode);
  return { member, memberTasks };
}

test('TC_047 - Member cannot assign tasks or change task dates', async ({ page, browser }) => {
  const taskPage = new TaskPage(page);
  const taskName = detailTask('266');

  // 1. Admin: create a task
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, taskName);

  // 2. Member: try to assign it (the "Assign user" button in the list)
  const { member, memberTasks } = await openTasksAsMember(browser, projectCode);
  const canAssign = await memberTasks.canAssign(taskName);

  // 3. Member: try to change the dates (in the task details)
  await memberTasks.openTask(taskName);
  const canChangeDates = await memberTasks.canChangeDates();
  await member.close();

  // 4. Expected: only Managers can do these, so the member cannot
  if (canAssign) reportBug('Bug-266: A member can assign a task to other users');
  if (canChangeDates) reportBug('Bug-266: A member can change task dates');
  expect.soft(canAssign, 'Bug-266: A member can assign a task to other users').toBe(false);
  expect.soft(canChangeDates, 'Bug-266: A member can change task dates').toBe(false);
});

test('TC_048 - Member cannot change the status of a task assigned to someone else', async ({ page, browser }) => {
  const taskPage = new TaskPage(page);
  const taskName = detailTask('267');

  // 1. Admin: create a task and assign it to another user (not the member)
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, taskName);
  await taskPage.filterByProject(projectCode);
  await taskPage.assignTo(taskName, otherUserName);

  // 2. Member: open the task and click its status
  const { member, memberTasks } = await openTasksAsMember(browser, projectCode);
  await memberTasks.openTask(taskName);
  const canChange = await memberTasks.canChangeStatus();
  await member.close();

  // 3. Expected: the member cannot change the status of someone else's task
  if (canChange) {
    reportBug(`Bug-267: A member can change the status of a task assigned to ${otherUserName}`);
  }
  expect(canChange, `Bug-267: A member can change the status of a task assigned to ${otherUserName}`).toBe(false);
});

// ==================== Board And Calendar ====================

// ---------- Bug-236: BOARD GROUP BY PRIORITY ----------

test('TC_049 - Board can be grouped by Priority', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Open the Board and choose Group by Priority
  await taskPage.openBoard();
  await taskPage.groupBy('Priority');

  // 2. Expected: the columns are priorities now, so the status column "TO DO" is gone
  const stillByStatus = await taskPage.boardIsGroupedByStatus();

  // 3. Clean up: group by Status again
  await taskPage.groupBy('Status');

  if (stillByStatus) {
    reportBug('Bug-236: Group by Priority is chosen, but the Board is still grouped by Status');
  }
  expect(stillByStatus, 'Bug-236: Group by Priority is chosen, but the Board is still grouped by Status').toBe(false);
});

// ---------- Bug-237: EXPANDED SUBTASKS ON THE BOARD ----------

test('TC_050 - Expanded subtasks are shown under their parent task on the Board', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const parentName = detailTask('237');

  // 1. Create a task with 2 subtasks
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.createSimpleTask(projectCode, parentName, newTask.subtask1, newTask.subtask2);

  // 2. Open the Board for that project and choose Expanded subtasks
  await taskPage.openBoard();
  await taskPage.filterByProject(projectCode);
  await expect(taskPage.boardCard(parentName)).toBeVisible();
  await taskPage.showSubtasks('Expanded');

  // 3. Expected: the parent card shows its subtasks
  const parentText = await taskPage.boardCard(parentName).innerText();
  const shownUnderParent = parentText.includes(newTask.subtask1) && parentText.includes(newTask.subtask2);

  // 4. Clean up: back to Collapsed (the default)
  await taskPage.showSubtasks('Collapsed');

  if (!shownUnderParent) {
    reportBug('Bug-237: With Expanded subtasks, the subtasks are not shown under their parent task');
  }
  expect(shownUnderParent, 'Bug-237: With Expanded subtasks, the subtasks are not shown under their parent task').toBe(true);
});

// ---------- Bug-255: CALENDAR "N OVERDUE" ----------

test('TC_051 - Clicking "Overdue" shows the overdue tasks', async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Open the Calendar and its right-side panel
  await taskPage.openCalendar();
  await taskPage.openUnscheduledPanel();
  const unscheduledList = taskPage.unscheduledList();
  await expect(unscheduledList).toBeVisible();

  // 2. Click the "N Overdue" chip
  await taskPage.clickOverdueChip();

  // 3. Expected: the overdue tasks are shown instead of the unscheduled ones
  const stillUnscheduled = await unscheduledList.isVisible();
  await taskPage.hidePanel(); // Close the panel
  if (stillUnscheduled) {
    reportBug('Bug-255: Clicking "Overdue" still shows the unscheduled tasks, not the overdue ones');
  }
  expect(stillUnscheduled, 'Bug-255: Clicking "Overdue" still shows the unscheduled tasks, not the overdue ones').toBe(false);
});
