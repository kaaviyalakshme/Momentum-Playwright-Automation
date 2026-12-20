/**
 * Module : Whiteboards
 * File   : whiteboard.spec.ts
 *          Positive test cases.
 *          The normal flows that should work.
 * Tests  : TC_062  (1 test)
 * Pages  : pages/Whiteboards/WhiteboardPage.ts
 * Data   : test-data/Whiteboards/whiteboardData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Whiteboards/whiteboard.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { WhiteboardPage } from '../../pages/Whiteboards/WhiteboardPage';
import { newWhiteboard } from '../../test-data/Whiteboards/whiteboardData';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new WhiteboardPage(page).openDashboard();
});

// ---------- CREATE WHITEBOARD ----------

test('TC_062 - Create a whiteboard and draw a rectangle', async ({ page }) => {
  const whiteboardPage = new WhiteboardPage(page);

  // 1. Go to Whiteboards and click New whiteboard
  await whiteboardPage.openNewWhiteboard();

  // 2. Give a title and create
  await whiteboardPage.create(newWhiteboard.title);
  await expect(page).toHaveURL(/\/whiteboards\/.+/); // The new board opens

  // 3. Draw a rectangle
  await whiteboardPage.drawRectangle();
  await expect(whiteboardPage.undoButton()).toBeEnabled(); // Something was drawn
  await whiteboardPage.wait(3); // Give the board time to save

  // 4. Go back to the whiteboard list
  await whiteboardPage.backToList();
  await expect(page).toHaveURL(/\/whiteboards$/);

  // 5. Check that the new whiteboard is in the list
  await expect(whiteboardPage.heading(newWhiteboard.title)).toBeVisible();
});
