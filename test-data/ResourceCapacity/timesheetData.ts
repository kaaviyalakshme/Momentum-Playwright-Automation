// The time to log for 2 days. The test finds an empty week by itself.
export const day1 = {
  task: 'Login Task',     // the first task that contains this name is selected
  hours: '4',
  notes: 'Tested the login page',
};

/*export const day2 = {
  task: 'Login Task',
  hours: '5',
  notes: 'Tested the project page',
};*/

// ---------- BUG TEST CASES ----------

export const bugLog = { hours: '0.25', notes: 'Bug test entry' };  // a small time entry
export const overLimitHours = '10';     // more than the 8 hours per day set in Settings > Working Days & Hours
export const otherProject = 'PR-001';   // HRMS: a different project from the one the new task is in
export const capacityProject = 'PR-011';  // Swiggy Food Delivery (team: Manager, Admin, Kaaviya)
export const notOnTeam = 'Gokul';         // a member who is not on that project's team
