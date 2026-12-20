import { defineConfig, devices } from '@playwright/test';

// The folders run in this order, from top to bottom.
// When you create a new folder in tests, add its name here, or its tests will not run.
// (Login is not in this list: it runs on its own and logs in by itself.)
const order = [
  'Dashboard',
  'Project',
  'Tasks',
  'Portfolio',
  'Goals',
  'PlanGantt',
  'Docs',
  'Whiteboards',
  'Automate',
  'ResourceCapacity',
  'SelfServiceStudio',
  'Teams',
];

export default defineConfig({
  testDir: './tests',
  // "npm run test:positive" sets SKIP_BUGS, so the bug files (*Bug.spec.ts) are skipped
  testIgnore: process.env.SKIP_BUGS ? '**/*Bug.spec.ts' : undefined,
  timeout: 60_000,              // Maximum time for one test (60 seconds)
  expect: { timeout: 10_000 },  // Maximum time to wait for each check (10 seconds)
  fullyParallel: false,         // Run the tests in a file from top to bottom
  workers: 1,                   // Run one test at a time
  projects: [
    // Login tests check the login page, so they start logged out
    { name: 'Login', testDir: './tests/Login' },

    // Log in once as admin and save the login in auth/admin.json
    { name: 'setup', testDir: './tests', testMatch: 'auth.setup.ts' },

    // All the other folders start already logged in (they use auth/admin.json)
    ...order.map((folder) => ({
      name: folder,
      testDir: `./tests/${folder}`,
      dependencies: ['setup'],
      use: { storageState: 'auth/admin.json' },
    })),
  ],
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'https://momentumdemo.inaivia.com',
    screenshot: 'only-on-failure',
    // Pause between steps (used by "npm run test:slow")
    launchOptions: { slowMo: Number(process.env.SLOWMO) || 0 },
  },
});
