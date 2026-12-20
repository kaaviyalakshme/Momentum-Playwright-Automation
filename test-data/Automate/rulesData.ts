// Details for the new rule:
// WHEN a task is created, IF the priority is Critical, THEN set the status to To do
export const newRule = {
  name: `Test Rule ${Date.now()}`,  // a different name every run
  trigger: 'A task is created',     // A task is created, A task is updated
  conditionField: 'Priority',       // Status, Priority
  conditionValue: 'Critical',       // for Priority: Low, Medium, High, Critical
  action: 'Set status',             // Set status, Set priority
  actionValue: 'To do',             // for Set status: To do, In progress, In review, Blocked, Done
};

// ---------- BUG TEST CASES ----------

// An existing rule, searched with spaces in front of its name (Bug-360)
export const searchRuleName = 'Task Assign';
