import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/Login/LoginPage';

// Gives every test a ready-to-use "loginPage"
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page)); // without a fixture, every test has to create this object itself
    
  },
});

export { expect } from '@playwright/test';
