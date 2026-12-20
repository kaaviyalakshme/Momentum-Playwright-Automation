import { test } from '@playwright/test';

// Add a "Bug" note to the test report
export function reportBug(description: string) {
  test.info().annotations.push({ type: 'Bug', description });
}
