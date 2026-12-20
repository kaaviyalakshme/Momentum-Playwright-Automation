// Details for the new task
export const newTask = {
  milestone: 'Design Completed',    // must match a milestone name in the project
  name: `Login Task ${Date.now()}`, // a different name every run
  description: 'Test the login page',
  status: 'To Do',                  // To Do, In Progress, In Review, Blocked, Done
  assignee: 'Gokul',
  assigneeEmail: 'gokul@gmail.com', // change this too if you change the assignee
  dueDate: 'Next week',             // Today, This weekend, Next week
  priority: 'High',                 // Low, Medium, High, Critical
  tag: 'testing',
  hours: '4',
  points: '5 pts',                  // 1 pt, 2 pts, 3 pts, 5 pts, 8 pts, 13 pts
  subtask1: 'Write test cases',
  subtask2: 'Run test cases',
};

// Task for Gokul (same values as newTask, only the name is different)
export const assigneeTask = { ...newTask, name: `Gokul Task ${Date.now()}` };

// ---------- OVERVIEW BUG TEST CASES ----------

// An existing project with only a few tasks (Momentum, 3 tasks)
export const overviewProject = 'PR-004';
export const overviewProjectName = 'Momentum';

// ---------- LIST BUG TEST CASES ----------

// A task name that is typed in the Create Task form but never saved
export const draftTaskName = 'Draft task - do not save';

// ---------- TASK DETAILS BUG TEST CASES ----------

const stamp = Date.now(); // a different number every run

// A new task name for each test (e.g. detailTask('023') -> "Bug 023 Task 1797...")
export function detailTask(label: string) {
  return `Bug ${label} Task ${stamp}`;
}

export const newSubtaskName = 'Check subtask';
export const taskTemplate = 'Demo';      // an existing task template on the Templates page
export const otherUserName = 'Kaaviya';  // another user (not the member Gokul)
