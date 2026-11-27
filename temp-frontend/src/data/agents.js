// Fake agents / support team. No backend.
export const agents = [
  { id: 'ag_1', name: 'Maya Chen', email: 'maya.chen@support.example', role: 'Senior Agent', team: 'Tier 1', availability: 'online', activeTickets: 6 },
  { id: 'ag_2', name: 'Diego Alvarez', email: 'diego.alvarez@support.example', role: 'Agent', team: 'Tier 1', availability: 'online', activeTickets: 8 },
  { id: 'ag_3', name: 'Priya Nair', email: 'priya.nair@support.example', role: 'Agent', team: 'Tier 2', availability: 'busy', activeTickets: 11 },
  { id: 'ag_4', name: 'Tom Becker', email: 'tom.becker@support.example', role: 'Escalations', team: 'Tier 3', availability: 'away', activeTickets: 3 },
  { id: 'ag_5', name: 'Sara Kim', email: 'sara.kim@support.example', role: 'Agent', team: 'Tier 1', availability: 'online', activeTickets: 5 },
  { id: 'ag_6', name: 'Liam O\'Connor', email: 'liam.oconnor@support.example', role: 'Team Lead', team: 'Tier 2', availability: 'online', activeTickets: 7 },
];

export const agentById = (id) => agents.find((a) => a.id === id) || null;
