const number = Date.now(); // a different number every run

// Step 1: Project
export const guidedProject = {
  code: `GUIDED-${number}`,
  name: `Guided Project ${number}`,
  methodology: 'Waterfall',      // keep Waterfall, because it uses milestones
  priority: 'High',              // Low, Medium, High, Critical
  description: 'Created with guided setup',
  startDate: '17-12-2026',       // dd-mm-yyyy
  endDate: '31-12-2026',         // dd-mm-yyyy
  manager: 'Kaaviya',            // Admin, Gokul, Jenish, Kaaviya, Kiyara, Manager
  client: 'Test Client',
};

// Step 2: Milestone
export const guidedMilestone = {
  name: 'Design Completed',
  dueDate: '24-12-2026',         // dd-mm-yyyy, between the project's start and end date
};

// Step 3: Task (it is added to the milestone above)
export const guidedTask = {
  title: `Guided Task ${number}`,
  assignee: 'Gokul',             // same names as manager
};
