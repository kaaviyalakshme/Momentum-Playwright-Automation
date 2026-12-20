import { BasePage } from '../BasePage';
import { ProjectEdit } from '../types';

export class ProjectPage extends BasePage {
  // Open the New project page
  async open() {
    await this.page.goto('/projects/new');
    // Wait until the form is fully ready (the * appears a moment after the form)
    await this.page.getByText('Start Date *', { exact: true }).waitFor();
  }

  // Find the input box that comes just after a label
  getBox(label: string) {
    return this.page.getByText(label, { exact: true }).locator('xpath=following::input[1]');
  }

  // Fill the required fields
  async fillDetails(project: { code: string; name: string; status: string; startDate: string; manager: string }) {
    // Text boxes
    await this.getBox('Project code').fill(project.code);
    await this.getBox('Project name').fill(project.name);

    // Status dropdown: open it, then pick an option
    await this.getBox('Status *').click();
    await this.page.getByRole('option', { name: project.status }).click();

    // Start Date (the first date box on the page)
    await this.page.getByPlaceholder('dd-mm-yyyy').first().fill(project.startDate);

    // Manager dropdown: open it, then pick a person
    await this.page.getByPlaceholder('Select a manager or owner').click();
    await this.page.getByRole('option').filter({ hasText: project.manager }).click();
  }

  // Choose Waterfall or Agile
  async selectMethodology(methodology: string) {
    await this.getBox('Methodology').click();
    await this.page.getByRole('option', { name: methodology, exact: true }).click();
  }

  // Click the Create project button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create project' }).click();
  }

  // ---------- EDIT PROJECT ----------

  // Open the projects list and click the project with this code
  async openProject(code: string) {
    await this.page.goto('/projects');
    await this.page.getByRole('row').filter({ hasText: code }).getByRole('link').click();
  }

  // Click the project with this name in the projects list
  async openProjectByName(name: string) {
    await this.page.getByRole('link', { name: name, exact: true }).click();
  }

  // Click the Edit button (the Edit project pop-up opens)
  async clickEdit() {
    await this.page.getByRole('button', { name: 'Edit', exact: true }).click();
  }

  // Find the box that comes just after a label in the Edit pop-up
  getEditBox(label: string) {
    return this.page.getByRole('dialog').getByText(label, { exact: true })
      .locator('xpath=(following::input | following::textarea)[1]');
  }

  // Open a dropdown and pick an option
  async pick(label: string, option: string) {
    await this.getEditBox(label).click();
    await this.page.getByRole('option', { name: option }).click();
  }

  // Give values for all the fields
  async fillEditForm(data: ProjectEdit) {
    await this.getEditBox('Project name').fill(data.name);
    await this.getEditBox('Description').fill(data.description);
    await this.pick('Status *', data.status);
    await this.pick('Priority', data.priority);
    await this.pick('Project Type', data.projectType);
    await this.pick('Health Status', data.healthStatus);
    await this.getEditBox('Start Date *').fill(data.startDate);
    await this.getEditBox('End Date').fill(data.endDate);
    await this.pick('Manager / Owner *', data.manager);
    await this.pick('Team Members', data.teamMember);
    await this.getEditBox('Budget').fill(data.budget);
    await this.getEditBox('Hourly rate').fill(data.hourlyRate);
    await this.pick('Billing Type', data.billingType);
    await this.getEditBox('Client').fill(data.client);
  }
  
  // Click the Save changes button
  async clickSave() {
    await this.page.getByRole('button', { name: 'Save changes' }).click();
  }

  // ---------- MILESTONES ----------

  // Open the Add Milestone pop-up, fill it and save
  async addMilestone(milestone: { name: string; dueDate: string; description: string }) {
    await this.page.getByRole('button', { name: 'Add Milestone', exact: true }).click();

    const popup = this.page.getByRole('dialog');
    await popup.getByPlaceholder('e.g. Phase 1 Architecture Review').fill(milestone.name);
    await popup.getByPlaceholder('dd-mm-yyyy').fill(milestone.dueDate);
    await popup.getByPlaceholder('Optional notes or deliverables').fill(milestone.description);
    await popup.getByRole('button', { name: 'Add Milestone', exact: true }).click();

    // Wait until the pop-up closes
    await popup.waitFor({ state: 'hidden' });
  }

  // ---------- SPRINTS (Agile projects) ----------

  // Open the Create Sprint pop-up, fill it and save
  async addSprint(sprint: { name: string; startDate: string; endDate: string; goal: string }) {
    await this.page.getByRole('button', { name: 'Create Sprint', exact: true }).first().click();

    const popup = this.page.getByRole('dialog');
    await popup.getByPlaceholder('e.g. Sprint 2').fill(sprint.name);
    await popup.getByPlaceholder('dd-mm-yyyy').nth(0).fill(sprint.startDate);
    await popup.getByPlaceholder('dd-mm-yyyy').nth(1).fill(sprint.endDate);
    await popup.getByPlaceholder('Key outcome or deliverable').fill(sprint.goal);
    await popup.getByRole('button', { name: 'Create Sprint', exact: true }).click();

    // Wait until the pop-up closes
    await popup.waitFor({ state: 'hidden' });
  }

  // ---------- BUG TEST CASES ----------

  // Create a project and open its page
  async createAndOpen(project: { code: string; name: string; status: string; startDate: string; manager: string; methodology: string }) {
    await this.open();
    await this.selectMethodology(project.methodology);
    await this.fillDetails(project);
    await this.clickCreate();
    await this.page.waitForURL(/\/projects$/);
    await this.openProjectByName(project.name);
  }

  // Click a tab on the project page (e.g. 'Budget & Cost', 'Key Info')
  async openTab(name: string) {
    await this.page.getByRole('tab', { name: new RegExp(name) }).click();
  }

  // The value shown just below a label (e.g. 'START DATE', 'TASKS SCOPE')
  valueOf(label: string) {
    return this.page.getByText(label, { exact: true }).first().locator('xpath=following::p[1]');
  }

  // The project dropdown at the top of the Tasks page
  taskProjectFilter() {
    return this.page.getByRole('main').getByRole('combobox').first();
  }

  // Total number of tasks on the board (adds up the count of every column, e.g. "157 tasks")
  async boardTaskCount() {
    const counts = this.page.getByRole('main').getByLabel(/^\d+ tasks$/);
    await counts.first().waitFor();
    await this.page.waitForLoadState('networkidle'); // Wait until all the tasks are loaded
    const numbers = await counts.allTextContents();
    return numbers.reduce((total, n) => total + Number(n), 0);
  }

  // Budget & Cost tab: add an expense with Quick Add
  async addExpense(expense: { description: string; category: string; amount: string }) {
    await this.page.getByPlaceholder('Description (e.g., Staging DB, Cloud Licenses)').fill(expense.description);
    await this.page.getByPlaceholder('Category').locator('xpath=following::button[@aria-label="Open"][1]').click();
    await this.page.getByRole('option', { name: expense.category, exact: true }).click();
    await this.page.getByPlaceholder('0.00').fill(expense.amount);
    await this.page.getByRole('button', { name: 'Add', exact: true }).click();
    await this.page.getByText(expense.description).waitFor();
  }

  // Templates page: capture a template from a project
  async captureTemplate(sourceCode: string, templateName: string) {
    await this.page.goto('/projects/templates');
    await this.page.getByText('Source project', { exact: true }).locator('xpath=following::*[@role="combobox"][1]').click();
    await this.page.getByRole('option').filter({ hasText: sourceCode }).click();
    await this.page.getByText('Template name', { exact: true }).locator('xpath=following::input[1]').fill(templateName);
    await this.page.getByRole('button', { name: 'Capture', exact: true }).click();
    await this.page.getByRole('heading', { name: templateName, exact: true }).waitFor();
  }

  // Templates page: create a new project from a template
  async useTemplate(templateName: string, code: string, name: string) {
    const title = this.page.getByRole('heading', { name: templateName, exact: true });
    await title.locator('xpath=following::input[1]').fill(code); // New code
    await title.locator('xpath=following::input[2]').fill(name); // New project name
    await title.locator('xpath=following::button[normalize-space()="Use"][1]').click();
  }

  // Open the Projects list
  async openProjectsList() {
    await this.page.goto('/projects');
  }

  // Type in a box of the New Project form, found by its label
  async fillBox(label: string, value: string) {
    await this.getBox(label).fill(value);
  }

  // Type the start date in the New Project form
  async fillStartDate(date: string) {
    await this.page.getByPlaceholder('dd-mm-yyyy').first().fill(date);
  }

  // The red "Required" message under the Project name box
  requiredMessage() {
    return this.page.locator('p.MuiFormHelperText-root').filter({ hasText: /^Required$/ });
  }

  // Open a saved project straight from its address (the addresses are in projectData.ts)
  async openByUrl(url: string) {
    await this.page.goto(url);
  }

  // Click "View in Board" on the first sprint, and wait for the board
  async clickViewInBoard() {
    await this.page.getByRole('link', { name: 'View in Board →' }).first().click();
    await this.page.waitForURL(/view=board/);
  }

  // Click "Manage Sprints in Boards", and wait for the board
  async clickManageSprints() {
    await this.page.getByRole('link', { name: 'Manage Sprints in Boards' }).click();
    await this.page.waitForURL(/view=board/);
  }

  // Click "Open Plan & Gantt", and wait for the plan
  async clickOpenPlanGantt() {
    await this.page.getByRole('link', { name: /Open Plan & Gantt/ }).click();
    await this.page.waitForURL(/\/plan/);
  }

  // A project's row in the Projects list
  projectRow(projectCode: string) {
    return this.page.getByRole('row').filter({ hasText: projectCode });
  }

  // Click a category filter on the expenses (e.g. Hardware)
  async filterExpenses(category: string) {
    await this.page.getByRole('button', { name: category, exact: true }).click();
    await this.wait(2);
  }

  // The total number of projects in the list ("Showing 1 to 25 of 32 entries" -> 32)
  async totalProjects() {
    const footer = this.text(/^Showing .* entries$/);
    await footer.waitFor();
    return Number((await footer.innerText()).match(/of (\d+) entries/)![1]);
  }

  // Type in the search box of the Projects list
  async searchProjects(text: string) {
    await this.page.getByRole('main').getByPlaceholder('Search...').fill(text);
    await this.wait(3); // Give the list time to update
  }
}
