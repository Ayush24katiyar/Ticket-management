export const TICKET_STATUS = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
} as const;

export type TicketStatus = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS];

export const TICKET_STATUS_VALUES = Object.values(TICKET_STATUS) as [TicketStatus, ...TicketStatus[]];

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

export const TICKET_SORT_VALUES = ['createdAt:desc', 'createdAt:asc', 'updatedAt:desc', 'title:asc'] as const;

export type TicketSort = (typeof TICKET_SORT_VALUES)[number];

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: string;
  assignedAgent: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export const ALLOWED_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: ['CLOSED'],
  CLOSED: [],
};

export interface TicketDetail extends Ticket {
  createdByName: string;
  assignedAgentName: string | null;
}

export interface TicketListResponse {
  data: Ticket[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TicketQuery {
  q?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  assignedTo?: string;
  page: number;
  limit: number;
  sort: TicketSort;
}

export interface TicketFormValues {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
}
