/**
 * Module : Goals
 * File   : goalBug.spec.ts
 *          Bug test cases.
 *          Each test checks one bug from the bug list (Bug-XXX in its heading).
 *          It FAILS while the bug is still on the site, and adds a "Bug" note to the report.
 *          When the bug is fixed, the test passes.
 * Tests  : TC_054 to TC_058  (5 tests)
 * Pages  : pages/Goals/GoalPage.ts, pages/Tasks/TaskPage.ts
 * Data   : test-data/Goals/goalData.ts
 * Login  : Starts already logged in (see tests/auth.setup.ts).
 * Run    : npx playwright test tests/Goals/goalBug.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import { TaskPage } from '../../pages/Tasks/TaskPage';
import { GoalPage } from '../../pages/Goals/GoalPage';
import { bugObjective, keyResult1, keyResult2, cycle } from '../../test-data/Goals/goalData';
import { reportBug } from '../../utils/bug';

// The site can be slow, so allow 3 minutes per test
test.setTimeout(180_000);

// Open the site (we are already logged in once, see tests/auth.setup.ts)
test.beforeEach(async ({ page }) => {
  await new GoalPage(page).openDashboard();
});

// ---------- Bug-295: CYCLE FILTER ----------

test('TC_054 - Cycle filter shows only the objectives of that cycle', async ({ page }) => {
  const goalPage = new GoalPage(page);

  // 1. Open Goals and choose a cycle
  await goalPage.open();
  await goalPage.chooseCycle(cycle.name);

  // 2. Find the objectives whose target date is outside the cycle
  const targets = await goalPage.listedTargets();
  expect(targets.length, 'No objectives with a target date are listed, so there is nothing to check').toBeGreaterThan(0);
  const outside = targets.filter((date) => date < cycle.start || date > cycle.end);

  // 3. Expected: every listed objective belongs to the cycle
  const message = `Bug-295: ${cycle.name} is chosen, but objectives with these target dates are listed: ${[...new Set(outside)].join(', ')}`;
  if (outside.length > 0) {
    reportBug(message);
  }
  expect(outside, message).toEqual([]);
});

// ---------- Bug-299: CARDS MATCH THE CHOSEN STATUS ----------

test('TC_055 - Summary cards match the objectives of the chosen status chip', async ({ page }) => {
  const goalPage = new GoalPage(page);

  // 1. Open Goals and click "Needs Attention"
  await goalPage.open();
  await goalPage.clickChip('Needs Attention');
  await goalPage.wait(2);

  // 2. Compare the OBJECTIVES card with the objectives that are listed
  const listed = await goalPage.listedObjectives();
  const onCard = await goalPage.objectivesCardCount();

  // 3. Expected: the card counts the same objectives that are listed
  const message = `Bug-299: "Needs Attention" lists ${listed} objective(s), but the OBJECTIVES card shows ${onCard}`;
  if (onCard !== listed) {
    reportBug(message);
  }
  expect(onCard, message).toBe(listed);
});

// ---------- Bug-300: KEY RESULT AT 0 CANNOT BE COMPLETED ----------

test('TC_056 - A key result at 0 of its target cannot be marked completed', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const goalPage = new GoalPage(page);
  const objective = bugObjective('300');

  // 1. Create an objective with 1 key result (0 of 100)
  const projectCode = await taskPage.getLatestProjectCode();
  await goalPage.createObjective(objective, projectCode);
  await goalPage.addKeyResult(objective.title, keyResult1);

  // 2. Try to tick the key result as completed
  await goalPage.tickFirstKeyResult(objective.title);

  // 3. Expected: it stays not completed, because its value (0) has not reached the target (100)
  const completed = await goalPage.keyResultCheckbox(objective.title).isChecked();
  if (completed) {
    reportBug(`Bug-300: The key result "${keyResult1.name}" is marked completed at 0 of ${keyResult1.target}`);
  }
  expect(completed, `Bug-300: The key result "${keyResult1.name}" is marked completed at 0 of ${keyResult1.target}`).toBe(false);
});

// ---------- Bug-305: HEALTH CARD AND AT RISK CHIP ----------

test('TC_057 - Health card "at risk" count matches the At Risk filter', async ({ page }) => {
  const goalPage = new GoalPage(page);

  // 1. Open Goals (all objectives)
  await goalPage.open();

  // 2. Read the Health card ("1 goal at risk") and the chip ("At Risk (0)")
  const onCard = await goalPage.goalsAtRiskOnCard();
  const inChip = await goalPage.chipCount('At Risk');

  // 3. Expected: both show the same number
  const message = `Bug-305: The Health card shows ${onCard} goal(s) at risk, but the At Risk filter shows ${inChip}`;
  if (onCard !== inChip) {
    reportBug(message);
  }
  expect(onCard, message).toBe(inChip);
});

// ---------- Bug-307: ROLLUP PROGRESS USES THE REAL VALUES ----------

test('TC_058 - Rollup progress is based on the key result values', async ({ page }) => {
  const taskPage = new TaskPage(page);
  const goalPage = new GoalPage(page);
  const objective = bugObjective('307');

  // 1. Create an objective with 2 key results (both 0 of 100)
  const projectCode = await taskPage.getLatestProjectCode();
  await goalPage.createObjective(objective, projectCode);
  await goalPage.addKeyResult(objective.title, keyResult1);
  await goalPage.addKeyResult(objective.title, keyResult2);

  // 2. Tick one key result
  await goalPage.tickFirstKeyResult(objective.title);

  // 3. Expected: progress stays 0%, because both values are still 0 of 100
  const progress = await goalPage.rollupProgress(objective.title);
  if (progress !== 0) {
    reportBug(`Bug-307: Rollup progress shows ${progress}%, but both key results are at 0 of 100`);
  }
  expect(progress, `Bug-307: Rollup progress shows ${progress}%, but both key results are at 0 of 100`).toBe(0);
});
