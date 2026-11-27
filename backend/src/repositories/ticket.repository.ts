import { Types } from 'mongoose';
import type { TicketCategory, TicketPriority, TicketStatus } from '../constants';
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

export async function findByOwner(userId: string): Promise<TicketRecord[]> {
  const docs = await TicketModel.find({
    createdBy: new Types.ObjectId(userId),
    isDeleted: false,
  }).exec();
  return docs.map(toTicketRecord);
}

export async function findAllActive(): Promise<TicketRecord[]> {
  const docs = await TicketModel.find({ isDeleted: false }).exec();
  return docs.map(toTicketRecord);
}
