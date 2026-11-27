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

export interface UpdateTicketRecordInput {
  title?: string;
  description?: string;
  category?: TicketCategory;
  priority?: TicketPriority;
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

export async function updateById(id: string, patch: UpdateTicketRecordInput): Promise<TicketRecord | null> {
  const doc = await TicketModel.findByIdAndUpdate(id, { $set: patch }, { new: true, runValidators: true }).exec();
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
