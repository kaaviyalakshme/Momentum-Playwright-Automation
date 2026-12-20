import { BasePage } from '../BasePage';
import { Phase } from '../types';

export class PlanPage extends BasePage {
  // Go to the Plan & Gantt module and wait until it is ready
  async open() {
    await this.page.getByRole('link', { name: 'Plan & Gantt', exact: true }).click();
    await this.page.getByRole('button', { name: 'Add Phase', exact: true }).waitFor();
  }

  // The project dropdown (the first button on the page)
  projectDropdown() {
    return this.page.getByRole('main').getByRole('button').first();
  }

  // Select a project by its code
  async selectProject(projectCode: string) {
    await this.projectDropdown().click();
    await this.page.getByRole('menuitem').filter({ hasText: projectCode }).click();
  }

  // Click the Add Phase button (the Create New Phase pop-up opens)
  async clickAddPhase() {
    await this.page.getByRole('button', { name: 'Add Phase', exact: true }).click();
  }

  // Find the box that comes just after a label in the pop-up
  getBox(label: string) {
    return this.page.getByRole('dialog').getByText(label, { exact: true })
      .locator('xpath=following::input[1]');
  }

  // Fill all the fields
  async fillPhase(phase: Phase) {
    await this.getBox('Phase #').fill(phase.number);
    await this.getBox('Phase Name').fill(phase.name);
    await this.getBox('Start Date').fill(phase.startDate);
    await this.getBox('Target Due Date').fill(phase.dueDate);
    await this.page.getByPlaceholder('Define the scope').fill(phase.description);
  }

  // Click the Create Phase button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create Phase' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // The "CPM" (critical path) badge next to a task's name
  cpmBadgeOf(taskName: string) {
    return this.page.getByRole('main').getByRole('link', { name: taskName, exact: true })
      .locator('xpath=following-sibling::div[1]').getByText('CPM', { exact: true });
  }

  // A task's name (link) in the plan
  taskLink(name: string) {
    return this.page.getByRole('main').getByRole('link', { name, exact: true });
  }

  // A Back button (or link) to return to the project
  backButton() {
    return this.page.getByRole('main').getByRole('button', { name: /back/i })
      .or(this.page.getByRole('main').getByRole('link', { name: /back/i }));
  }
}
