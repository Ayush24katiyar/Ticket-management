import { model, Schema, Types, type HydratedDocument } from 'mongoose';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY,
  TICKET_PRIORITY_VALUES,
  TICKET_STATUS,
  TICKET_STATUS_VALUES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from '../constants';

export interface ITicket {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: Types.ObjectId;
  assignedAgent: Types.ObjectId | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketRecord {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: string;
  assignedAgent: string | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketDetail extends TicketRecord {
  createdByName: string;
  assignedAgentName: string | null;
}

const ticketSchema = new Schema<ITicket>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: TICKET_CATEGORY_VALUES, required: true },
    priority: {
      type: String,
      enum: TICKET_PRIORITY_VALUES,
      default: TICKET_PRIORITY.MEDIUM,
      required: true,
    },
    status: {
      type: String,
      enum: TICKET_STATUS_VALUES,
      default: TICKET_STATUS.OPEN,
      required: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedAgent: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isDeleted: { type: Boolean, default: false, required: true },
  },
  { timestamps: true },
);

ticketSchema.index({ title: 'text', description: 'text' });

export const TicketModel = model<ITicket>('Ticket', ticketSchema);

export function toTicketRecord(doc: HydratedDocument<ITicket>): TicketRecord {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    category: doc.category,
    priority: doc.priority,
    status: doc.status,
    createdBy: doc.createdBy.toString(),
    assignedAgent: doc.assignedAgent ? doc.assignedAgent.toString() : null,
    isDeleted: doc.isDeleted,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
