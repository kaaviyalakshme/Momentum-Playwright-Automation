import { BasePage } from '../BasePage';
import { Objective } from '../types';

export class GoalPage extends BasePage {
  // Go to the Goals module and click New Objective
  async openNewObjective() {
    await this.page.getByRole('link', { name: 'Goals', exact: true }).click();
    await this.page.getByRole('button', { name: 'New Objective' }).click();
  }

  // Open the dropdown that comes just after a label, then pick an option
  async pick(label: string, option: string) {
    await this.page.getByRole('dialog').getByText(label, { exact: true })
      .locator('xpath=following::input[1]').click();
    await this.page.getByRole('option').filter({ hasText: option }).click();
  }

  // Fill all the fields
  async fillObjective(objective: Objective, projectCode: string) {
    await this.page.getByPlaceholder('e.g. Accelerate Enterprise Market Adoption 2026').fill(objective.title);
    await this.page.getByPlaceholder('Key background context').fill(objective.description);
    await this.pick('Associated Project', projectCode);
    await this.pick('Initial Health Status', objective.healthStatus);
    await this.pick('Goal Owner', objective.owner);
    await this.pick('Target Due Date', objective.dueDate);
    
  }

  // Click the Create Objective button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create Objective' }).click();
    await this.page.waitForTimeout(3000); // Wait 3 seconds
    
  }

  // ---------- BUG TEST CASES ----------

  // Open the Goals page and wait until it is loaded
  async open() {
    await this.page.goto('/goals');
    // While loading, every number shows 0, so wait until the objectives are really shown
    // (the page shows "ROLLUP PROGRESS" in capitals, but the real text is "Rollup Progress")
    await this.page.getByRole('main').getByText('Rollup Progress', { exact: true }).first().waitFor();
    await this.page.waitForLoadState('networkidle');
  }

  // A status chip at the top, e.g. 'Needs Attention' -> "Needs Attention (1)"
  chip(name: string) {
    return this.page.getByRole('main').getByRole('button', { name: new RegExp(`^${name} \\(\\d+\\)$`) });
  }

  // The number in a chip ("At Risk (0)" -> 0)
  async chipCount(name: string) {
    const text = await this.chip(name).innerText();
    return Number(text.match(/\((\d+)\)/)![1]);
  }

  // How many objectives are listed on the page
  async listedObjectives() {
    return await this.page.getByRole('main').getByText('Rollup Progress', { exact: true }).count();
  }

  // The number on the OBJECTIVES card ("OBJECTIVES  Active OKRs  13" -> 13)
  async objectivesCardCount() {
    const text = await this.page.getByRole('main').innerText();
    return Number(text.match(/OBJECTIVES\s+Active OKRs\s+(\d+)/)![1]);
  }

  // The Health card's "1 goal at risk" -> 1
  async goalsAtRiskOnCard() {
    const text = await this.page.getByRole('main').getByText(/^\d+ goals? at risk$/).innerText();
    return Number(text.match(/\d+/)![0]);
  }

  // Choose a cycle in the first dropdown (e.g. 'Q1 2026')
  async chooseCycle(cycleName: string) {
    await this.page.getByRole('main').getByRole('combobox').first().click();
    await this.page.getByRole('option', { name: cycleName, exact: true }).click();
    await this.page.waitForTimeout(2000);
  }

  // Target dates of the listed objectives ("Target: 2026-12-31")
  async listedTargets() {
    const text = await this.page.getByRole('main').innerText();
    return [...text.matchAll(/Target: (\d{4}-\d{2}-\d{2})/g)].map((match) => match[1]);
  }

  // Create an objective and wait until it is shown
  async createObjective(objective: Objective, projectCode: string) {
    await this.openNewObjective();
    await this.fillObjective(objective, projectCode);
    await this.clickCreate();
    await this.page.getByText(objective.title, { exact: true }).first().waitFor();
  }

  // The card of one objective, found by its title
  objectiveCard(title: string) {
    return this.page.getByRole('main')
      .locator(`xpath=.//*[normalize-space(text())="${title}"]/ancestor::div[.//input[contains(@placeholder, "New key result")]][1]`);
  }

  // Add a key result to an objective
  async addKeyResult(title: string, keyResult: { name: string; target: string; unit: string }) {
    const card = this.objectiveCard(title);
    await card.getByPlaceholder(/^New key result title/).fill(keyResult.name);
    await card.getByPlaceholder('Target').fill(keyResult.target);
    await card.getByPlaceholder('Unit').fill(keyResult.unit);
    await card.getByRole('button', { name: 'Add', exact: true }).click();
    await card.getByText(keyResult.name, { exact: true }).waitFor();
  }

  // Rollup progress of an objective ("50%" -> 50)
  async rollupProgress(title: string) {
    const text = await this.objectiveCard(title).getByText(/^\d+%$/).first().innerText();
    return Number(text.replace('%', ''));
  }

  // The first key result checkbox of an objective
  keyResultCheckbox(title: string) {
    return this.objectiveCard(title).getByRole('checkbox').first();
  }

  // Try to tick the first key result (a locked checkbox cannot be clicked, so that is not an error)
  async tickFirstKeyResult(title: string) {
    await this.keyResultCheckbox(title).click({ timeout: 5000 }).catch(() => {});
    await this.wait(2);
  }

  // Click a status chip (e.g. 'Needs Attention')
  async clickChip(name: string) {
    await this.chip(name).click();
  }
}
