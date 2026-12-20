/**
 * Module : Docs
 * File   : docs.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_061  (1 test)
 * Pages  : pages/Docs/DocsPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Docs/docsData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Docs/docs.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { DocsPage } from '../../pages/Docs/DocsPage';
import { newDoc } from '../../test-data/Docs/docsData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new DocsPage(page).openDashboard();
});

// ---------- CREATE DOC ----------

test('TC_061 - Create a new interactive doc', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const docsPage = new DocsPage(page);

  // 1. Find the latest project we created
  const projectCode = await taskPage.getLatestProjectCode();

  // 2. Go to Docs and click New Doc
  await docsPage.openNewDoc();

  // 3. Select Interactive Doc, the project and the scope, and give the title
  await docsPage.fillDoc(newDoc, projectCode);

  // 4. Create the doc
  await docsPage.clickCreate();
  await expect(docsPage.popup()).toBeHidden(); // The pop-up closes

  // 5. Search for the doc in the list and check that it was created
  await docsPage.searchInList(newDoc.title);
  await expect(docsPage.heading(newDoc.title)).toBeVisible();
});
