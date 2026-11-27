import { Types } from 'mongoose';
import type { ActivityType } from '../constants';
import { ActivityModel, toActivityRecord, type ActivityRecord } from '../models/activity.model';

export interface CreateActivityInput {
  ticketId: string;
  actor: string;
  type: ActivityType;
  message: string;
  meta?: { from?: string; to?: string };
}

export async function createActivity(input: CreateActivityInput): Promise<ActivityRecord> {
  const doc = await ActivityModel.create({
    ticketId: new Types.ObjectId(input.ticketId),
    actor: new Types.ObjectId(input.actor),
    type: input.type,
    message: input.message,
    meta: input.meta ?? {},
  });
  await doc.populate('actor', 'name');
  return toActivityRecord(doc);
}

export async function findByTicketId(ticketId: string): Promise<ActivityRecord[]> {
  const docs = await ActivityModel.find({ ticketId: new Types.ObjectId(ticketId) })
    .populate('actor', 'name')
    .sort({ createdAt: 1, _id: 1 })
    .exec();
  return docs.map(toActivityRecord);
}
