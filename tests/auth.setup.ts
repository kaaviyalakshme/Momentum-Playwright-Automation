/**
 * Login setup (runs first, before every folder except Login).
 * Logs in once as the admin from test-data/users.ts and saves the login in auth/admin.json.
 * Keep auth/admin.json private: it works like a password.
 */

import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/Login/LoginPage';
import { validUser } from '../test-data/users';

// Log in ONCE as admin, then save the login in auth/admin.json.
// All the other tests use this file, so they start already logged in.
setup('Log in once as admin', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(validUser.email, validUser.password);
  await expect(page).not.toHaveURL(/login/, { timeout: 60_000 }); // Wait up to 1 minute for login
  await page.context().storageState({ path: 'auth/admin.json' }); // Save the login
});
