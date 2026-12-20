// Details for the new objective
export const newObjective = {
  title: `Test Objective ${Date.now()}`, // a different title every run
  description: 'Complete the login and project testing',
  healthStatus: 'On track',                    // On track, At risk, Off track, Achieved
  owner: 'Kaaviya',                            // Admin, Gokul, Jenish, Kaaviya, Kiyara, Manager
  dueDate: 'End of Year 2026 (Dec 31, 2026)',  // or: Annual 2027 (Dec 31, 2027)
};

// ---------- BUG TEST CASES ----------

const stamp = Date.now(); // a different number every run

// A new objective for each bug test (e.g. bugObjective('300') -> "Bug 300 Objective 1797...")
export function bugObjective(label: string) {
  return { ...newObjective, title: `Bug ${label} Objective ${stamp}` };
}

// Key results: the current value starts at 0, so both are far from their target
export const keyResult1 = { name: 'New leads', target: '100', unit: 'leads' };
export const keyResult2 = { name: 'New members', target: '100', unit: 'members' };

// A cycle and its dates
export const cycle = { name: 'Q1 2026', start: '2026-01-01', end: '2026-03-31' };
