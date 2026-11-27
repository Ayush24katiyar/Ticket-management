import { z } from 'zod';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY,
  TICKET_PRIORITY_VALUES,
  TICKET_STATUS_VALUES,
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

export const assignTicketSchema = z.object({
  agentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid agent id'),
});

export const changeStatusSchema = z.object({
  status: z.enum(TICKET_STATUS_VALUES),
});

export const changePrioritySchema = z.object({
  priority: z.enum(TICKET_PRIORITY_VALUES),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type AssignTicketInput = z.infer<typeof assignTicketSchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
export type ChangePriorityInput = z.infer<typeof changePrioritySchema>;
