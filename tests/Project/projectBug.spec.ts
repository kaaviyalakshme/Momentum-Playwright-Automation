/**
 * Module : Projects
 * File   : projectBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_015 to TC_025  (11 tests)
 * Pages  : pages/Login/LoginPage.ts, pages/Project/GuidedSetup.ts, pages/Project/ProjectPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Project/projectData.ts, test-data/users.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Project/projectBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { ProjectPage } from '../../pages/Project/ProjectPage';
import { GuidedSetup } from '../../pages/Project/GuidedSetup';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { PlanPage } from '../../pages/PlanGantt/PlanPage';
import { bugData, bugProject } from '../../test-data/Project/projectData';
import { loginAsMember } from '../../utils/memberLogin';
import { reportBug } from '../../utils/bug';

// Run these tests one by one, so the site is not overloaded
test.describe.configure({ mode: 'default' });

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new ProjectPage(page).openDashboard();
});

// =====================================================================
// ---------- BUG TEST CASES (each test fails while its bug is there) ----------
// =====================================================================

// ---------- Bug-002: VIEW IN BOARD SHOWS ONLY THAT SPRINT ----------

test('TC_015 - View in Board shows only the selected sprint tasks', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Open the Agile project and read how many tasks the first sprint has (e.g. "0/1" = 1 task)
  await projectPage.openByUrl(bugData.agileProjectUrl);
  const scope = await projectPage.valueOf('TASKS SCOPE').innerText();
  const sprintTasks = Number(scope.split('/')[1]);

  // 2. Click View in Board for that sprint
  await projectPage.clickViewInBoard();

  // 3. Expected: the board shows only that sprint's tasks
  const boardTasks = await projectPage.boardTaskCount();
  if (boardTasks !== sprintTasks) {
    reportBug(`Bug-002: View in Board shows ${boardTasks} tasks, but the sprint has only ${sprintTasks}`);
  }
  expect(boardTasks, `Bug-002: View in Board shows ${boardTasks} tasks, but the sprint has only ${sprintTasks}`).toBe(sprintTasks);
});

// ---------- Bug-030: TEMPLATE KEEPS THE METHODOLOGY ----------

test('TC_016 - Project created from a template keeps the Agile methodology', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Capture a template from the Agile project
  await projectPage.captureTemplate(bugData.agileProjectCode, bugData.templateName);

  // 2. Use the template to create a new project
  await projectPage.useTemplate(bugData.templateName, bugData.templateProjectCode, bugData.templateProjectName);

  // 3. Expected: the new project is Agile, like the source project
  await projectPage.openProjectsList();
  const row = projectPage.projectRow(bugData.templateProjectCode);
  await expect(row).toBeVisible({ timeout: 30_000 });
  if (!(await row.innerText()).includes('Agile')) {
    reportBug('Bug-030: The project created from the template does not keep the Agile methodology');
  }
  await expect(row, 'Bug-030: The project created from the template does not keep the Agile methodology').toContainText('Agile');
});

// ---------- Bug-079: GUIDED SETUP BACK ARROW ----------

test('TC_017 - Guided setup Back arrow goes to the previous step', async ({ page }) => {
  const guidedSetup = new GuidedSetup(page);
  const project = bugProject('079');

  // 1. Fill step 1 and go to step 2
  await guidedSetup.openPage();
  await guidedSetup.fillBox('Project code', project.code);
  await guidedSetup.fillBox('Project name', project.name);
  await guidedSetup.clickNext();
  await expect(guidedSetup.text('Add the milestones')).toBeVisible(); // Step 2

  // 2. Click the Back arrow at the top
  await guidedSetup.clickBackArrow();
  await guidedSetup.wait(2);

  // 3. Expected: back on step 1 with the code still filled
  if (!guidedSetup.currentUrl().includes('/wizard')) {
    reportBug('Bug-079: The Back arrow in step 2 goes to the Projects page instead of step 1');
  }
  await expect(page, 'Bug-079: The Back arrow in step 2 goes to the Projects page instead of step 1').toHaveURL(/\/wizard/);
  await expect(guidedSetup.getBox('Project code')).toHaveValue(project.code);
});

// ---------- Bug-098: BACK FROM PLAN & GANTT ----------

test('TC_018 - Plan & Gantt opened from a project has a Back button', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  const planPage = new PlanPage(page);

  // 1. Open the Waterfall project and click Open Plan & Gantt
  await projectPage.openByUrl(bugData.waterfallProjectUrl);
  await projectPage.clickOpenPlanGantt();

  // 2. Expected: a Back button to return to the project
  const backButton = planPage.backButton();
  await planPage.wait(3); // Give the page time to load
  if (await backButton.count() === 0) {
    reportBug('Bug-098: There is no Back button on Plan & Gantt to return to the project');
  }
  await expect(backButton.first(), 'Bug-098: There is no Back button on Plan & Gantt to return to the project').toBeVisible();
});

// ---------- Bug-110: TASKS EXECUTION COUNT ----------

test('TC_019 - Tasks Execution card shows the correct task count', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  const taskPage = new TaskPage(page);
  const project = bugProject('110');

  // 1. Create a new project and add 1 task (To Do) with 2 subtasks
  await projectPage.createAndOpen(project);
  await taskPage.createSimpleTask(project.code, bugData.taskName, bugData.subtask1, bugData.subtask2);

  // 2. Open the project again
  await projectPage.openProjectsList();
  await projectPage.openProjectByName(project.name);

  // 3. Expected: "0 of 1 tasks completed" (the 2 subtasks are part of the task, not separate tasks)
  const card = projectPage.text(/tasks completed/);
  const cardText = await card.innerText();
  if (cardText !== '0 of 1 tasks completed') {
    reportBug(`Bug-110: Tasks Execution shows "${cardText}", but the project has only 1 task (with 2 subtasks)`);
  }
  await expect(card, `Bug-110: Tasks Execution shows "${cardText}", but the project has only 1 task (with 2 subtasks)`).toHaveText('0 of 1 tasks completed');
});

// ---------- Bug-125: EXPENSES FILTER ----------

test('TC_020 - Expenses filter shows only the selected category', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  const project = bugProject('125');

  // 1. Create a new project and add a Consulting expense
  await projectPage.createAndOpen(project);
  await projectPage.openTab('Budget & Cost');
  await projectPage.addExpense(bugData.expense);

  // 2. Filter by a different category (Hardware)
  await projectPage.filterExpenses('Hardware');

  // 3. Expected: the Consulting expense is hidden
  const expense = projectPage.text(bugData.expense.description);
  if (await expense.count() > 0) {
    reportBug('Bug-125: The Hardware filter still shows a Consulting expense');
  }
  await expect(expense, 'Bug-125: The Hardware filter still shows a Consulting expense').toHaveCount(0);
});

// ---------- Bug-132: MANAGE SPRINTS IN BOARDS ----------

test('TC_021 - Manage Sprints in Boards opens only this project', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Open the Agile project and click Manage Sprints in Boards
  await projectPage.openByUrl(bugData.agileProjectUrl);
  await projectPage.clickManageSprints();

  // 2. Expected: the board is filtered to this project
  await expect(projectPage.taskProjectFilter()).toBeVisible();
  if (!(await projectPage.taskProjectFilter().inputValue()).includes(bugData.agileProjectCode)) {
    reportBug('Bug-132: Manage Sprints in Boards shows all projects, not only this project');
  }
  await expect(projectPage.taskProjectFilter(), 'Bug-132: Manage Sprints in Boards shows all projects, not only this project').toHaveValue(new RegExp(bugData.agileProjectCode));
});

// ---------- Bug-139: SPRINT VIEW IN BOARD ----------

test('TC_022 - Sprint View in Board opens only this project', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Open the Agile project and click View in Board on a sprint
  await projectPage.openByUrl(bugData.agileProjectUrl);
  await projectPage.clickViewInBoard();

  // 2. Expected: the board is filtered to this project
  await expect(projectPage.taskProjectFilter()).toBeVisible();
  if (!(await projectPage.taskProjectFilter().inputValue()).includes(bugData.agileProjectCode)) {
    reportBug('Bug-139: Sprint View in Board shows boards from all projects');
  }
  await expect(projectPage.taskProjectFilter(), 'Bug-139: Sprint View in Board shows boards from all projects').toHaveValue(new RegExp(bugData.agileProjectCode));
});

// ---------- Bug-143: BACKLOG HEALTH ----------

test('TC_023 - Backlog Health does not count unestimated tasks as ready', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  const taskPage = new TaskPage(page);
  const project = bugProject('143', 'Agile');

  // 1. Create a new Agile project and add 1 task with no story points (in the backlog)
  await projectPage.createAndOpen(project);
  await taskPage.createSimpleTask(project.code, bugData.taskName);

  // 2. Open the project again
  await projectPage.openProjectsList();
  await projectPage.openProjectByName(project.name);

  // 3. Expected: 0 stories are ready, because the only task has no story points
  const ready = projectPage.text(/refined stories ready for sprint staging/);
  const readyText = await ready.innerText();
  if (!readyText.startsWith('0 ')) {
    reportBug(`Bug-143: Backlog Health says "${readyText}", but the only task has no story points`);
  }
  await expect(ready, `Bug-143: Backlog Health says "${readyText}", but the only task has no story points`).toHaveText(/^0 refined/);
});

// ---------- Bug-146: ESTIMATED TARGET LAUNCH ----------

test('TC_024 - Estimated Target Launch is not before the start date', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Open the Agile project with no end date and go to Key Info & Team
  await projectPage.openByUrl(bugData.noEndDateProjectUrl);
  await projectPage.openTab('Key Info');

  // 2. Read the start date and the target launch date
  const startText = await projectPage.valueOf('START DATE').innerText();
  const launchText = await projectPage.valueOf('ESTIMATED TARGET LAUNCH').innerText();

  // 3. Expected: "Not Set", or a date that is not before the start date
  const launchIsBeforeStart = launchText !== 'Not Set' && new Date(launchText) < new Date(startText);
  if (launchIsBeforeStart) {
    reportBug(`Bug-146: Target launch (${launchText}) is before the start date (${startText})`);
  }
  expect(launchIsBeforeStart, `Bug-146: Target launch (${launchText}) is before the start date (${startText})`).toBe(false);
});

// ---------- Bug-268: MEMBER SEES ONLY ASSIGNED PROJECTS ----------

test('TC_025 - Member sees only assigned projects in the Projects list', async ({ page, browser }) => {
  const projectPage = new ProjectPage(page);

  // 1. Admin: count all the projects (e.g. "Showing 1 to 25 of 32 entries" = 32)
  await projectPage.openProjectsList();
  const adminTotal = await projectPage.totalProjects();

  // 2. Log in as the member (Gokul), in a new and separate browser window
  const member = await loginAsMember(browser);
  const memberProjects = new ProjectPage(member.memberPage);

  // 3. Member: count the projects he can see
  await memberProjects.openProjectsList();
  const memberTotal = await memberProjects.totalProjects();

  // 4. Member: search for a project he is not assigned to
  await memberProjects.searchProjects(bugData.notAssignedProject);
  const otherProject = memberProjects.textInMain(bugData.notAssignedProject, true);
  const seesOtherProject = await otherProject.count() > 0;

  // 5. Expected: he sees fewer projects than admin, and not the project he is not assigned to
  const message = `Bug-268: Member sees ${memberTotal} of ${adminTotal} projects` +
    (seesOtherProject ? `, including "${bugData.notAssignedProject}", which is not assigned to him` : '');
  if (memberTotal >= adminTotal || seesOtherProject) {
    reportBug(message);
  }
  expect(memberTotal, message).toBeLessThan(adminTotal);
  expect(seesOtherProject, message).toBe(false);

  await member.close();
});
