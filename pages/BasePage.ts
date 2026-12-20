import { Page } from '@playwright/test';

// Things that every page of the site has.
// Every page object "extends BasePage", so it gets all of these.
export class BasePage {
  constructor(public page: Page) {}

  // Open the Dashboard (every test starts here)
  async openDashboard() {
    await this.page.goto('/dashboard');
  }

  // Reload the page (like pressing F5)
  async reload() {
    await this.page.reload();
  }

  // Wait some seconds, for pages that need time to update
  async wait(seconds: number) {
    await this.page.waitForTimeout(seconds * 1000);
  }

  // Wait until the page has finished loading its data
  async waitForLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  // Press a key, for example 'Escape'
  async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }

  // Type with the keyboard into whatever is focused
  async typeText(text: string) {
    await this.page.keyboard.type(text);
  }

  // The address of the page now
  currentUrl() {
    return this.page.url();
  }

  // The pop-up window
  popup() {
    return this.page.getByRole('dialog');
  }

  // A text on the page (exact: true means the whole text must match)
  text(value: string | RegExp, exact = false) {
    return this.page.getByText(value, { exact });
  }

  // The first place where a text is shown
  firstText(value: string | RegExp, exact = false) {
    return this.text(value, exact).first();
  }

  // A text inside the main part of the page (not the side menu)
  textInMain(value: string | RegExp, exact = false) {
    return this.page.getByRole('main').getByText(value, { exact });
  }

  // A text inside the pop-up window
  popupText(value: string | RegExp, exact = false) {
    return this.popup().getByText(value, { exact });
  }

  // A heading (title) on the page
  heading(name: string | RegExp) {
    return this.page.getByRole('heading', { name });
  }

  // All the text in the main part of the page
  async mainText() {
    return await this.page.getByRole('main').innerText();
  }
}
