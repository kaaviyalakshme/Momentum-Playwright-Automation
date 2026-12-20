import { BasePage } from '../BasePage';

export class IntegrationsPage extends BasePage {
  // Click the Integrations tab in the Automate module
  async openTab() {
    await this.page.getByRole('main').getByRole('button', { name: 'Integrations', exact: true }).click();
  }

  // Click the Add Connector button
  async clickAddConnector() {
    await this.page.getByRole('button', { name: 'Add Connector' }).click();
  }

  // Choose the platform, type the URL and select an event
  async fillConnector(platform: string, url: string, event: string) {
    const popup = this.page.getByRole('dialog');
    await popup.getByRole('button', { name: platform }).click();
    await popup.getByRole('textbox').fill(url);
    await popup.getByRole('button', { name: event }).click();
  }

  // Click the Connect Platform button
  async clickConnect() {
    await this.page.getByRole('button', { name: 'Connect Platform' }).click();
  }
}
