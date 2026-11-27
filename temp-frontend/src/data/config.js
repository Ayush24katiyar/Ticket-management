// Status & priority configuration — drives chips, filters, and the admin settings page.
export const STATUSES = [
  { id: 'open', label: 'Open', color: '#2563eb', type: 'open' },
  { id: 'in_progress', label: 'In Progress', color: '#d97706', type: 'open' },
  { id: 'pending', label: 'Pending', color: '#7c3aed', type: 'pending' },
  { id: 'escalated', label: 'Escalated', color: '#dc2626', type: 'open' },
  { id: 'resolved', label: 'Resolved', color: '#16a34a', type: 'resolved' },
  { id: 'closed', label: 'Closed', color: '#6b7280', type: 'closed' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low', color: '#6b7280', rank: 0 },
  { id: 'medium', label: 'Medium', color: '#2563eb', rank: 1 },
  { id: 'high', label: 'High', color: '#ea580c', rank: 2 },
  { id: 'urgent', label: 'Urgent', color: '#dc2626', rank: 3 },
];

export const TICKET_TYPES = ['Question', 'Incident', 'Problem', 'Feature Request', 'Bug'];

export const statusById = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];
export const priorityById = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[1];

// SLA target hours per priority (for display only in this fake build).
export const SLA_HOURS = { urgent: 4, high: 8, medium: 24, low: 72 };
