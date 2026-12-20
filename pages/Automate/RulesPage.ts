import { BasePage } from '../BasePage';
import { Rule } from '../types';

export class RulesPage extends BasePage {
  // Go to the Automate module (it opens on the Rules tab)
  async open() {
    await this.page.getByRole('link', { name: 'Automate', exact: true }).click();
    await this.page.getByRole('button', { name: 'New Rule' }).waitFor();
  }

  // The project dropdown at the top of the page
  projectDropdown() {
    return this.page.getByRole('main').getByRole('combobox').first();
  }

  // Select a project, so the rule works only for that project
  async selectProject(projectCode: string) {
    await this.projectDropdown().click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();
  }

  // Click the New Rule button
  async clickNewRule() {
    await this.page.getByRole('button', { name: 'New Rule' }).click();
  }

  // Open a dropdown in the pop-up by its position (0 is the first one), then pick an option
  async pick(position: number, option: string) {
    await this.page.getByRole('dialog').getByRole('combobox').nth(position).click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  // Fill all the fields
  async fillRule(rule: Rule) {
    await this.page.getByPlaceholder('e.g. Auto-assign high priority bugs').fill(rule.name);

    await this.pick(0, rule.trigger);         // WHEN
    await this.pick(1, rule.conditionField);  // IF (2 more dropdowns appear after this)
    await this.pick(3, rule.conditionValue);  // position 2 is "is / is not", we keep "is"
    await this.pick(4, rule.action);          // THEN
    await this.pick(5, rule.actionValue);
  }

  // Click the Create Rule button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create Rule' }).click();
  }

  // Search for a rule in the list
  async search(name: string) {
    await this.page.getByRole('main').getByPlaceholder('Search...').fill(name);
  }

  // ---------- BUG TEST CASES ----------

  // Open Automate straight from its address
  async openPage() {
    await this.page.goto('/automate');
    await this.page.getByRole('button', { name: 'New Rule' }).waitFor();
  }

  // Open Automate > Run Log
  async openRunLog() {
    await this.page.goto('/automate?view=runs');
    await this.textInMain(/Automation Audit Log/).waitFor();
  }

  // How many refresh buttons the Run Log has
  async refreshButtonCount() {
    return await this.page.getByRole('main').getByRole('button', { name: /refresh/i }).count();
  }

  // True if the Run Log shows when it was last updated
  async showsUpdatedTime() {
    return await this.textInMain(/last updated|updated:|refreshed:/i).count() > 0;
  }
}
