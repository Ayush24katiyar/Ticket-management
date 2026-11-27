export const ACTIVITY_TYPE = {
  CREATED: 'CREATED',
  UPDATED: 'UPDATED',
  ASSIGNED: 'ASSIGNED',
  STATUS_CHANGED: 'STATUS_CHANGED',
  PRIORITY_CHANGED: 'PRIORITY_CHANGED',
  DELETED: 'DELETED',
  COMMENT: 'COMMENT',
} as const;

export type ActivityType = (typeof ACTIVITY_TYPE)[keyof typeof ACTIVITY_TYPE];

export const ACTIVITY_TYPE_VALUES = Object.values(ACTIVITY_TYPE) as [ActivityType, ...ActivityType[]];

export const BCRYPT_SALT_ROUNDS = 10;

export const ROLES = {
  USER: 'USER',
  AGENT: 'AGENT',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_VALUES = Object.values(ROLES) as [Role, ...Role[]];

export const TICKET_STATUS = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
} as const;

export type TicketStatus = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS];

export const TICKET_STATUS_VALUES = Object.values(TICKET_STATUS) as [TicketStatus, ...TicketStatus[]];

export const TICKET_SORT_VALUES = [
  'createdAt:desc',
  'createdAt:asc',
  'updatedAt:desc',
  'updatedAt:asc',
  'title:asc',
  'title:desc',
] as const;

export type TicketSort = (typeof TICKET_SORT_VALUES)[number];

export const TICKET_SORT_MAP: Record<TicketSort, Record<string, 1 | -1>> = {
  'createdAt:desc': { createdAt: -1 },
  'createdAt:asc': { createdAt: 1 },
  'updatedAt:desc': { updatedAt: -1 },
  'updatedAt:asc': { updatedAt: 1 },
  'title:asc': { title: 1 },
  'title:desc': { title: -1 },
};

export const ALLOWED_STATUS_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> = {
  [TICKET_STATUS.OPEN]: [TICKET_STATUS.IN_PROGRESS],
  [TICKET_STATUS.IN_PROGRESS]: [TICKET_STATUS.RESOLVED],
  [TICKET_STATUS.RESOLVED]: [TICKET_STATUS.CLOSED],
  [TICKET_STATUS.CLOSED]: [],
};

export const TICKET_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;

export type TicketPriority = (typeof TICKET_PRIORITY)[keyof typeof TICKET_PRIORITY];

export const TICKET_PRIORITY_VALUES = Object.values(TICKET_PRIORITY) as [TicketPriority, ...TicketPriority[]];

export const TICKET_CATEGORY = {
  BUG: 'BUG',
  BILLING: 'BILLING',
  ACCOUNT: 'ACCOUNT',
  OTHER: 'OTHER',
} as const;

export type TicketCategory = (typeof TICKET_CATEGORY)[keyof typeof TICKET_CATEGORY];

export const TICKET_CATEGORY_VALUES = Object.values(TICKET_CATEGORY) as [TicketCategory, ...TicketCategory[]];
