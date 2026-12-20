// Sample details for the new webhook
export const newWebhook = {
  url: `https://example.com/webhook/${Date.now()}`, // sample address, different every run
  secretKey: 'sample-secret-key-123',               // sample only, never use a real key here
  events: ['task.created', 'task.updated'],         // task.created, task.updated, task.completed
};
