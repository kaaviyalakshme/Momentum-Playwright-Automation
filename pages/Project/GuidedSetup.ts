import { BasePage } from '../BasePage';
import { GuidedProject, GuidedMilestone, GuidedTask } from '../types';

export class GuidedSetup extends BasePage {
  // Go to the Projects module and click Guided setup
  async open() {
    await this.page.getByRole('link', { name: 'Projects', exact: true }).first().click();
    await this.page.getByRole('link', { name: 'Guided setup' }).click();
  }

  // Find the text box that comes just after a label
  getBox(label: string) {
    return this.page.getByRole('main').getByText(label, { exact: true })
      .locator('xpath=(following::input | following::textarea)[1]');
  }

  // Open the dropdown that comes just after a label, then pick an option
  async pick(label: string, option: string) {
    await this.page.getByRole('main').getByText(label, { exact: true })
      .locator('xpath=following::*[@role="combobox"][1]').click();
    await this.page.getByRole('option').filter({ hasText: option }).click();
  }

  // Click the Next button
  async clickNext() {
    await this.page.getByRole('button', { name: 'Next', exact: true }).click();
  }

  // Step 1: Project
  async fillProject(project: GuidedProject) {
    await this.getBox('Project code').fill(project.code);
    await this.getBox('Project name').fill(project.name);
    await this.pick('Methodology', project.methodology);
    await this.pick('Priority', project.priority);
    await this.getBox('Description').fill(project.description);
    await this.getBox('Start date').fill(project.startDate);
    await this.getBox('End date').fill(project.endDate);
    await this.pick('Manager / Owner', project.manager);
    await this.getBox('Client').fill(project.client);
  }

  // Step 2: Structure
  async addMilestone(milestone: GuidedMilestone) {
    await this.page.getByRole('button', { name: 'Add milestone' }).click();
    await this.getBox('Name').fill(milestone.name);
    await this.getBox('Due date *').fill(milestone.dueDate);
  }

  // Step 3: Tasks
  async addTask(task: GuidedTask, milestoneName: string) {
    await this.page.getByRole('button', { name: 'Add task' }).click();
    await this.getBox('Task title').fill(task.title);
    await this.pick('Assignee', task.assignee);
    await this.pick('Milestone', milestoneName);
  }

  // Step 4: Review
  async clickCreateProject() {
    await this.page.getByRole('button', { name: 'Create project' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // Open the guided setup straight from its address
  async openPage() {
    await this.page.goto('/projects/new/wizard');
  }

  // Type in a box, found by its label
  async fillBox(label: string, value: string) {
    await this.getBox(label).fill(value);
  }

  // Click the Back arrow at the top
  async clickBackArrow() {
    await this.page.getByRole('button', { name: 'Back', exact: true }).first().click();
  }
}
