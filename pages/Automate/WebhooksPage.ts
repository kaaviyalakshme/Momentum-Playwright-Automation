import { BasePage } from '../BasePage';

export class WebhooksPage extends BasePage {
  // Click the Webhooks tab in the Automate module
  async openTab() {
    await this.page.getByRole('main').getByRole('button', { name: 'Webhooks', exact: true }).click();
  }

  // Click the Register Webhook button on the page
  async clickRegisterWebhook() {
    await this.page.getByRole('main').getByRole('button', { name: 'Register Webhook' }).click();
  }

  // Type the URL and the secret key, then select the events
  async fillWebhook(url: string, secretKey: string, events: string[]) {
    const popup = this.page.getByRole('dialog');
    await popup.getByPlaceholder('https://api.yourdomain.com').fill(url);
    await popup.getByPlaceholder('e.g. whsec_').fill(secretKey);
    for (const event of events) {
      await popup.getByRole('button', { name: event }).click();
    }
  }

  // Click the Register Webhook button in the pop-up
  async clickSave() {
    await this.page.getByRole('dialog').getByRole('button', { name: 'Register Webhook' }).click();
  }
}
