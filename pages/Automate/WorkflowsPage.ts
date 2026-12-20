import { BasePage } from '../BasePage';

export class WorkflowsPage extends BasePage {
  // Click the Workflows tab in the Automate module
  async openTab() {
    await this.page.getByRole('main').getByRole('button', { name: 'Workflows', exact: true }).click();
  }

  // Click the New Blueprint button
  async clickNewBlueprint() {
    await this.page.getByRole('button', { name: 'New Blueprint' }).click();
  }

  // Type the name and the description
  async fillDetails(name: string, description: string) {
    await this.page.getByPlaceholder('e.g. Standard Feature Pipeline').fill(name);
    await this.page.getByPlaceholder('What does this pipeline enforce?').fill(description);
  }

  // Click a status to add it to the order
  async clickStatus(status: string) {
    await this.page.getByRole('dialog').getByRole('button', { name: status, exact: true }).click();
  }

  // Click the Create Blueprint button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create Blueprint' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // Create a blueprint for a project (Automate > Workflows)
  async createBlueprint(projectCode: string, blueprint: { name: string; description: string; statuses: string[] }) {
    await this.page.goto('/automate?view=workflows');
    await this.page.getByRole('button', { name: 'New Blueprint' }).waitFor();
    await this.page.getByRole('main').getByRole('combobox').first().click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();
    await this.clickNewBlueprint();
    await this.fillDetails(blueprint.name, blueprint.description);
    for (const status of blueprint.statuses) {
      await this.clickStatus(status);
    }
    await this.clickCreate();
    await this.page.getByRole('dialog').waitFor({ state: 'hidden' });
  }

  // The Active switch of a blueprint in the list
  activeSwitchOf(name: string) {
    return this.page.getByRole('main').getByText(name, { exact: true })
      .locator('xpath=ancestor::div[.//input[@type="checkbox"]][1]').getByRole('checkbox');
  }
}
