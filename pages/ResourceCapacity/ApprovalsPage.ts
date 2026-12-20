import { BasePage } from '../BasePage';

export class ApprovalsPage extends BasePage {
  // Click the Approvals tab, then My Submissions
  async openMySubmissions() {
    await this.page.getByRole('main').getByRole('button', { name: 'Approvals', exact: true }).click();
    await this.page.getByRole('button', { name: 'My Submissions' }).click();
  }

  // Give the start date, end date and note
  async fillPeriod(startDate: string, endDate: string, note: string) {
    await this.page.getByPlaceholder('dd-mm-yyyy').first().fill(startDate); // Period Start
    await this.page.getByPlaceholder('dd-mm-yyyy').nth(1).fill(endDate);    // Period End
    await this.page.getByPlaceholder('Optional note for reviewer').fill(note);
  }

  // Click the Submit for Approval button
  async clickSubmit() {
    await this.page.getByRole('button', { name: 'Submit for Approval' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // Click the Approvals tab (it opens on Pending Approvals)
  async openTab() {
    await this.page.getByRole('main').getByRole('button', { name: 'Approvals', exact: true }).click();
    await this.page.getByPlaceholder('Search by name or email...').waitFor();
    await this.page.waitForLoadState('networkidle');
  }

  // Type in the search box and return how many timesheets are shown
  async searchCount(text: string) {
    await this.page.getByPlaceholder('Search by name or email...').fill(text);
    await this.page.waitForTimeout(1500); // Give the list time to filter
    return await this.page.getByRole('button', { name: 'Review Details' }).count();
  }

  // The start date box and the end date box of the form
  startDateBox() {
    return this.page.getByPlaceholder('dd-mm-yyyy').first();
  }
  endDateBox() {
    return this.page.getByPlaceholder('dd-mm-yyyy').nth(1);
  }
}
