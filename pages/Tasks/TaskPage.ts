import { BasePage } from '../BasePage';
import { Task } from '../types';

export class TaskPage extends BasePage {
  // Get the code of the latest project we created (the newest one is at the top of the list)
  async getLatestProjectCode() {
    await this.page.goto('/projects');
    return await this.page.getByText(/^TEST-\d+$/).first().innerText();
  }

  // Go to the Tasks module and click Add Task
  async openAddTask() {
    await this.page.getByRole('link', { name: 'Tasks', exact: true }).click();
    await this.page.getByRole('button', { name: 'Add Task', exact: true }).click();
  }

  // Click a button in the Create Task pop-up
  async clickButton(name: string) {
    await this.page.getByRole('dialog').getByRole('button', { name: name, exact: true }).click();
  }

  // Pick an option from a small menu
  async pickOption(name: string) {
    await this.page.getByRole('menuitem', { name: name, exact: true }).click();
  }

  // Select the project (by its code) and the milestone
  async selectProjectAndMilestone(projectCode: string, milestoneName: string) {
    await this.page.getByRole('dialog').getByRole('button').nth(1).click(); // Project dropdown
    await this.page.getByText(projectCode, { exact: true }).click();

    await this.clickButton('Milestone');
    await this.page.getByText(milestoneName, { exact: true }).click();
  }

  // Select the project (by its code) and the sprint (Agile projects)
  async selectProjectAndSprint(projectCode: string, sprintName: string) {
    await this.page.getByRole('dialog').getByRole('button').nth(1).click(); // Project dropdown
    await this.page.getByText(projectCode, { exact: true }).click();

    await this.clickButton('Sprint');
    // Pick the sprint from the list below the search box
    await this.page.getByPlaceholder('Search sprints')
      .locator(`xpath=following::*[text()="${sprintName}"][1]`).click();
  }

  // Fill all the task details
  async fillTask(task: Task) {
    // Name and description
    await this.page.getByPlaceholder('Task Name').fill(task.name);
    await this.page.getByPlaceholder('Add description...').fill(task.description);

    // Status
    await this.page.getByRole('dialog').getByRole('button', { name: 'To Do' }).click();
    await this.pickOption(task.status);

    // Assignee
    await this.clickButton('Assignee');
    await this.page.getByPlaceholder('Search or enter email...').fill(task.assignee);
    await this.page.getByText(task.assigneeEmail, { exact: true }).click();

    // Due date (Escape closes the calendar)
    await this.clickButton('Due date');
    await this.page.getByText(task.dueDate, { exact: true }).click();
    await this.page.keyboard.press('Escape');

    // Priority
    await this.clickButton('Medium');
    await this.pickOption(task.priority);

    // Tags
    await this.clickButton('Tags');
    await this.page.getByPlaceholder('Type tag and press enter').fill(task.tag);
    await this.page.keyboard.press('Enter');
    await this.page.keyboard.press('Escape');

    // Time estimate (hours)
    await this.clickButton('Time Estimate');
    await this.page.getByPlaceholder('e.g. 4').fill(task.hours);
    await this.page.keyboard.press('Escape');

    // Points
    await this.clickButton('Points');
    await this.pickOption(task.points);
  }

  // Add 2 subtasks
  async addSubtasks(subtask1: string, subtask2: string) {
    // The "..." button has no name, so we find it as the button just before Templates
    await this.page.getByRole('dialog').getByRole('button', { name: 'Templates' })
      .locator('xpath=preceding::button[1]').click();
    await this.pickOption('Subtasks');

    const box = this.page.getByPlaceholder('Subtask title');
    await box.fill(subtask1);
    await box.press('Enter');
    await this.page.getByText(subtask1, { exact: true }).waitFor();
    await box.fill(subtask2);
    await box.press('Enter');
    await this.page.getByText(subtask2, { exact: true }).waitFor();
  }

  // Click the Create Task button
  async clickCreateTask() {
    await this.clickButton('Create Task');
  }

  // Choose a project from the dropdown at the top of the Tasks page
  async filterByProject(projectCode: string) {
    await this.page.getByRole('main').getByRole('combobox').click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();
  }

  // ---------- TASK DETAILS ----------

  // Open a task from the list by its name (the task details pop-up opens)
  async openTask(taskName: string) {
    await this.page.getByText(taskName, { exact: true }).click();
    await this.page.getByRole('dialog').waitFor();
  }

  // The status button in the task details pop-up (e.g. TO DO, DONE)
  statusButton() {
    return this.page.getByRole('dialog').getByText('Status', { exact: true })
      .locator('xpath=following::*[@role="button"][1]');
  }

  // Change the status: To Do, In Progress, In Review, Blocked, Done
  async changeStatus(status: string) {
    await this.statusButton().click();
    await this.pickOption(status);
  }

  // Track Time button in the task details popup
  trackTimeButton() {
    return this.page.getByRole('dialog').getByRole('button', { name: /(start|stop) tracking/i }); // "Stop tracking time" while it runs
  }

  // Create a task with only a name (no milestone, sprint or points), and 2 subtasks if given
  async createSimpleTask(projectCode: string, taskName: string, subtask1?: string, subtask2?: string) {
    await this.openAddTask();
    await this.page.getByRole('dialog').getByRole('button').nth(1).click(); // Project dropdown
    await this.page.getByText(projectCode, { exact: true }).click();
    await this.page.getByPlaceholder('Task Name').fill(taskName);
    if (subtask1 && subtask2) {
      await this.addSubtasks(subtask1, subtask2);
    }
    await this.clickCreateTask();
    await this.page.getByRole('dialog').waitFor({ state: 'hidden' });
  }

  // ---------- OVERVIEW ----------

  // Go to Tasks and open the Overview tab
  async openOverview() {
    await this.page.goto('/tasks');
    await this.page.getByRole('main').getByRole('button', { name: 'Overview', exact: true }).click();
    await this.page.getByRole('button', { name: 'Add new Folder' }).waitFor();
  }

  // Is the Overview tab still shown?
  async overviewIsShown() {
    return await this.page.getByRole('button', { name: 'Add new Folder' }).count() > 0;
  }

  // The first item under a card title (e.g. 'Docs' -> 'Template Guide')
  firstItemOf(cardTitle: string) {
    return this.page.getByRole('main').getByText(cardTitle, { exact: true }).locator('xpath=following::p[1]');
  }

  // The first item in the Recent card (the one after "View all (251)")
  firstRecentItem() {
    return this.page.getByRole('main').getByText(/^View all \(\d+\)$/).locator('xpath=following::p[1]');
  }

  // "View all (251)" -> 251 (all the tasks)
  async recentTotal() {
    const text = await this.page.getByRole('main').getByText(/^View all \(\d+\)$/).innerText();
    return Number(text.match(/\d+/)![0]);
  }

  // Task counts of the Recent items ("22 tasks (65%)" -> 22)
  async recentItemCounts() {
    const texts = await this.page.getByRole('main').getByText(/^\d+ tasks \(\d+%\)$/).allTextContents();
    return texts.map((text) => Number(text.match(/\d+/)![0]));
  }

  // The names of the first items in Recent, Docs, Bookmarks and Folders
  async overviewFirstItems() {
    return [
      await this.firstRecentItem().innerText(),
      await this.firstItemOf('Docs').innerText(),
      await this.firstItemOf('Bookmarks').innerText(),
      await this.firstItemOf('Folders').innerText(),
    ];
  }

  // Click a button and tell if anything opened (a pop-up or another page)
  async somethingOpensAfterClicking(buttonName: string) {
    await this.page.getByRole('main').getByRole('button', { name: buttonName, exact: true }).click();
    await this.page.waitForTimeout(2000); // Give it time to open
    const popupOpened = await this.page.getByRole('dialog').count() > 0;
    const pageChanged = new URL(this.page.url()).pathname !== '/tasks';
    return popupOpened || pageChanged;
  }

  // ---------- LIST ----------

  // Names of the sprint groups in the List view (e.g. 'Sprint 2')
  async sprintGroupNames() {
    const names = this.page.getByRole('main').getByTitle(/^(Collapse|Expand) sprint$/).locator('xpath=following-sibling::p[1]');
    await names.first().waitFor();
    await this.page.waitForLoadState('networkidle'); // Wait until all the groups are loaded
    return await names.allTextContents();
  }

  // Click the Add Task button at the top of the Tasks page (the Create Task form opens)
  async clickAddTask() {
    await this.page.getByRole('button', { name: 'Add Task', exact: true }).click();
    await this.page.getByRole('dialog').waitFor();
  }

  // The project shown in the Create Task form
  createTaskProject() {
    return this.page.getByRole('dialog').getByRole('button').nth(1);
  }

  // Close the Create Task form with its X button (top right)
  async closeCreateTask() {
    await this.page.getByRole('dialog').getByRole('button').first().click();
    await this.page.getByRole('dialog').waitFor({ state: 'hidden' });
  }

  // ---------- TASK DETAILS: TIMER, SUBTASKS ----------

  // Create a new task in the latest project, then open its details. Returns the project code
  async createAndOpenTask(taskName: string) {
    const projectCode = await this.getLatestProjectCode();
    await this.createSimpleTask(projectCode, taskName);
    await this.filterByProject(projectCode);
    await this.openTask(taskName);
    return projectCode;
  }

  // Is the timer running? (the button says "Stop tracking time" while it runs)
  async timerIsRunning() {
    const label = await this.trackTimeButton().getAttribute('aria-label');
    return (label ?? '').startsWith('Stop');
  }

  // Click the timer button (starts it, or stops it if it is running)
  async clickTimer() {
    await this.trackTimeButton().click();
    await this.page.waitForTimeout(2000);
  }

  // Stop the timer if it is still running (clean-up at the end of a test)
  async stopTimerIfRunning() {
    if (await this.timerIsRunning()) {
      await this.clickTimer();
    }
  }

  // Tracked minutes shown on the timer button when it is stopped ("3m" -> 3, "1h 5m" -> 65, "Start" -> 0)
  async trackedMinutes() {
    const text = await this.trackTimeButton().innerText();
    const hours = Number(text.match(/(\d+)\s*h/)?.[1] ?? 0);
    const minutes = Number(text.match(/(\d+)\s*m/)?.[1] ?? 0);
    return hours * 60 + minutes;
  }

  // Add a subtask from the task details
  async addSubtaskInDetails(name: string) {
    await this.page.getByRole('dialog').getByRole('button', { name: 'Add subtask', exact: true }).click();
    await this.page.getByPlaceholder('Subtask name... Press Enter').fill(name);
    await this.page.getByPlaceholder('Subtask name... Press Enter').press('Enter');
  }

  // ---------- TASK TEMPLATES ----------

  // Create a task from a template on the Templates page (the new task's page opens)
  async createTaskFromTemplate(templateName: string, projectCode: string) {
    await this.page.goto('/tasks/templates');
    const title = this.page.getByRole('heading', { name: templateName, exact: true });
    await title.locator('xpath=following::*[@role="combobox"][1]').click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).first().click();
    await title.locator('xpath=following::button[normalize-space()="Create task"][1]').click();
    await this.page.waitForURL(/\/tasks\/[0-9a-f-]{36}/);
  }

  // ---------- LIST ROW ----------

  // The "Assign user" button on a task's row in the List view
  assignButtonOf(taskName: string) {
    return this.page.getByRole('main').getByText(taskName, { exact: true })
      .locator('xpath=ancestor::*[.//*[@aria-label="Assign user"]][1]').getByLabel('Assign user');
  }

  // Assign a task to a user from the List view
  async assignTo(taskName: string, userName: string) {
    await this.assignButtonOf(taskName).click();
    await this.page.locator('.MuiPopover-paper, .MuiPopper-root').getByText(userName, { exact: true }).first().click();
    await this.page.keyboard.press('Escape');
  }

  // ---------- BOARD ----------

  // Choose how the Board is grouped (Status, Assignee, Priority, ...)
  async groupBy(option: string) {
    await this.page.getByRole('main').getByRole('button', { name: /^Group:/ }).click();
    await this.page.getByText('Group by', { exact: true }).locator('xpath=following::button[1]').click();
    await this.page.getByText(option, { exact: true }).last().click();
    await this.page.waitForTimeout(2000);
    await this.page.keyboard.press('Escape');
  }

  // Choose how subtasks are shown on the Board (Collapsed, Expanded, Separate)
  async showSubtasks(option: string) {
    await this.page.getByRole('main').getByRole('button', { name: 'Subtasks', exact: true }).click();
    await this.page.getByText(option, { exact: true }).click();
    await this.page.waitForTimeout(2000);
    await this.page.keyboard.press('Escape');
  }

  // A card on the Board, found by its task name
  boardCard(taskName: string) {
    return this.page.getByRole('main').locator('[draggable="true"]').filter({ hasText: taskName });
  }

  // Try to change the task's status (in its details). Returns the status shown afterwards, e.g. "DONE"
  async tryStatus(status: string) {
    await this.statusButton().click();
    const option = this.page.getByRole('menuitem', { name: status, exact: true });
    if (await option.isVisible() && await option.isEnabled()) {
      await option.click();
    } else {
      await this.pressKey('Escape'); // The option is not allowed
    }
    await this.wait(3);
    return (await this.statusButton().innerText()).trim();
  }

  // The project dropdown at the top of the Tasks page
  projectFilter() {
    return this.page.getByRole('main').getByRole('combobox');
  }

  // ---------- MORE BUG TEST STEPS ----------

  // Open the Tasks list
  async openTasksList() {
    await this.page.goto('/tasks');
  }

  // Open the Board view and wait for its columns
  async openBoard() {
    await this.page.goto('/tasks?view=board');
    await this.textInMain('TO DO').first().waitFor();
  }

  // Open the Calendar view
  async openCalendar() {
    await this.page.goto('/tasks?view=calendar');
  }

  // Overview: choose a project and wait until the Recent card shows its numbers
  async chooseOverviewProject(projectCode: string) {
    const viewAll = this.textInMain(/^View all/);
    const before = await viewAll.innerText();
    await this.filterByProject(projectCode);
    const sameText = new RegExp(`^${before.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    await viewAll.filter({ hasNotText: sameText }).waitFor(); // the numbers have changed
  }

  // Overview: click the first item of a card (e.g. 'Docs', 'Folders')
  async clickFirstItemOf(cardTitle: string) {
    await this.firstItemOf(cardTitle).click();
  }

  // Overview: click the first bookmark. Returns true if it opened in a new tab (the tab is closed again)
  async clickFirstBookmark() {
    const newTab = this.page.waitForEvent('popup', { timeout: 5000 }).catch(() => null);
    await this.firstItemOf('Bookmarks').click();
    const popup = await newTab;
    if (popup) await popup.close();
    return popup !== null;
  }

  // Overview: the Auto refresh button and the "Refreshed: ..." text
  autoRefreshButton() {
    return this.page.getByRole('main').getByRole('button', { name: /^Auto refresh/ });
  }
  refreshedText() {
    return this.textInMain(/Refreshed:/);
  }
  async clickAutoRefresh() {
    await this.autoRefreshButton().click();
  }

  // Overview: click Add card
  async clickAddCard() {
    await this.page.getByRole('main').getByRole('button', { name: 'Add card', exact: true }).click();
  }

  // Create Task form: try to click the project box (a locked box cannot be clicked, so that is not an error)
  async tryClickCreateTaskProject() {
    await this.createTaskProject().click({ timeout: 5000 }).catch(() => {});
    await this.wait(1);
  }

  // The "Search projects..." box (shown when a project list opens)
  projectSearchBox() {
    return this.page.getByPlaceholder('Search projects...');
  }

  // Create Task form: the Task Name box
  taskNameBox() {
    return this.popup().getByPlaceholder('Task Name');
  }
  async fillTaskName(name: string) {
    await this.taskNameBox().fill(name);
  }

  // Task page: click the Back button ("Tasks") at the top
  async clickBackToTasks() {
    await this.page.getByRole('main').getByRole('link', { name: 'Tasks', exact: true }).click();
  }

  // Task page: click Edit
  async clickEdit() {
    await this.page.getByRole('main').getByRole('button', { name: 'Edit', exact: true }).click();
  }

  // Tasks list: try to assign a task. Returns true if the list of users opened (then closes it)
  async canAssign(taskName: string) {
    await this.assignButtonOf(taskName).click({ timeout: 5000 }).catch(() => {}); // A locked button cannot be clicked
    await this.wait(1.5);
    const opened = await this.page.locator('.MuiPopover-paper, .MuiPopper-root').getByText('Unassigned', { exact: true }).isVisible();
    await this.pressKey('Escape'); // Close without choosing
    return opened;
  }

  // Task details: try to change the dates. Returns true if the date picker opened (then closes it)
  async canChangeDates() {
    await this.popup().getByRole('button', { name: 'Start → Due' }).click({ timeout: 5000 }).catch(() => {});
    await this.wait(1.5);
    const opened = await this.text('This weekend', true).isVisible();
    await this.pressKey('Escape'); // Close without choosing
    return opened;
  }

  // Task details: try to change the status. Returns true if "In Review" can be chosen (then closes the menu)
  async canChangeStatus() {
    await this.statusButton().click({ timeout: 5000 }).catch(() => {}); // A locked status cannot be clicked
    await this.wait(1.5);
    const inReview = this.page.getByRole('menuitem', { name: 'In Review' });
    const canChange = await inReview.isVisible() && await inReview.isEnabled();
    await this.pressKey('Escape'); // Close without choosing
    return canChange;
  }

  // Board: true if the board still has the status column "TO DO"
  async boardIsGroupedByStatus() {
    return await this.page.getByRole('main').locator('span', { hasText: /^TO DO$/ }).count() > 0;
  }

  // Calendar: open the right-side panel with the unscheduled tasks
  async openUnscheduledPanel() {
    await this.page.getByRole('main').getByRole('button', { name: /^Unscheduled \(\d+\)$/ }).click();
  }

  // Calendar: the title of the unscheduled list, e.g. "Unscheduled Task (5)"
  unscheduledList() {
    return this.text(/^Unscheduled Task \(\d+\)$/);
  }

  // Calendar: click the "N Overdue" chip
  async clickOverdueChip() {
    await this.text(/^\d+ Overdue$/).click();
    await this.wait(2);
  }

  // Calendar: close the right-side panel
  async hidePanel() {
    await this.page.getByRole('button', { name: 'Hide', exact: true }).click();
  }
}
