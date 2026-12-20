import { BasePage } from '../BasePage';

export class DashboardPage extends BasePage {
  // Open the Dashboard and wait until it is loaded
  async open() {
    await this.page.goto('/dashboard');
    await this.page.getByText('Executive Dashboard').waitFor();
  }

  // The search field at the top of every page
  searchButton() {
    return this.page.getByRole('button', { name: /Search tasks and projects/ });
  }

  // The box that is ready for typing (if there is one)
  focusedBox() {
    return this.page.locator('input:focus, textarea:focus');
  }

  // Click the search field at the top
  async clickSearch() {
    await this.searchButton().click();
  }
}
