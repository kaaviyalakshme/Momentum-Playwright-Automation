import { BasePage } from '../BasePage';
import { Team } from '../types';

export class TeamsPage extends BasePage {
  // Go to the Teams module and click Create Team
  async openCreateTeam() {
    await this.page.getByRole('link', { name: 'Teams', exact: true }).click();
    await this.page.getByRole('button', { name: 'Create Team' }).click();
  }

  // Fill all the fields
  async fillTeam(team: Team) {
    const popup = this.page.getByRole('dialog');

    // Team name first, because the site fills the handle from the name
    await popup.getByPlaceholder('e.g. Development team').fill(team.name);
    await popup.getByPlaceholder('@development_team').fill(team.handle);

    // Members: open the list once, it stays open while we pick
    await popup.getByRole('combobox').click();
    for (const member of team.members) {
      await this.page.getByRole('option').filter({ hasText: member }).click();
    }

    // Description (moving to this box also closes the members list)
    await popup.getByPlaceholder('What is this team responsible for?').fill(team.description);
  }

  // Click the Create Team button in the pop-up
  async clickCreate() {
    await this.page.getByRole('dialog').getByRole('button', { name: 'Create Team' }).click();
  }

  // ---------- BUG TEST CASES ----------

  // Open the Teams module (it opens on All Teams) and wait for the list
  async openTeams() {
    await this.page.goto('/teams');
    await this.page.getByRole('main').locator('tbody tr').first().waitFor();
    await this.page.waitForLoadState('networkidle');
  }

  // Type in the search box and return how many rows show this team
  async searchTeams(text: string, teamName: string) {
    await this.page.getByRole('main').getByPlaceholder('Search', { exact: true }).fill(text);
    await this.page.waitForTimeout(1500); // Give the list time to filter
    return await this.page.getByRole('main').locator('tbody tr').filter({ hasText: teamName }).count();
  }

  // Click a team under "My Teams" on the left (it comes before the table)
  async openMyTeam(teamName: string) {
    await this.page.getByRole('main').getByText(teamName, { exact: true }).first().click();
    await this.page.waitForTimeout(2000); // Give the page time to change
  }

  // The rows in the table that are NOT this team
  otherTeamRows(teamName: string) {
    return this.page.getByRole('main').locator('tbody tr').filter({ hasNotText: teamName });
  }
}
