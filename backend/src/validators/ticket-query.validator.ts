import { z } from 'zod';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY_VALUES,
  TICKET_SORT_VALUES,
  TICKET_STATUS_VALUES,
} from '../constants';

export const ticketQuerySchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  status: z.enum(TICKET_STATUS_VALUES).optional(),
  priority: z.enum(TICKET_PRIORITY_VALUES).optional(),
  category: z.enum(TICKET_CATEGORY_VALUES).optional(),
  assignedTo: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid agent id').optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(TICKET_SORT_VALUES).default('createdAt:desc'),
});

export type TicketQueryInput = z.infer<typeof ticketQuerySchema>;
