// Details for the new project (required fields only)
export const newProject = {
  code: `TEST-${Date.now()}`, // a different code every run
  name: `Test Project ${Date.now()}`, // a different name every run
  status: 'Not started',
  startDate: '16-12-2026', // dd-mm-yyyy
  manager: 'Manager', // TODO: add a manager name from the dropdown
};

// The project to edit (its code in the projects list)
export const projectCode = 'TEST-1797398245572';

// New values for all the fields in the Edit project form
export const editData = {
  name: 'Trace',
  description: 'Edited by Playwright',
  status: 'In progress',     // Not started, In progress, On hold, Completed, Cancelled
  priority: 'High',          // Low, Medium, High, Critical
  projectType: 'Internal',   // Internal, Client, Product
  healthStatus: 'Green',     // Green, Yellow, Red
  startDate: '16-12-2026',   // dd-mm-yyyy
  endDate: '31-12-2026',     // must be after the start date
  manager: 'Kaaviya',        // Kaaviya
  teamMember: 'Gokul',       // same names as manager
  budget: '50000.00',
  hourlyRate: '500',
  billingType: 'Fixed',      // Fixed, Hourly
  client: 'Test Client',
};

// The 2 milestones to add (due dates are between the project's start and end date)
export const milestone1 = {
  name: 'Design Completed',
  dueDate: '20-12-2026', // dd-mm-yyyy
  description: 'All designs are approved',
};

export const milestone2 = {
  name: 'Testing Completed',
  dueDate: '28-12-2026', // dd-mm-yyyy
  description: 'All test cases are passed',
};

const number = Date.now(); // a different number every run

// ---------- PROJECT BY METHODOLOGY (one project per run) ----------

export const methodProject = {
  methodology: 'Waterfall', // Waterfall or Agile: change only this word
  code: `METHOD-${number}`,
  name: `Method Project ${number}`,
  taskName: `Method Task ${number}`,
  status: 'Not started',
  startDate: '17-12-2026', // dd-mm-yyyy
  manager: 'Manager',
};

// Used only when the methodology is Waterfall
export const waterfallMilestone = {
  name: `Milestone ${number}`,
  dueDate: '28-12-2026', // dd-mm-yyyy
  description: 'All designs are approved',
};

// Used only when the methodology is Agile
export const agileSprint = {
  name: `Sprint ${number}`,
  startDate: '18-12-2026', // dd-mm-yyyy
  endDate: '31-12-2026',   // must be after the start date
  goal: 'Finish the login page',
};

// ---------- BUG TEST CASES ----------

const bug = Date.now(); // a different number every run

// Existing projects on the site that the bug test cases only look at (nothing is changed)
export const bugData = {
  agileProjectUrl: '/projects/2fd810c3-8723-4a57-ad31-a8e9c2d92833',     // Momentum (PR-004), Agile with sprints
  agileProjectCode: 'PR-004',
  noEndDateProjectUrl: '/projects/aa6a8e47-fb55-4535-91b0-44b6f77a4117', // 2567, Agile, start 21 Dec 2026, no end date
  waterfallProjectUrl: '/projects/a79e2c22-6497-413c-9574-d2db11a00fe6', // Swiggy Food Delivery, Waterfall
  notAssignedProject: 'Swiggy Food Delivery', // Gokul (member) is not on this project's team

  // Template (Bug-030): captured from the Agile project above
  templateName: `Agile Template ${bug}`,
  templateProjectCode: `TPL-${bug}`,
  templateProjectName: `Template Project ${bug}`,

  // Expense (Bug-125)
  expense: { description: `Consulting Expense ${bug}`, category: 'Consulting', amount: '100' },

  // Task (Bug-110, Bug-143): only a name, no story points
  taskName: `Bug Task ${bug}`,
  subtask1: 'Write test cases', // Bug-110: the task gets 2 subtasks
  subtask2: 'Run test cases',
};

// A new project for a bug test case (each test gives its own label, so the codes are different)
export function bugProject(label: string, methodology = 'Waterfall') {
  return { ...newProject, code: `BUG${label}-${bug}`, name: `Bug ${label} Project ${bug}`, methodology };
}
