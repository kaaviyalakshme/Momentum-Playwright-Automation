/**
 * Module : Projects
 * File   : projectNegative.spec.ts
 *          Negative test cases.
 *          Wrong or missing input must be stopped with a message.
 * Tests  : TC_012 to TC_014  (3 tests)
 * Pages  : pages/Project/ProjectPage.ts
 * Data   : test-data/Project/projectData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Project/projectNegative.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { ProjectPage } from '../../pages/Project/ProjectPage';
import { newProject } from '../../test-data/Project/projectData';

// Run these tests one by one, so the site is not overloaded
test.describe.configure({ mode: 'default' });

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new ProjectPage(page).openDashboard();
});

// ---------- NEGATIVE TEST CASES ----------

test('TC_012 - Create a project without project name', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  await projectPage.open();
  await projectPage.fillBox('Project code', newProject.code);
  await projectPage.clickCreate();
  await expect(projectPage.getBox('Project name')).toHaveAttribute('aria-invalid', 'true'); // Box turns red
  await expect(projectPage.requiredMessage()).toBeVisible(); // Message under Project name
  await expect(page).toHaveURL(/\/projects\/new/);
});

test('TC_013 - Create a project without start date', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  await projectPage.open();
  await projectPage.fillBox('Project code', newProject.code);
  await projectPage.fillBox('Project name', newProject.name);
  await projectPage.clickCreate();
  await expect(projectPage.text('Start Date is required')).toBeVisible();
  await expect(page).toHaveURL(/\/projects\/new/);
});

test('TC_014 - Create a project without manager', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  await projectPage.open();
  await projectPage.fillBox('Project code', newProject.code);
  await projectPage.fillBox('Project name', newProject.name);
  await projectPage.fillStartDate(newProject.startDate);
  await projectPage.clickCreate();
  await expect(projectPage.text('Manager / Owner is required')).toBeVisible();
  await expect(page).toHaveURL(/\/projects\/new/);
 

});
