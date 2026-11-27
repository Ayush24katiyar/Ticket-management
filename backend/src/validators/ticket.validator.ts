import { z } from 'zod';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY,
  TICKET_PRIORITY_VALUES,
} from '../constants';

export const createTicketSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10),
  category: z.enum(TICKET_CATEGORY_VALUES),
  priority: z.enum(TICKET_PRIORITY_VALUES).default(TICKET_PRIORITY.MEDIUM),
});

export const updateTicketSchema = z
  .object({
    title: z.string().trim().min(3).max(100).optional(),
    description: z.string().trim().min(10).optional(),
    category: z.enum(TICKET_CATEGORY_VALUES).optional(),
    priority: z.enum(TICKET_PRIORITY_VALUES).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
    path: ['body'],
  });

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
