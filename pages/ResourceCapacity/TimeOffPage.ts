import { BasePage } from '../BasePage';
import { TimeOffRequest } from '../types';
import { addDays, toListDate } from '../../utils/dates';

export class TimeOffPage extends BasePage {
  // Click the Time Off tab (it opens on Request Time Off)
  async openTab() {
    await this.page.getByRole('main').getByRole('button', { name: 'Time Off', exact: true }).click();
  }

  // Find a Monday that has no request yet (starting 2 months from today)
  async findFreeMonday() {
    await this.page.getByText('Active Submissions Pipeline').waitFor();
    await this.page.waitForTimeout(2000); // Give the list time to load
    const list = await this.page.getByRole('main').innerText();

    let monday = addDays(new Date(), 60);
    while (monday.getDay() !== 1) monday = addDays(monday, 1);       // 1 is Monday
    while (list.includes(toListDate(monday))) monday = addDays(monday, 7); // already used, try the next week
    return monday;
  }

  // Fill the request
  async fillRequest(request: TimeOffRequest, startDate: string, endDate: string) {
    const main = this.page.getByRole('main');

    // Leave category and duration
    await main.getByRole('button', { name: request.category, exact: true }).click();
    await main.getByRole('button', { name: request.duration, exact: true }).click();

    // Start and end date
    await main.getByPlaceholder('dd-mm-yyyy').first().fill(startDate);
    await main.getByPlaceholder('dd-mm-yyyy').nth(1).fill(endDate);

    // Reason
    await main.getByPlaceholder('Brief description').fill(request.reason);
  }

  // Click the Submit Request button
  async clickSubmit() {
    await this.page.getByRole('button', { name: 'Submit Request' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // The Submit Request button, e.g. "Submit Request (2 Days)"
  submitButton() {
    return this.page.getByRole('button', { name: /^Submit Request/ });
  }

  // Find a working day in the next 14 days that has no request yet
  async findFreeDaySoon() {
    await this.page.getByText('Active Submissions Pipeline').waitFor();
    await this.page.waitForTimeout(2000); // Give the list time to load
    const list = await this.page.getByRole('main').innerText();

    for (let i = 1; i < 14; i++) {
      const day = addDays(new Date(), i);
      if (day.getDay() === 0 || day.getDay() === 6) continue;   // skip Sunday and Saturday
      if (!list.includes(toListDate(day))) return day;
    }
    throw new Error('No free working day was found in the next 14 days');
  }

  // A card in "Who's Out & Upcoming Absences", e.g. for "2026-12-25 → 2026-12-25"
  whosOutCard(range: string) {
    return this.page.getByText(/^Who.s Out/).locator('xpath=ancestor::div[2]')
      .getByText(range, { exact: true }).locator('xpath=..');
  }

  // Click Pending Approvals (inside Time Off)
  async openPendingApprovals() {
    await this.page.getByRole('main').getByRole('button', { name: /^Pending Approvals \d+$/ }).click();
    await this.page.getByText(/^Leave Requests Requiring Approval/).waitFor();
  }

  // Click My Leave History
  async openLeaveHistory() {
    await this.page.getByRole('main').getByRole('button', { name: /^My Leave History \d+$/ }).click();
    await this.page.getByText('ALL', { exact: true }).waitFor();
  }

  // The dates and duration of every half-day request in the open list,
  // e.g. "2026-12-14 → 2026-12-14 (1 day)" (the "[Half Day AM]" note is under it)
  async halfDayDurations() {
    await this.page.waitForTimeout(2000); // Give the list time to load
    const notes = await this.page.getByRole('main').getByText(/\[Half Day/).all();
    const list: string[] = [];
    for (const note of notes) {
      list.push(await note.locator("xpath=preceding::p[contains(., '→')][1]").innerText());
    }
    return list;
  }

  // The start date box and the end date box of the form
  startDateBox() {
    return this.page.getByPlaceholder('dd-mm-yyyy').first();
  }
  endDateBox() {
    return this.page.getByPlaceholder('dd-mm-yyyy').nth(1);
  }
}
