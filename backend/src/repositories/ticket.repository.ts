import { Types } from 'mongoose';
import {
  TICKET_SORT_MAP,
  type TicketCategory,
  type TicketPriority,
  type TicketSort,
  type TicketStatus,
} from '../constants';
import { TicketModel, toTicketRecord, type TicketRecord } from '../models/ticket.model';

export interface CreateTicketRecordInput {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: string;
}

export interface TicketFieldPatch {
  title?: string;
  description?: string;
  category?: TicketCategory;
  priority?: TicketPriority;
  status?: TicketStatus;
  assignedAgent?: string | null;
}

export async function createTicket(input: CreateTicketRecordInput): Promise<TicketRecord> {
  const doc = await TicketModel.create({
    ...input,
    createdBy: new Types.ObjectId(input.createdBy),
  });
  return toTicketRecord(doc);
}

export async function findById(id: string): Promise<TicketRecord | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const doc = await TicketModel.findById(id).exec();
  return doc ? toTicketRecord(doc) : null;
}

export async function updateFieldsById(id: string, patch: TicketFieldPatch): Promise<TicketRecord | null> {
  const $set: Record<string, unknown> = { ...patch };
  if ('assignedAgent' in patch) {
    $set.assignedAgent = patch.assignedAgent === null ? null : new Types.ObjectId(patch.assignedAgent as string);
  }
  const doc = await TicketModel.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true }).exec();
  return doc ? toTicketRecord(doc) : null;
}

export async function softDeleteById(id: string): Promise<void> {
  await TicketModel.updateOne({ _id: id }, { $set: { isDeleted: true } }).exec();
}

export interface FindTicketsCriteria {
  createdBy?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  assignedTo?: string;
  search?: string;
  page: number;
  limit: number;
  sort: TicketSort;
}

export interface TicketPage {
  data: TicketRecord[];
  total: number;
}

export async function findTickets(criteria: FindTicketsCriteria): Promise<TicketPage> {
  const filter: Record<string, unknown> = { isDeleted: false };

  if (criteria.createdBy) filter.createdBy = new Types.ObjectId(criteria.createdBy);
  if (criteria.status) filter.status = criteria.status;
  if (criteria.priority) filter.priority = criteria.priority;
  if (criteria.category) filter.category = criteria.category;
  if (criteria.assignedTo) filter.assignedAgent = new Types.ObjectId(criteria.assignedTo);
  if (criteria.search) filter.$text = { $search: criteria.search };

  const skip = (criteria.page - 1) * criteria.limit;
  const [docs, total] = await Promise.all([
    TicketModel.find(filter)
      .sort(TICKET_SORT_MAP[criteria.sort])
      .skip(skip)
      .limit(criteria.limit)
      .exec(),
    TicketModel.countDocuments(filter).exec(),
  ]);

  return { data: docs.map(toTicketRecord), total };
}
