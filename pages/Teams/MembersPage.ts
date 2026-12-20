import { BasePage } from '../BasePage';
import { Member } from '../types';

export class MembersPage extends BasePage {
  // Go to the Teams module, open All People and click Invite Member
  async openInviteMember() {
    await this.page.getByRole('link', { name: 'Teams', exact: true }).click();
    await this.page.getByText('All People', { exact: true }).first().click();
    await this.page.getByRole('button', { name: 'Invite Member' }).click();
  }

  // Find the box that comes just after a label in the pop-up
  getBox(label: string) {
    return this.page.getByRole('dialog').getByText(label, { exact: true })
      .locator('xpath=following::input[1]');
  }

  // Fill all the fields
  async fillMember(member: Member) {
    await this.getBox('Full name').fill(member.name);
    await this.getBox('Email').fill(member.email);

    // Role dropdown
    await this.page.getByRole('dialog').getByRole('combobox').click();
    await this.page.getByRole('option', { name: member.role, exact: true }).click();

    await this.getBox('Temporary password').fill(member.password);
  }

  // Click the Create account button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create account' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // Open the Teams module and click All People
  async openAllPeople() {
    await this.page.goto('/teams');
    await this.page.getByText('All People', { exact: true }).first().click();
    await this.page.getByPlaceholder('Search people...').waitFor();
    await this.page.waitForLoadState('networkidle');
  }

  // Type in the search box and return true if the person's email is shown
  async searchPeople(text: string, email: string) {
    await this.page.getByPlaceholder('Search people...').fill(text);
    await this.page.waitForTimeout(1500); // Give the list time to filter
    return await this.page.getByRole('main').getByText(email, { exact: true }).isVisible();
  }

  // Click Sync from People and return the error message, or '' if there is none
  async syncFromPeople() {
    await this.page.getByRole('button', { name: 'Sync from People' }).click();
    const error = this.page.getByText(/not available/i).first();
    try {
      await error.waitFor({ timeout: 5000 }); // the message shows for a few seconds only
      return await error.innerText();
    } catch {
      return '';
    }
  }
}
