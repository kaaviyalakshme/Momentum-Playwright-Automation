const number = Date.now(); // a different number every run

// Details for the new team
export const newTeam = {
  name: `Test Team ${number}`,
  handle: `@test_team_${number}`,
  members: ['Kaaviya', 'Gokul'], // Admin, Gokul, Jenish, Kaaviya, Kiyara, Manager
  description: 'Team for testing the project',
};

// ---------- BUG TEST CASES ----------

export const existingTeam = 'Swiggy BA Team';   // a team that is in All Teams and in My Teams
export const teamSearchWord = 'Swiggy';         // a word from its name
