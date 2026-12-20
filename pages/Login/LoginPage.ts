import { BasePage } from '../BasePage';

export class LoginPage extends BasePage {
  // Open the login page
  async open() {
    await this.page.goto('/login');
  }

  // Type email and password, then click Sign In
  async login(email: string, password: string) {
    await this.page.getByRole('textbox', { name: 'Email' }).fill(email);
    await this.page.getByRole('textbox', { name: 'Password' }).fill(password);
    await this.page.getByRole('button', { name: 'Sign In', exact: true }).click();
  }

  // Get the browser's warning on the email box (e.g. "Please fill out this field.")
  async getEmailWarning() {
    const email = this.page.getByRole('textbox', { name: 'Email' });
    return await email.evaluate((box: HTMLInputElement) => box.validationMessage);
  }

  // ---------- BUG TEST CASES ----------

  // Click "Sign In with Google" and give the site time to open Google
  async clickSignInWithGoogle() {
    await this.page.getByRole('button', { name: 'Sign In with Google' }).click();
    await this.wait(5);
  }

  // The red error message box with this text
  errorAlert(message: string) {
    return this.page.getByRole('alert').filter({ hasText: message });
  }
}
