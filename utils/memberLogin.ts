import { Browser, expect } from '@playwright/test';
import { LoginPage } from '../pages/Login/LoginPage';
import { assigneeUser } from '../test-data/users';

// Log in as the member (assigneeUser in test-data/users.ts) in a new, separate browser window.
// The admin stays logged in in the normal window.
// Returns the member's page, and close() to shut the member's window at the end.
export async function loginAsMember(browser: Browser) {
  const memberWindow = await browser.newContext({
    baseURL: 'https://momentumdemo.inaivia.com',
    storageState: { cookies: [], origins: [] }, // Start logged out (not as admin)
  });
  const memberPage = await memberWindow.newPage();
  const loginPage = new LoginPage(memberPage);
  await loginPage.open();
  await loginPage.login(assigneeUser.email, assigneeUser.password);
  await expect(memberPage).not.toHaveURL(/login/, { timeout: 60_000 }); // Wait up to 1 minute for login
  return { memberPage, close: () => memberWindow.close() };
}
