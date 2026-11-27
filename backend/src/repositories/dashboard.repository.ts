import { Types } from 'mongoose';
import {
  TICKET_CATEGORY_VALUES,
  TICKET_PRIORITY_VALUES,
  TICKET_STATUS_VALUES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from '../constants';
import { TicketModel } from '../models/ticket.model';

export interface DashboardStats {
  total: number;
  byStatus: Record<TicketStatus, number>;
  byPriority: Record<TicketPriority, number>;
  byCategory: Record<TicketCategory, number>;
  unassigned: number;
}

interface CountRow<T extends string> {
  _id: T;
  count: number;
}

function countBy<T extends string>(rows: CountRow<T>[], values: readonly T[]): Record<T, number> {
  const result = Object.fromEntries(values.map((value) => [value, 0])) as Record<T, number>;
  for (const row of rows) {
    result[row._id] = row.count;
  }
  return result;
}

export async function getStats(createdBy?: string): Promise<DashboardStats> {
  const match: Record<string, unknown> = { isDeleted: false };
  if (createdBy) {
    match.createdBy = new Types.ObjectId(createdBy);
  }

  const [facet] = await TicketModel.aggregate<{
    total: Array<{ count: number }>;
    byStatus: CountRow<TicketStatus>[];
    byPriority: CountRow<TicketPriority>[];
    byCategory: CountRow<TicketCategory>[];
    unassigned: Array<{ count: number }>;
  }>([
    { $match: match },
    {
      $facet: {
        total: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        byCategory: [{ $group: { _id: '$category', count: { $sum: 1 } } }],
        unassigned: [
          { $match: { $or: [{ assignedAgent: null }, { assignedAgent: { $exists: false } }] } },
          { $count: 'count' },
        ],
      },
    },
  ]);

  return {
    total: facet?.total?.[0]?.count ?? 0,
    byStatus: countBy(facet?.byStatus ?? [], TICKET_STATUS_VALUES),
    byPriority: countBy(facet?.byPriority ?? [], TICKET_PRIORITY_VALUES),
    byCategory: countBy(facet?.byCategory ?? [], TICKET_CATEGORY_VALUES),
    unassigned: facet?.unassigned?.[0]?.count ?? 0,
  };
}
