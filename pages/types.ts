// The shape of the data that the page objects fill into forms.
// The values themselves are in test-data/ (pages never import test-data).

export type Rule = {
  name: string; trigger: string; conditionField: string; conditionValue: string; action: string; actionValue: string;
};

export type Doc = { mode: string; scope: string; title: string };

export type Objective = { title: string; description: string; healthStatus: string; owner: string; dueDate: string };

export type Phase = { number: string; name: string; startDate: string; dueDate: string; description: string };

export type GuidedProject = {
  code: string; name: string; methodology: string; priority: string; description: string;
  startDate: string; endDate: string; manager: string; client: string;
};
export type GuidedMilestone = { name: string; dueDate: string };
export type GuidedTask = { title: string; assignee: string };

export type ProjectEdit = {
  name: string; description: string; status: string; priority: string; projectType: string; healthStatus: string;
  startDate: string; endDate: string; manager: string; teamMember: string; budget: string; hourlyRate: string;
  billingType: string; client: string;
};

export type TimeOffRequest = { category: string; duration: string; reason: string };

export type TimeEntry = { task: string; hours: string; notes: string };

export type Task = {
  milestone: string; name: string; description: string; status: string; assignee: string; assigneeEmail: string;
  dueDate: string; priority: string; tag: string; hours: string; points: string; subtask1: string; subtask2: string;
};

export type Member = { name: string; email: string; role: string; password: string };

export type Team = { name: string; handle: string; members: string[]; description: string };
