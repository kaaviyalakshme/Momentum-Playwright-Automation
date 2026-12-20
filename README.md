# Inai Momentum – Playwright Automation

Automated UI tests for **https://momentumdemo.inaivia.com**, written in **Playwright + TypeScript** using the **Page Object Model (POM)**.

- **96 test cases**: 27 positive/negative cases and 69 bug cases.
- IDs go **module by module in run order**: Login is TC_001, the next module carries on from there, and so on. Inside a module: positive cases first, then negative, then bug cases.

---

## 1. Folder structure

```
momentum_Automation/
├── playwright.config.ts   Settings: site address, timeouts, the order the folders run in
├── package.json           npm scripts (shortcuts to run the tests)
├── tests/                 The test cases: only steps and checks, no locators
│   ├── auth.setup.ts      Logs in once as admin and saves the login in auth/admin.json
│   └── <Module>/
│       ├── <name>.spec.ts          Positive cases (normal flows that should work)
│       ├── <name>Negative.spec.ts  Negative cases (wrong input must be stopped)
│       └── <name>Bug.spec.ts       Bug cases (fail while the bug is still there)
├── pages/                 Page objects: WHERE things are on the screen and HOW to use them
│   ├── BasePage.ts        Shared by every page: pop-up, text on the page, wait, press a key ...
│   ├── types.ts           The shape of the form data (Task, Team, Member ...)
│   └── <Module>/          One class per page, e.g. ProjectPage extends BasePage
├── test-data/<Module>/    Test data: WHAT to type (names, dates, hours ...)
├── test-data/users.ts     Login details (admin, invalid user, member)
├── utils/
│   ├── dates.ts           Date helpers (add days, date formats, last weekday ...)
│   ├── bug.ts             reportBug(): adds a "Bug" note to the report
│   └── memberLogin.ts     loginAsMember(): logs in as the member in a second browser window
├── fixtures/              A ready-made loginPage fixture (not used by the tests yet)
└── auth/admin.json        The saved login (created by auth.setup.ts, keep it private)
```

### The POM rules this project follows

| Layer | Folder | Holds | Never holds |
|---|---|---|---|
| Test | `tests/` | Steps and checks (`expect`) | Locators (`page.getBy...`), `page.goto`, waits, key presses |
| Page object | `pages/` | Locators and actions for one page | `expect` checks, test data values |
| Test data | `test-data/` | The values to type | Locators or steps |

Example. The test only calls the page object and checks the result:

```ts
await teamsPage.openCreateTeam();
await teamsPage.fillTeam(newTeam);              // values from test-data
await teamsPage.clickCreate();
await expect(teamsPage.popup()).toBeHidden();   // the locator comes from the page object
await expect(teamsPage.firstText(newTeam.name, true)).toBeVisible();
```

To change **what** is typed, edit `test-data`. To fix a **locator**, edit `pages`. Steps go in `tests`.

---

## 2. Modules (in run order)

| # | Folder | Module | Test IDs | Files |
|---|---|---|---|---|
| 1 | `Login` | Login | TC_001 – TC_005 | `login.spec.ts`, `loginBug.spec.ts`, `loginNegative.spec.ts` |
| 2 | `Dashboard` | Dashboard | TC_006 – TC_008 | `dashboardBug.spec.ts` |
| 3 | `Project` | Projects | TC_009 – TC_025 | `guidedSetup.spec.ts`, `project.spec.ts`, `projectBug.spec.ts`, `projectNegative.spec.ts` |
| 4 | `Tasks` | Tasks | TC_026 – TC_051 | `task.spec.ts`, `taskBug.spec.ts` |
| 5 | `Portfolio` | Portfolio | TC_052 – TC_052 | `portfolio.spec.ts` |
| 6 | `Goals` | Goals | TC_053 – TC_058 | `goal.spec.ts`, `goalBug.spec.ts` |
| 7 | `PlanGantt` | Plan & Gantt | TC_059 – TC_060 | `plan.spec.ts`, `planBug.spec.ts` |
| 8 | `Docs` | Docs | TC_061 – TC_061 | `docs.spec.ts` |
| 9 | `Whiteboards` | Whiteboards | TC_062 – TC_062 | `whiteboard.spec.ts` |
| 10 | `Automate` | Automate | TC_063 – TC_072 | `forms.spec.ts`, `integrations.spec.ts`, `rules.spec.ts`, `rulesBug.spec.ts`, `webhooks.spec.ts`, `workflows.spec.ts`, `workflowsBug.spec.ts` |
| 11 | `ResourceCapacity` | Resource & Capacity | TC_073 – TC_089 | `approvals.spec.ts`, `approvalsBug.spec.ts`, `timeoff.spec.ts`, `timeoffBug.spec.ts`, `timesheet.spec.ts`, `timesheetBug.spec.ts` |
| 12 | `SelfServiceStudio` | Self-Service Studio | TC_090 – TC_090 | `studio.spec.ts` |
| 13 | `Teams` | Teams | TC_091 – TC_096 | `members.spec.ts`, `membersBug.spec.ts`, `teams.spec.ts`, `teamsBug.spec.ts` |

- **Login** runs first and starts **logged out** (it tests the login page).
- **setup** (`tests/auth.setup.ts`) then logs in **once**. Every other folder starts **already logged in**.
- A new folder only runs once its name is added to the `order` list in `playwright.config.ts`.

---

## 3. How to run

| What | Command |
|---|---|
| Everything | `npx playwright test` |
| Everything, with the browser visible | `npx playwright test --headed` |
| One test | `npx playwright test -g "TC_015" --headed` |
| One file | `npx playwright test tests/Project/projectBug.spec.ts --headed` |
| One module | `npx playwright test --project=Project` |
| Only the bug cases | `npm run test:bugs` |
| Only positive + negative cases | `npm run test:positive` |
| Only the @regression cases | `npm run test:regression` |
| Slowly (1 second between steps) | `npm run test:slow` |
| Open the last report | `npm run report` |

Commands are typed in the terminal (PowerShell) inside the `momentum_Automation` folder.

---

## 4. How to read the results

| Type | Pass means | Fail means |
|---|---|---|
| Positive / Negative | The site works as expected | Something is broken, or a locator changed |
| **Bug** | The bug has been **fixed** | The bug is **still there** (this is expected) |

- A failing bug test adds a **"Bug"** note to the HTML report (`npm run report`) and the error message starts with `Bug-XXX:`.
- If a bug test fails **before** its last step (for example, a button was not found), the test itself needs fixing. That is not the bug.

---

## 5. Rules for adding a test

1. Give it the next free ID (**next: TC_097**) and a clear name: `TC_097 - What should happen`.
   (New tests get the next number, even if they belong to an earlier module.)
2. Put it in the right file: positive → `<name>.spec.ts`, negative → `<name>Negative.spec.ts`, bug → `<name>Bug.spec.ts`.
3. Put every locator and action in the page object, and every value in the test-data file. The test only calls them.
4. Number the steps in comments: `// 1. Open ...`, `// 2. Fill ...`, `// 3. Expected: ...`.
5. **Bug tests:** write the check so it **fails while the bug exists**, and call `reportBug('Bug-XXX: ...')` before it:
   ```ts
   if (wrong) {
     reportBug('Bug-XXX: what is wrong');
   }
   expect(wrong, 'Bug-XXX: what is wrong').toBe(false);
   ```
6. If a bug cannot be reproduced (the test passes), remove the test.

---

## 6. Things to know

- The tests use the **real demo site** and create real data (projects, tasks, time entries, leave requests). Names include a timestamp, so they never clash.
- `test-data/users.ts` holds real passwords and `auth/admin.json` holds the saved login. **Do not share them or commit them to a public repository.**
- If login suddenly fails, delete `auth/admin.json`. The next run logs in again.

---

## 7. Test case index

| TC | Module | File | Type | Bug | Test case |
|---|---|---|---|---|---|
| TC_001 | Login | `Login/login.spec.ts` | Positive @regression |  | Login with valid email and password |
| TC_002 | Login | `Login/loginNegative.spec.ts` | Negative |  | Login with wrong email and wrong password |
| TC_003 | Login | `Login/loginNegative.spec.ts` | Negative |  | Login with empty email and empty password |
| TC_004 | Login | `Login/loginNegative.spec.ts` | Negative |  | Login with email that has no @ symbol |
| TC_005 | Login | `Login/loginBug.spec.ts` | Bug | Bug-180 | Sign in with Google opens the Google sign-in page |
| TC_006 | Dashboard | `Dashboard/dashboardBug.spec.ts` | Bug | Bug-005 | Refresh the page and stay logged in |
| TC_007 | Dashboard | `Dashboard/dashboardBug.spec.ts` | Bug | Bug-006 | Type in the top search field |
| TC_008 | Dashboard | `Dashboard/dashboardBug.spec.ts` | Bug | Bug-524 | Member sees only assigned projects on the Dashboard |
| TC_009 | Projects | `Project/guidedSetup.spec.ts` | Positive |  | Create a project with guided setup |
| TC_010 | Projects | `Project/project.spec.ts` | Positive @regression |  | Create a new project, edit it and add 2 milestones |
| TC_011 | Projects | `Project/project.spec.ts` | Positive |  | Create a project by methodology and add a task |
| TC_012 | Projects | `Project/projectNegative.spec.ts` | Negative |  | Create a project without project name |
| TC_013 | Projects | `Project/projectNegative.spec.ts` | Negative |  | Create a project without start date |
| TC_014 | Projects | `Project/projectNegative.spec.ts` | Negative |  | Create a project without manager |
| TC_015 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-002 | View in Board shows only the selected sprint tasks |
| TC_016 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-030 | Project created from a template keeps the Agile methodology |
| TC_017 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-079 | Guided setup Back arrow goes to the previous step |
| TC_018 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-098 | Plan & Gantt opened from a project has a Back button |
| TC_019 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-110 | Tasks Execution card shows the correct task count |
| TC_020 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-125 | Expenses filter shows only the selected category |
| TC_021 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-132 | Manage Sprints in Boards opens only this project |
| TC_022 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-139 | Sprint View in Board opens only this project |
| TC_023 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-143 | Backlog Health does not count unestimated tasks as ready |
| TC_024 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-146 | Estimated Target Launch is not before the start date |
| TC_025 | Projects | `Project/projectBug.spec.ts` | Bug | Bug-268 | Member sees only assigned projects in the Projects list |
| TC_026 | Tasks | `Tasks/task.spec.ts` | Positive @regression | Bug-022 (note only) | Verify track time button is disabled when task status is To Do |
| TC_027 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-008 | Recent task counts are correct for the selected project |
| TC_028 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-009 | Docs and Bookmarks open when clicked |
| TC_029 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-012 | Clicking a folder opens that folder |
| TC_030 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-181 | Auto Refresh updates the refreshed time |
| TC_031 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-183 | Add card adds a card, not a task |
| TC_032 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-185 | Add Doc opens a form to add a doc |
| TC_033 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-186 | Add Bookmark opens a form to add a bookmark |
| TC_034 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-187 | Add new Folder opens a form to add a folder |
| TC_035 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-188 | Choosing a project updates Recent, Docs, Bookmarks and Folders |
| TC_036 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-190 | Sprint groups from different projects can be told apart |
| TC_037 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-195 | Add Task keeps the project chosen at the top |
| TC_038 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-201 | Closing the Create Task form clears what was typed |
| TC_039 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-020 | A new subtask is shown right after adding it |
| TC_040 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-023 | The timer starts by itself when the status is In Progress |
| TC_041 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-024 | The timer stops when the status is In Review |
| TC_042 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-025 | The timer stops when the status is Blocked |
| TC_043 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-026 | The timer stops when the status is Done |
| TC_044 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-027 | Short timer runs are not rounded up to 1 minute each |
| TC_045 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-214 | Back from a task created from a template goes to Templates |
| TC_046 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-227 | Back while editing a task returns to the task |
| TC_047 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-266 | Member cannot assign tasks or change task dates |
| TC_048 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-267 | Member cannot change the status of a task assigned to someone else |
| TC_049 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-236 | Board can be grouped by Priority |
| TC_050 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-237 | Expanded subtasks are shown under their parent task on the Board |
| TC_051 | Tasks | `Tasks/taskBug.spec.ts` | Bug | Bug-255 | Clicking "Overdue" shows the overdue tasks |
| TC_052 | Portfolio | `Portfolio/portfolio.spec.ts` | Positive |  | Create a program and check its projects in the registry |
| TC_053 | Goals | `Goals/goal.spec.ts` | Positive |  | Create a new objective with all the fields |
| TC_054 | Goals | `Goals/goalBug.spec.ts` | Bug | Bug-295 | Cycle filter shows only the objectives of that cycle |
| TC_055 | Goals | `Goals/goalBug.spec.ts` | Bug | Bug-299 | Summary cards match the objectives of the chosen status chip |
| TC_056 | Goals | `Goals/goalBug.spec.ts` | Bug | Bug-300 | A key result at 0 of its target cannot be marked completed |
| TC_057 | Goals | `Goals/goalBug.spec.ts` | Bug | Bug-305 | Health card "at risk" count matches the At Risk filter |
| TC_058 | Goals | `Goals/goalBug.spec.ts` | Bug | Bug-307 | Rollup progress is based on the key result values |
| TC_059 | Plan & Gantt | `PlanGantt/plan.spec.ts` | Positive |  | Add a new phase to the project |
| TC_060 | Plan & Gantt | `PlanGantt/planBug.spec.ts` | Bug | Bug-322 | A task with no dates is not marked as critical path (CPM) |
| TC_061 | Docs | `Docs/docs.spec.ts` | Positive |  | Create a new interactive doc |
| TC_062 | Whiteboards | `Whiteboards/whiteboard.spec.ts` | Positive |  | Create a whiteboard and draw a rectangle |
| TC_063 | Automate | `Automate/forms.spec.ts` | Positive |  | Create a new form with 2 fields |
| TC_064 | Automate | `Automate/integrations.spec.ts` | Positive |  | Add a new connector |
| TC_065 | Automate | `Automate/rules.spec.ts` | Positive |  | Create a new rule with conditions |
| TC_066 | Automate | `Automate/webhooks.spec.ts` | Positive |  | Register a new webhook |
| TC_067 | Automate | `Automate/workflows.spec.ts` | Positive |  | Create a new workflow blueprint |
| TC_068 | Automate | `Automate/workflowsBug.spec.ts` | Bug | Bug-016 | Task status follows the active blueprint (no skipping a stage) |
| TC_069 | Automate | `Automate/rulesBug.spec.ts` | Bug | Bug-360 | Rules search ignores spaces in front of the text |
| TC_070 | Automate | `Automate/workflowsBug.spec.ts` | Bug | Bug-366 | Active workflow stops moving a task from To Do straight to Done |
| TC_071 | Automate | `Automate/workflowsBug.spec.ts` | Bug | Bug-367 | A new blueprint is not made active by itself |
| TC_072 | Automate | `Automate/rulesBug.spec.ts` | Bug | Bug-404 | Run Log has one Refresh button and shows the last updated time |
| TC_073 | Resource & Capacity | `ResourceCapacity/approvals.spec.ts` | Positive |  | Submit a timesheet from My Submissions |
| TC_074 | Resource & Capacity | `ResourceCapacity/timeoff.spec.ts` | Positive |  | Submit a time-off request |
| TC_075 | Resource & Capacity | `ResourceCapacity/timesheet.spec.ts` | Positive |  | Log time for 2 days and submit the week for approval |
| TC_076 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-017 | A task logged on a day is no longer suggested for that day |
| TC_077 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-029 | Log Time offers only tasks of the chosen project |
| TC_078 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-405 | Timesheet opens on the current week, and Today shows it too |
| TC_079 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-411 | "+ Log" on a suggested task chooses that task in the form |
| TC_080 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-414 | Logging more than the daily working hours is not allowed |
| TC_081 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-415 | Logging time on a Saturday or Sunday is not allowed |
| TC_082 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-423 | Capacity Matrix shows only the chosen project team |
| TC_083 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-424 | Capacity Matrix shows normal hours and utilization |
| TC_084 | Resource & Capacity | `ResourceCapacity/timesheetBug.spec.ts` | Bug | Bug-425 | Team Workload shows all the members of the Capacity Matrix |
| TC_085 | Resource & Capacity | `ResourceCapacity/approvalsBug.spec.ts` | Bug | Bug-431 | Pending Approvals search ignores spaces before and after the name |
| TC_086 | Resource & Capacity | `ResourceCapacity/timeoffBug.spec.ts` | Bug | Bug-446 | Submit is disabled for dates that are already requested |
| TC_087 | Resource & Capacity | `ResourceCapacity/timeoffBug.spec.ts` | Bug | Bug-448 | A pending request is not shown as scheduled in Who's Out |
| TC_088 | Resource & Capacity | `ResourceCapacity/timeoffBug.spec.ts` | Bug | Bug-454 | Pending Approvals shows a half-day leave as 0.5 day |
| TC_089 | Resource & Capacity | `ResourceCapacity/timeoffBug.spec.ts` | Bug | Bug-455 | My Leave History shows a half-day leave as 0.5 day |
| TC_090 | Self-Service Studio | `SelfServiceStudio/studio.spec.ts` | Positive |  | Change the report settings and save the report |
| TC_091 | Teams | `Teams/members.spec.ts` | Positive |  | Invite a new member |
| TC_092 | Teams | `Teams/teams.spec.ts` | Positive |  | Create a new team with members |
| TC_093 | Teams | `Teams/teamsBug.spec.ts` | Bug | Bug-508 | All Teams search works with a space before the word |
| TC_094 | Teams | `Teams/membersBug.spec.ts` | Bug | Bug-512 | Sync from People works without an error |
| TC_095 | Teams | `Teams/membersBug.spec.ts` | Bug | Bug-514 | All People search works with a space before the name |
| TC_096 | Teams | `Teams/teamsBug.spec.ts` | Bug | Bug-523 | Clicking a team under My Teams shows only that team |
