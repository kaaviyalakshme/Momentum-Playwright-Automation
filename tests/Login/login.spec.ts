/**
 * Module : Login
 * File   : login.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_001  (1 test)
 * Pages  : pages/Login/LoginPage.ts
 * Data   : test-data/users.ts
 * Login  : Starts logged out (it tests the login page).
 * Run    : npx playwright test tests/Login/login.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/Login/LoginPage';
import { validUser } from '../../test-data/users';

// ---------- POSITIVE TEST CASE ----------

test('TC_001 - Login with valid email and password', { tag: '@regression' }, async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(validUser.email, validUser.password);
  await expect(page).not.toHaveURL(/login/); // Login worked, so we left the login page
});
