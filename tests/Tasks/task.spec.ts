/**
 * Module : Tasks
 * File   : task.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_026  (1 test)
 * Pages  : pages/Tasks/TaskPage.ts
 * Data   : test-data/Tasks/taskData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Tasks/task.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { newTask } from '../../test-data/Tasks/taskData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new TaskPage(page).openDashboard();
});

// ---------- ADD TASK ----------

test('TC_026 - Verify track time button is disabled when task status is To Do', { tag: '@regression' }, async ({ page }) => {
  const taskPage = new TaskPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Tasks and click Add Task
  await taskPage.openAddTask();

  // 3. Select the project and the milestone
  await taskPage.selectProjectAndMilestone(projectCode, newTask.milestone);

  // 4. Fill the task details
  await taskPage.fillTask(newTask);

  // 5. Add 2 subtasks
  await taskPage.addSubtasks(newTask.subtask1, newTask.subtask2);

  // 6. Create the task
  await taskPage.clickCreateTask();

  // 7. Check that the task was created
  await expect(taskPage.popup()).toBeHidden(); // The pop-up closes

  // 8. Filter the tasks by our project
  await taskPage.filterByProject(projectCode);
  await expect(taskPage.projectFilter()).toHaveValue(new RegExp(projectCode)); // Our project is selected

 // 9. Check that the task is displayed in that project
await expect(taskPage.text(newTask.name, true)).toBeVisible();

// 10. Open the newly created task
await taskPage.openTask(newTask.name);

// 11. Check that the task status is TODO
await expect(taskPage.statusButton()).toHaveText(/todo/i);

// 12. Check that Track Time is disabled (if it is enabled, it is a bug)
if (await taskPage.trackTimeButton().isEnabled()) {
  test.info().annotations.push({ type: 'Bug', description: 'Track time button is enabled when the status is To Do' });
}
await expect(taskPage.trackTimeButton(), 'Bug-022: Track time button is enabled when the status is To Do').toBeDisabled();
-

// ---------- ASSIGN TO GOKUL, GOKUL MARKS IT DONE ----------

/*test('Assign a task and the assignee marks it Done', async ({ page, browser }) => {
  const taskPage = new TaskPage(page);

  // 1. Admin: create a task and assign it to Gokul
  const projectCode = await taskPage.getLatestProjectCode();
  await taskPage.openAddTask();
  await taskPage.selectProjectAndMilestone(projectCode, assigneeTask.milestone);
  await taskPage.fillTask(assigneeTask); // The assignee is Gokul in taskData
  await taskPage.clickCreateTask();
  await expect(page.getByRole('dialog')).toBeHidden(); // The pop-up closes

  // 2. Gokul: log in, in a new and separate browser window
  const assigneeWindow = await browser.newContext({
    baseURL: 'https://momentumdemo.inaivia.com',
    storageState: { cookies: [], origins: [] }, // Start logged out (not as admin)
  });
  const assigneePage = await assigneeWindow.newPage();
  const assigneeLogin = new LoginPage(assigneePage);
  await assigneeLogin.open();
  await assigneeLogin.login(assigneeUser.email, assigneeUser.password);
  await expect(assigneePage).not.toHaveURL(/login/, { timeout: 60_000 }); // Wait up to 1 minute for login

  // 3. Gokul: open the task and change the status to Done
  const assigneeTasks = new TaskPage(assigneePage);
  await assigneePage.goto('/tasks');
  await assigneeTasks.filterByProject(projectCode);
  await assigneeTasks.openTask(assigneeTask.name);
  await assigneeTasks.changeStatus('Done');
  await expect(assigneeTasks.statusButton()).toHaveText(/done/i);
  await assigneeWindow.close(); // Close Gokul's window

  // 4. Admin: open the same task and check that the status is Done
  await page.goto('/tasks');
  await taskPage.filterByProject(projectCode);
  await taskPage.openTask(assigneeTask.name);
  await expect(taskPage.statusButton()).toHaveText(/done/i);*/
await taskPage.wait(5); // Wait 5 seconds
});
