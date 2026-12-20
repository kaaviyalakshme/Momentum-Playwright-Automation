import { BasePage } from '../BasePage';

export class PortfolioPage extends BasePage {
  // Go to the Portfolio module and click New Program
  async openNewProgram() {
    await this.page.getByRole('link', { name: 'Portfolio', exact: true }).click();
    await this.page.getByRole('button', { name: 'New Program' }).click();
  }

  // Type the program name
  async fillProgramName(name: string) {
    await this.page.getByPlaceholder('e.g. FY26 Customer Retention & Growth').fill(name);
  }

  // Attach an existing project by its code
  async attachProject(projectCode: string) {
    await this.page.getByPlaceholder('Select projects to link').fill(projectCode);
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();
  }

  // Click the Save Program button
  async clickSave() {
    await this.page.getByRole('button', { name: 'Save Program' }).click();
  }

  // Choose a program from the filter dropdown at the top of the page
  async filterByProgram(name: string) {
    await this.page.getByRole('main').getByRole('combobox').first().click();
    await this.page.getByRole('option', { name: name, exact: true }).click();
  }

  // The project codes shown in the Strategic Project Registry table
  registryProjects() {
    return this.page.getByRole('main').getByRole('table').getByRole('link');
  }
}
