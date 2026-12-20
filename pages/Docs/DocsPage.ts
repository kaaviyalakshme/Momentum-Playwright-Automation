import { BasePage } from '../BasePage';
import { Doc } from '../types';

export class DocsPage extends BasePage {
  // Go to the Docs module and click New Doc
  async openNewDoc() {
    await this.page.getByRole('link', { name: 'Docs', exact: true }).click();
    await this.page.getByRole('button', { name: 'New Doc' }).click();
  }

  // Fill all the fields
  async fillDoc(doc: Doc, projectCode: string) {
    const popup = this.page.getByRole('dialog');

    // Document Mode
    await popup.getByRole('button', { name: doc.mode }).click();

    // Project (the first dropdown in the pop-up)
    await popup.getByRole('combobox').first().click();
    await this.page.getByRole('option').filter({ hasText: projectCode }).click();

    // Document Scope
    await popup.getByRole('button', { name: doc.scope, exact: true }).click();

    // Document Title
    await popup.getByPlaceholder('e.g. Sprint 14 Architecture & Scope').fill(doc.title);
  }

  // Click the Create Doc button
  async clickCreate() {
    await this.page.getByRole('button', { name: 'Create Doc' }).click();
  }

  // Open the docs list and search by title
  async searchInList(title: string) {
    await this.page.goto('/docs');
    await this.page.getByPlaceholder('Search docs, project specs').fill(title);
  }
}
