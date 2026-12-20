// Details for the new form
export const newForm = {
  title: `Test Form ${Date.now()}`, // a different title every run
  description: 'Form to report a bug',
};

// The 2 form fields
// Types: text, textarea, email, number (select may also ask for its choices)
export const field1 = { label: 'Bug Title', type: 'text' };
export const field2 = { label: 'Your Email', type: 'email' };
