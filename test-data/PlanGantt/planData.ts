// Details for the new phase
export const newPhase = {
  number: '3',                       // the project already has 2 milestones, so the next phase is 3
  name: `Test Phase ${Date.now()}`,  // a different name every run
  startDate: '2026-12-21',           // yyyy-mm-dd (this form needs the year first)
  dueDate: '2026-12-30',             // yyyy-mm-dd
  description: 'Testing phase of the project',
};

// ---------- BUG TEST CASES ----------

// A new task with no dates (Bug-322: it must not be on the critical path)
export const undatedTaskName = `Bug 322 Task ${Date.now()}`;
