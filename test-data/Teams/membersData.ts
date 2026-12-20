const number = Date.now(); // a different number every run

// Details for the new member (test values only, never use a real person's email here)
export const newMember = {
  name: `Test Member ${number}`,
  email: `test.member.${number}@example.com`,
  role: 'Viewer',                    // Admin, Manager, Member, Viewer, Senior QA lead
  password: `Temp@${number}`,        // a temporary password, different every run
};

// ---------- BUG TEST CASES ----------

export const existingPerson = { name: 'Kiyara', email: 'kiyara@gmail.com' };  // a person in All People
