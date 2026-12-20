// Details for the new blueprint
export const newBlueprint = {
  name: `Test Blueprint ${Date.now()}`, // a different name every run
  description: 'Testing the workflow order',
  // The statuses are clicked in this order
  // Choices: To Do, In Progress, In Review, Blocked, Done
  statuses: ['To Do', 'In Progress', 'In Review', 'Done'],
};

// ---------- BUG TEST CASES ----------

const stamp = Date.now(); // a different number every run

// A new blueprint for each bug test, with the flow To Do -> In Progress -> In Review -> Done
export function bugBlueprint(label: string) {
  return { ...newBlueprint, name: `Bug ${label} Blueprint ${stamp}` };
}
