/**
 * Module : Login
 * File   : loginNegative.spec.ts
 *          Negative test cases.
 *          Wrong or missing input must be stopped with a message.
 * Tests  : TC_002 to TC_004  (3 tests)
 * Pages  : pages/Login/LoginPage.ts
 * Data   : test-data/Login/loginData.ts, test-data/users.ts
 * Login  : Starts logged out (it tests the login page).
 * Run    : npx playwright test tests/Login/loginNegative.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/Login/LoginPage';
import { invalidUser } from '../../test-data/users';
import { errorMessage, requiredFieldMessage } from '../../test-data/Login/loginData';

// ---------- NEGATIVE TEST CASES ----------

test('TC_002 - Login with wrong email and wrong password', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(invalidUser.email, invalidUser.password);
  await expect(loginPage.errorAlert(errorMessage)).toBeVisible();
});

test('TC_003 - Login with empty email and empty password', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('', '');
  expect(await loginPage.getEmailWarning()).toBe(requiredFieldMessage);
  await expect(page).toHaveURL(/login/);
});

test('TC_004 - Login with email that has no @ symbol', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('wronguser.com', invalidUser.password);
  expect(await loginPage.getEmailWarning()).toContain("Please include an '@'");
  await expect(page).toHaveURL(/login/);
});
