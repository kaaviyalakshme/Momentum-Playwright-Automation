import { BasePage } from '../BasePage';
import { TimeEntry } from '../types';
import { addDays, toCardDate } from '../../utils/dates';

export class TimesheetPage extends BasePage {
  // Go to the Resource & Capacity module (it opens on the Timesheet tab)
  async open() {
    await this.page.getByRole('link', { name: 'Resource & Capacity', exact: true }).click();
    await this.page.getByText('Weekly Timesheet Status').or(this.page.getByText('No hours logged for this week')).waitFor();
  }

  // Click Previous Week until a week with no hours is found, and return its Sunday
  async goToEmptyWeek() {
    for (let i = 0; i < 60; i++) {
      await this.page.getByRole('button', { name: 'Previous Week' }).click();
      await this.page.waitForTimeout(2000); // Give the week time to load

      if (await this.page.getByText('No hours logged for this week').isVisible()) {
        // The week is shown like this: Oct 18 – Oct 24, 2026
        const week = await this.page.getByText(/^\w{3} \d{1,2} – \w{3} \d{1,2}, \d{4}$/).innerText();
        const saturday = new Date(week.split(' – ')[1]);
        return addDays(saturday, -6);
      }
    }
    throw new Error('No empty week was found');
  }

  // Log time for one day
  async logTime(date: Date, day: TimeEntry) {
    // Click the day card, then Log Time for this Day
    await this.page.getByText(toCardDate(date), { exact: true }).click();
    const oldCount = await this.page.getByText('Logged Tasks').innerText(); // for example: Logged Tasks (0)
    await this.page.getByRole('button', { name: 'Log Time for this Day' }).click();

    // Select the task
    await this.page.getByPlaceholder('Search task...').fill(day.task);
    await this.page.getByRole('option').filter({ hasText: day.task }).first().click();

    // Hours and notes
    await this.page.getByRole('spinbutton').fill(day.hours);
    await this.page.getByPlaceholder('What did you work on?').fill(day.notes);

    // Save, and wait until the number of logged tasks changes
    await this.page.getByRole('button', { name: 'Save Entry' }).click();
    await this.page.getByText(oldCount, { exact: true }).waitFor({ state: 'hidden' });

    // Close the side panel with its X button (it has no name, it is the first button after "Total: ...h")
    await this.page.getByText(/^Total:/).locator('xpath=following::button[1]').click();
    await this.page.getByText('Logged Tasks').waitFor({ state: 'hidden' });
  }

  // Click Submit Week for Approval, then confirm in the pop-up
  async submitWeek() {
    await this.page.getByRole('button', { name: 'Submit Week for Approval' }).click();
    await this.page.getByRole('button', { name: 'Confirm & Submit' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // Open Resource & Capacity straight from its address
  async openPage() {
    await this.page.goto('/resource');
    await this.page.getByText(/^\w{3} \d{1,2} – \w{3} \d{1,2}, \d{4}$/).waitFor();
  }

  // The week shown, e.g. "Dec 13 – Dec 19, 2026" -> its first and last day
  async shownWeek() {
    const text = await this.page.getByText(/^\w{3} \d{1,2} – \w{3} \d{1,2}, \d{4}$/).innerText();
    const [first, rest] = text.split(' – '); // "Dec 13" and "Dec 19, 2026"
    const end = new Date(rest);
    let start = new Date(`${first}, ${end.getFullYear()}`);
    if (start > end) start = new Date(`${first}, ${end.getFullYear() - 1}`); // a week from Dec to Jan
    return { text, start, end };
  }

  // Click Previous Week or Next Week until the week with this date is shown
  async goToWeekOf(date: Date) {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    for (let i = 0; i < 60; i++) {
      const week = await this.shownWeek();
      if (day >= week.start && day <= week.end) return;
      await this.page.getByRole('button', { name: day < week.start ? 'Previous Week' : 'Next Week' }).click();
      await this.page.waitForTimeout(1500);
    }
    throw new Error('The week was not found');
  }

  // Open a day's side panel (click its day card)
  async openDay(date: Date) {
    await this.goToWeekOf(date);
    await this.page.getByText(toCardDate(date), { exact: true }).click();
    await this.page.getByText(/^Logged Tasks \(\d+\)$/).waitFor();
  }

  // Close the day's side panel with its X button
  async closeDay() {
    await this.page.getByText(/^Total:/).locator('xpath=following::button[1]').click();
  }

  // "Logged Tasks (8)" -> 8
  async loggedCount() {
    const text = await this.page.getByText(/^Logged Tasks \(\d+\)$/).innerText();
    return Number(text.match(/\d+/)![0]);
  }

  // The "+ Log" buttons in "Suggested Tasks for You"
  suggestedLogButtons() {
    return this.page.getByRole('button', { name: '+ Log', exact: true });
  }

  // The names of the suggested tasks
  async suggestedNames() {
    return await this.suggestedLogButtons().locator('xpath=preceding-sibling::div[1]//p[1]').allTextContents();
  }

  // Fill and save a time entry in the open day panel. Returns true if it was saved (Logged Tasks went up)
  async saveEntry(taskName: string, hours: string, notes: string) {
    const before = await this.loggedCount();
    if (!(await this.page.getByPlaceholder('Search task...').isVisible())) {
      await this.page.getByRole('button', { name: 'Log Time for this Day' }).click();
    }
    const exactName = taskName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // so names like "[ISSUE #1]" are matched exactly
    await this.page.getByPlaceholder('Search task...').fill(taskName);
    await this.page.getByRole('option').filter({ hasText: new RegExp(` — ${exactName}$`) }).first().click();
    await this.page.getByRole('spinbutton').fill(hours);
    await this.page.getByPlaceholder('What did you work on?').fill(notes);
    await this.page.getByRole('button', { name: 'Save Entry' }).click();
    await this.page.waitForTimeout(3000);
    return (await this.loggedCount()) > before;
  }

  // Close the time entry form without saving (if it is open)
  async cancelEntry() {
    const cancel = this.page.getByRole('button', { name: 'Cancel', exact: true });
    if (await cancel.isVisible()) await cancel.click();
  }

  // Choose a project in the dropdown at the top
  async chooseProject(projectCode: string) {
    await this.page.getByRole('main').getByRole('combobox').first().click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();
    await this.page.waitForTimeout(3000);
  }

  // Open the Capacity Matrix tab and wait for its rows
  async openCapacityMatrix() {
    await this.page.getByRole('main').getByRole('button', { name: 'Capacity Matrix', exact: true }).click();
    await this.page.getByRole('main').locator('tbody tr').first().waitFor();
    await this.page.waitForLoadState('networkidle');
  }

  // How many members are in the Capacity Matrix
  async matrixMemberCount() {
    return await this.page.getByRole('main').locator('tbody tr').count();
  }

  // Open the Team Workload tab and wait for its members
  async openTeamWorkload() {
    await this.page.getByRole('main').getByRole('button', { name: 'Team Workload', exact: true }).click();
    await this.page.getByText(/^\d+ Team Members$/).waitFor();
    await this.page.waitForLoadState('networkidle');
  }

  // "5 Team Members" -> 5
  async workloadMemberCount() {
    const text = await this.page.getByText(/^\d+ Team Members$/).innerText();
    return Number(text.match(/\d+/)![0]);
  }

  // In the open day panel: open Log Time, search a task, and tell if it is offered in the list.
  // The list is closed again afterwards (the form stays open, use cancelEntry to close it).
  async isTaskOffered(taskName: string) {
    await this.page.getByRole('button', { name: 'Log Time for this Day' }).click();
    await this.page.getByPlaceholder('Search task...').fill(taskName);
    await this.wait(2);
    const offered = await this.page.getByRole('option').filter({ hasText: taskName }).count() > 0;
    await this.pressKey('Escape');
    return offered;
  }

  // Click the Today button
  async clickToday() {
    await this.page.getByRole('button', { name: 'Today', exact: true }).click();
    await this.wait(2);
  }

  // Click "+ Log" on the first suggested task
  async clickFirstSuggestedLog() {
    await this.suggestedLogButtons().first().click();
  }

  // The task that is chosen in the Log Time form
  async chosenTask() {
    return await this.page.getByPlaceholder('Search task...').inputValue();
  }

  // A member's row in the Capacity Matrix
  matrixRow(memberName: string) {
    return this.page.getByRole('main').locator('tbody tr').filter({ hasText: memberName });
  }
}
