import { model, Schema, Types, type HydratedDocument } from 'mongoose';
import { ACTIVITY_TYPE_VALUES, type ActivityType } from '../constants';

export interface IActivity {
  ticketId: Types.ObjectId;
  actor: Types.ObjectId;
  type: ActivityType;
  message: string;
  meta: { from?: string; to?: string };
  createdAt: Date;
}

export interface ActivityRecord {
  id: string;
  ticketId: string;
  actor: string;
  actorName: string;
  type: ActivityType;
  message: string;
  meta: { from?: string; to?: string };
  createdAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    ticketId: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
    actor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ACTIVITY_TYPE_VALUES, required: true },
    message: { type: String, required: true },
    meta: {
      type: { from: String, to: String },
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ ticketId: 1, createdAt: 1 });

export const ActivityModel = model<IActivity>('Activity', activitySchema);

interface PopulatedActor {
  _id: Types.ObjectId;
  name: string;
}

export function toActivityRecord(doc: HydratedDocument<IActivity>): ActivityRecord {
  const actor = doc.actor as unknown as PopulatedActor;
  return {
    id: doc._id.toString(),
    ticketId: doc.ticketId.toString(),
    actor: actor._id.toString(),
    actorName: actor.name,
    type: doc.type,
    message: doc.message,
    meta: { from: doc.meta?.from, to: doc.meta?.to },
    createdAt: doc.createdAt,
  };
}
