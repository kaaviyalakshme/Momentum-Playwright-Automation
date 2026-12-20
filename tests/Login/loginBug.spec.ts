/**
 * Module : Login
 * File   : loginBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_005  (1 test)
 * Pages  : pages/Login/LoginPage.ts
 * Login  : Starts logged out (it tests the login page).
 * Run    : npx playwright test tests/Login/loginBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/Login/LoginPage';
import { reportBug } from '../../utils/bug';

// ---------- Bug-180: SIGN IN WITH GOOGLE ----------

test('TC_005 - Sign in with Google opens the Google sign-in page', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();

  // 1. Click Sign In with Google
  await loginPage.clickSignInWithGoogle();

  // 2. Expected: the Google sign-in page opens
  if (!loginPage.currentUrl().includes('accounts.google.com')) {
    reportBug('Bug-180: Sign In with Google does not open the Google sign-in page');
  }
  await expect(page, 'Bug-180: Sign In with Google does not open the Google sign-in page').toHaveURL(/accounts\.google\.com/);
});
