import { BasePage } from '../BasePage';

export class FormsPage extends BasePage {
  // Click the Forms tab in the Automate module
  async openTab() {
    await this.page.getByRole('main').getByRole('button', { name: 'Forms', exact: true }).click();
  }

  // Click the New Form button
  async clickNewForm() {
    await this.page.getByRole('button', { name: 'New Form' }).click();
  }

  // Type the title and the description
  async fillDetails(title: string, description: string) {
    await this.page.getByPlaceholder('e.g. Bug Report Form').fill(title);
    await this.page.getByPlaceholder('Describe what kind of submissions').fill(description);
  }

  // Select the target project by its code (the first dropdown in the pop-up)
  async selectTargetProject(projectCode: string) {
    await this.page.getByRole('dialog').getByRole('combobox').first().click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();
  }

  // Fill one form field: number 1 is the first field, number 2 is the second
  async fillField(number: number, field: { label: string; type: string }) {
    const popup = this.page.getByRole('dialog');

    // Label
    await popup.getByText('Label', { exact: true }).nth(number - 1)
      .locator('xpath=following::input[1]').fill(field.label);

    // Type (dropdown 0 is the target project, so field 1 is dropdown 1, field 2 is dropdown 2)
    await popup.getByRole('combobox').nth(number).click();
    await this.page.getByRole('option', { name: field.type, exact: true }).click();
  }

  // Click the Create Form button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create Form' }).click();
  }
}
