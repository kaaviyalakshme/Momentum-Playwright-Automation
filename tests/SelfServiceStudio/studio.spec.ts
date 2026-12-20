/**
 * Module : Self-Service Studio
 * File   : studio.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_090  (1 test)
 * Pages  : pages/SelfServiceStudio/StudioPage.ts
 * Data   : test-data/SelfServiceStudio/studioData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/SelfServiceStudio/studio.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { StudioPage } from '../../pages/SelfServiceStudio/StudioPage';
import { newReport } from '../../test-data/SelfServiceStudio/studioData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new StudioPage(page).openDashboard();
});

// ---------- SAVE REPORT ----------

test('TC_090 - Change the report settings and save the report', async ({ page }) => {
  const studioPage = new StudioPage(page);

  // 1. Go to Self-Service Studio
  await studioPage.open();

  // 2. Change the preset, group by and metric, and check that they changed
  await studioPage.changeReport(newReport.preset, newReport.groupBy, newReport.metric);
  await expect(studioPage.getDropdown('Preset')).toHaveText(newReport.preset);
  await expect(studioPage.getDropdown('Group by')).toHaveText(newReport.groupBy);
  await expect(studioPage.getDropdown('Metric')).toHaveText(newReport.metric);

  // 3. Give a name and save the report
  await studioPage.saveReport(newReport.name);

  // 4. Check that the report is in the Saved reports list
  await expect(studioPage.text(newReport.name, true)).toBeVisible();
});
