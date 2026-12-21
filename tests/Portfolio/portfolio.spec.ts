/**
 * Module : Portfolio
 * File   : portfolio.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_026  (1 test)
 * Pages  : pages/Portfolio/PortfolioPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Portfolio/portfolioData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Portfolio/portfolio.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { PortfolioPage } from '../../pages/Portfolio/PortfolioPage';
import { newProgram, moreProjects } from '../../test-data/Portfolio/portfolioData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new PortfolioPage(page).openDashboard();
});

// ---------- CREATE PROGRAM ----------

test('TC_026 - Create a program and check its projects in the registry', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const portfolioPage = new PortfolioPage(page);

  // 1. Choose the projects to attach: the latest one we created, plus any in portfolioData.ts
  const latestProject = await taskPage.getLatestProjectCode();
  const projects = [latestProject, ...moreProjects];

  // 2. Go to Portfolio and click New Program
  await portfolioPage.openNewProgram();

  // 3. Give the program name and attach the projects
  await portfolioPage.fillProgramName(newProgram.name);
  for (const project of projects) {
    await portfolioPage.attachProject(project);
  }

  // 4. Save the program and check that it is shown
  await portfolioPage.clickSave();
  await expect(portfolioPage.firstText(newProgram.name, true)).toBeVisible();

  // 5. Select the program in the filter dropdown
  await portfolioPage.filterByProgram(newProgram.name);

  // 6. Check that the registry shows only the projects of this program
  await expect(portfolioPage.registryProjects()).toHaveCount(projects.length);
  for (const project of projects) {
    await expect(portfolioPage.registryProjects().filter({ hasText: project })).toBeVisible();
  }
  await portfolioPage.wait(5); // Wait 5 seconds
});
