// Details for the new report
export const newReport = {
  preset: 'This month',       // All time, Today, This week, Last week, This month, Last month, This quarter
  groupBy: 'Priority',        // Status, Priority, Project, Assignee
  metric: 'Estimated hours',  // Task count, Story points, Logged hours, Estimated hours, Billable hours,
                              // Hours variance (Actual - Est), Billable amount ($), Labor cost ($), Gross margin ($)
  name: `Test Report ${Date.now()}`, // a different name every run
};
