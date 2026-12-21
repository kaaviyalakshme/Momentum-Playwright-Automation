# TC number changes (20 Dec 2026)

The test cases were renumbered module by module, in the order of the app menu (Login first).

| Old ID | New ID | Module | Test case |
|---|---|---|---|
| TC_001 | **TC_001** | Login | Login with valid email and password |
| TC_002 | **TC_002** | Login | Login with wrong email and wrong password |
| TC_003 | **TC_003** | Login | Login with empty email and empty password |
| TC_004 | **TC_004** | Login | Login with email that has no @ symbol |
| TC_028 | **TC_005** | Login | Sign in with Google opens the Google sign-in page |
| TC_029 | **TC_006** | Dashboard | Refresh the page and stay logged in |
| TC_030 | **TC_007** | Dashboard | Type in the top search field |
| TC_031 | **TC_008** | Dashboard | Member sees only assigned projects on the Dashboard |
| TC_005 | **TC_009** | Projects | Create a project with guided setup |
| TC_006 | **TC_010** | Projects | Create a new project, edit it and add 2 milestones |
| TC_007 | **TC_011** | Projects | Create a project by methodology and add a task |
| TC_008 | **TC_012** | Projects | Create a project without project name |
| TC_009 | **TC_013** | Projects | Create a project without start date |
| TC_010 | **TC_014** | Projects | Create a project without manager |
| TC_032 | **TC_015** | Projects | View in Board shows only the selected sprint tasks |
| TC_033 | **TC_016** | Projects | Project created from a template keeps the Agile methodology |
| TC_034 | **TC_017** | Projects | Guided setup Back arrow goes to the previous step |
| TC_035 | **TC_018** | Projects | Plan & Gantt opened from a project has a Back button |
| TC_036 | **TC_019** | Projects | Tasks Execution card shows the correct task count |
| TC_037 | **TC_020** | Projects | Expenses filter shows only the selected category |
| TC_038 | **TC_021** | Projects | Manage Sprints in Boards opens only this project |
| TC_039 | **TC_022** | Projects | Sprint View in Board opens only this project |
| TC_040 | **TC_023** | Projects | Backlog Health does not count unestimated tasks as ready |
| TC_041 | **TC_024** | Projects | Estimated Target Launch is not before the start date |
| TC_042 | **TC_025** | Projects | Member sees only assigned projects in the Projects list |
| TC_012 | **TC_026** | Portfolio | Create a program and check its projects in the registry |
| TC_013 | **TC_027** | Goals | Create a new objective with all the fields |
| TC_070 | **TC_028** | Goals | Cycle filter shows only the objectives of that cycle |
| TC_071 | **TC_029** | Goals | Summary cards match the objectives of the chosen status chip |
| TC_072 | **TC_030** | Goals | A key result at 0 of its target cannot be marked completed |
| TC_073 | **TC_031** | Goals | Health card "at risk" count matches the At Risk filter |
| TC_074 | **TC_032** | Goals | Rollup progress is based on the key result values |
| TC_011 | **TC_033** | Tasks | Verify track time button is disabled when task status is To Do |
| TC_043 | **TC_034** | Tasks | Recent task counts are correct for the selected project |
| TC_044 | **TC_035** | Tasks | Docs and Bookmarks open when clicked |
| TC_045 | **TC_036** | Tasks | Clicking a folder opens that folder |
| TC_046 | **TC_037** | Tasks | Auto Refresh updates the refreshed time |
| TC_047 | **TC_038** | Tasks | Add card adds a card, not a task |
| TC_048 | **TC_039** | Tasks | Add Doc opens a form to add a doc |
| TC_049 | **TC_040** | Tasks | Add Bookmark opens a form to add a bookmark |
| TC_050 | **TC_041** | Tasks | Add new Folder opens a form to add a folder |
| TC_051 | **TC_042** | Tasks | Choosing a project updates Recent, Docs, Bookmarks and Folders |
| TC_052 | **TC_043** | Tasks | Sprint groups from different projects can be told apart |
| TC_053 | **TC_044** | Tasks | Add Task keeps the project chosen at the top |
| TC_054 | **TC_045** | Tasks | Closing the Create Task form clears what was typed |
| TC_055 | **TC_046** | Tasks | A new subtask is shown right after adding it |
| TC_056 | **TC_047** | Tasks | The timer starts by itself when the status is In Progress |
| TC_057 | **TC_048** | Tasks | The timer stops when the status is In Review |
| TC_058 | **TC_049** | Tasks | The timer stops when the status is Blocked |
| TC_059 | **TC_050** | Tasks | The timer stops when the status is Done |
| TC_060 | **TC_051** | Tasks | Short timer runs are not rounded up to 1 minute each |
| TC_061 | **TC_052** | Tasks | Back from a task created from a template goes to Templates |
| TC_062 | **TC_053** | Tasks | Back while editing a task returns to the task |
| TC_063 | **TC_054** | Tasks | Member cannot assign tasks or change task dates |
| TC_064 | **TC_055** | Tasks | Member cannot change the status of a task assigned to someone else |
| TC_066 | **TC_056** | Tasks | Board can be grouped by Priority |
| TC_067 | **TC_057** | Tasks | Expanded subtasks are shown under their parent task on the Board |
| TC_069 | **TC_058** | Tasks | Clicking "Overdue" shows the overdue tasks |
| TC_014 | **TC_059** | Plan & Gantt | Add a new phase to the project |
| TC_075 | **TC_060** | Plan & Gantt | A task with no dates is not marked as critical path (CPM) |
| TC_015 | **TC_061** | Docs | Create a new interactive doc |
| TC_016 | **TC_062** | Whiteboards | Create a whiteboard and draw a rectangle |
| TC_017 | **TC_063** | Automate | Create a new form with 2 fields |
| TC_018 | **TC_064** | Automate | Add a new connector |
| TC_019 | **TC_065** | Automate | Create a new rule with conditions |
| TC_020 | **TC_066** | Automate | Register a new webhook |
| TC_021 | **TC_067** | Automate | Create a new workflow blueprint |
| TC_076 | **TC_068** | Automate | Task status follows the active blueprint (no skipping a stage) |
| TC_077 | **TC_069** | Automate | Rules search ignores spaces in front of the text |
| TC_078 | **TC_070** | Automate | Active workflow stops moving a task from To Do straight to Done |
| TC_079 | **TC_071** | Automate | A new blueprint is not made active by itself |
| TC_080 | **TC_072** | Automate | Run Log has one Refresh button and shows the last updated time |
| TC_022 | **TC_073** | Resource & Capacity | Submit a timesheet from My Submissions |
| TC_023 | **TC_074** | Resource & Capacity | Submit a time-off request |
| TC_024 | **TC_075** | Resource & Capacity | Log time for 2 days and submit the week for approval |
| TC_081 | **TC_076** | Resource & Capacity | A task logged on a day is no longer suggested for that day |
| TC_082 | **TC_077** | Resource & Capacity | Log Time offers only tasks of the chosen project |
| TC_083 | **TC_078** | Resource & Capacity | Timesheet opens on the current week, and Today shows it too |
| TC_084 | **TC_079** | Resource & Capacity | "+ Log" on a suggested task chooses that task in the form |
| TC_085 | **TC_080** | Resource & Capacity | Logging more than the daily working hours is not allowed |
| TC_086 | **TC_081** | Resource & Capacity | Logging time on a Saturday or Sunday is not allowed |
| TC_087 | **TC_082** | Resource & Capacity | Capacity Matrix shows only the chosen project team |
| TC_088 | **TC_083** | Resource & Capacity | Capacity Matrix shows normal hours and utilization |
| TC_089 | **TC_084** | Resource & Capacity | Team Workload shows all the members of the Capacity Matrix |
| TC_090 | **TC_085** | Resource & Capacity | Pending Approvals search ignores spaces before and after the name |
| TC_091 | **TC_086** | Resource & Capacity | Submit is disabled for dates that are already requested |
| TC_092 | **TC_087** | Resource & Capacity | A pending request is not shown as scheduled in Who's Out |
| TC_093 | **TC_088** | Resource & Capacity | Pending Approvals shows a half-day leave as 0.5 day |
| TC_094 | **TC_089** | Resource & Capacity | My Leave History shows a half-day leave as 0.5 day |
| TC_025 | **TC_090** | Self-Service Studio | Change the report settings and save the report |
| TC_026 | **TC_091** | Teams | Invite a new member |
| TC_027 | **TC_092** | Teams | Create a new team with members |
| TC_095 | **TC_093** | Teams | All Teams search works with a space before the word |
| TC_096 | **TC_094** | Teams | Sync from People works without an error |
| TC_097 | **TC_095** | Teams | All People search works with a space before the name |
| TC_098 | **TC_096** | Teams | Clicking a team under My Teams shows only that team |
