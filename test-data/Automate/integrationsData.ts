// Sample details for the new connector
export const newConnector = {
  platform: 'Generic Webhook',  // Slack, Microsoft Teams, Discord, Generic Webhook
  url: `https://example.com/connector/${Date.now()}`, // sample address, different every run
  // task.created and task.completed are already selected, so we only add this one
  // (clicking a selected event removes it)
  event: 'task.updated',
};
