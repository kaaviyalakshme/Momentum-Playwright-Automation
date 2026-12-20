import { BasePage } from '../BasePage';

export class StudioPage extends BasePage {
  // Go to the Self-Service Studio module
  async open() {
    await this.page.getByRole('link', { name: 'Self-Service Studio', exact: true }).click();
    await this.page.getByRole('heading', { name: 'Report builder' }).waitFor();
  }

  // Find the dropdown that comes just after a label
  getDropdown(label: string) {
    return this.page.getByRole('main').getByText(label, { exact: true })
      .locator('xpath=following::*[@role="combobox"][1]');
  }

  // Pick an option from the open dropdown
  async pickOption(option: string) {
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  // Change the preset, group by and metric
  async changeReport(preset: string, groupBy: string, metric: string) {
    await this.getDropdown('Preset').click();
    await this.pickOption(preset);

    await this.getDropdown('Group by').click();
    await this.pickOption(groupBy);

    await this.getDropdown('Metric').click();
    await this.pickOption(metric);
  }

  // Type the report name and click Save report
  async saveReport(name: string) {
    await this.page.getByText('Save as', { exact: true }).locator('xpath=following::input[1]').fill(name);
    await this.page.getByRole('button', { name: 'Save report' }).click();
  }
}
