/**
 * Module : Projects
 * File   : project.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_010 to TC_011  (2 tests)
 * Pages  : pages/Project/ProjectPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Project/projectData.ts, test-data/Tasks/taskData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Project/project.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { ProjectPage } from '../../pages/Project/ProjectPage';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { newProject, editData, milestone1, milestone2, methodProject, waterfallMilestone, agileSprint } from '../../test-data/Project/projectData';
import { newTask } from '../../test-data/Tasks/taskData';

// Run these tests one by one, so the site is not overloaded
test.describe.configure({ mode: 'default' });

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new ProjectPage(page).openDashboard();
});

// ---------- POSITIVE TEST CASE ----------

/*
test('Create a new project with valid details', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  await projectPage.open();
  await projectPage.fillDetails(newProject);
  await projectPage.clickCreate();
  await expect(page).toHaveURL(/\/projects$/); // Project created, so we go back to the projects list
});
*/

// ---------- EDIT PROJECT ----------

/*
test('Edit a project and fill all the fields', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  await projectPage.openProject(projectCode);
  await projectPage.clickEdit();
  await projectPage.fillEditForm(editData);
  await projectPage.clickSave();
  await expect(page.getByRole('dialog')).toBeHidden(); // The pop-up closes
  await expect(page.getByText(editData.name).first()).toBeVisible(); // The new name is shown
  await expect(page.getByText(editData.description).first()).toBeVisible(); // The new description is shown
});
*/

// ---------- CREATE AND EDIT PROJECT ----------

test('TC_010 - Create a new project, edit it and add 2 milestones', { tag: '@regression' }, async ({ page }) => {
  const projectPage = new ProjectPage(page);

  // 1. Create a new project
  await projectPage.open();
  await projectPage.fillDetails(newProject);
  await projectPage.clickCreate();

  // 2. Wait for the projects list page
  await expect(page).toHaveURL(/\/projects$/);

  // 3. Click the project we just created
  await projectPage.openProjectByName(newProject.name);

  // 4. Edit it and save
  await projectPage.clickEdit();
  await projectPage.fillEditForm(editData);
  await projectPage.clickSave();

  // 5. Check that it was saved
  await expect(projectPage.popup()).toBeHidden(); // The pop-up closes
  await expect(projectPage.firstText(newProject.code)).toBeVisible(); // Same project
  await expect(projectPage.firstText(editData.name)).toBeVisible(); // The new name is shown

  // 6. Add 2 milestones
  await projectPage.addMilestone(milestone1);
  await projectPage.addMilestone(milestone2);

  // 7. Check that both milestones are shown
  await expect(projectPage.firstText(milestone1.name)).toBeVisible();
  await expect(projectPage.firstText(milestone2.name)).toBeVisible();
  
});

// ---------- WATERFALL (MILESTONE) AND AGILE (SPRINT) ----------

// Choose Waterfall or Agile in projectData.ts (methodProject)
test('TC_011 - Create a project by methodology and add a task', async ({ page }) => {
  const projectPage = new ProjectPage(page);
  const taskPage = new TaskPage(page);

  // 1. Create the project with its methodology
  await projectPage.open();
  await projectPage.selectMethodology(methodProject.methodology);
  await projectPage.fillDetails(methodProject);
  await projectPage.clickCreate();
  await expect(page).toHaveURL(/\/projects$/);

  // 2. Open the project
  await projectPage.openProjectByName(methodProject.name);

  // 3. Waterfall goes with a milestone, Agile goes with a sprint
  if (methodProject.methodology === 'Waterfall') {
    await projectPage.addMilestone(waterfallMilestone);
    await expect(projectPage.firstText(waterfallMilestone.name)).toBeVisible();
    await taskPage.openAddTask();
    await taskPage.selectProjectAndMilestone(methodProject.code, waterfallMilestone.name);
  } else {
    await projectPage.addSprint(agileSprint);
    await expect(projectPage.firstText(agileSprint.name)).toBeVisible();
    await taskPage.openAddTask();
    await taskPage.selectProjectAndSprint(methodProject.code, agileSprint.name);
  }

  // 4. Fill the task and create it
  await taskPage.fillTask({ ...newTask, name: methodProject.taskName });
  await taskPage.clickCreateTask();
  await expect(projectPage.popup()).toBeHidden(); // The pop-up closes

  // 5. Check that the task is displayed in the project
  await taskPage.filterByProject(methodProject.code);
  await expect(projectPage.text(methodProject.taskName, true)).toBeVisible();
});
