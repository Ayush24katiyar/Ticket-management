export type ActivityType =
  | 'CREATED'
  | 'UPDATED'
  | 'ASSIGNED'
  | 'STATUS_CHANGED'
  | 'PRIORITY_CHANGED'
  | 'DELETED'
  | 'COMMENT';

export interface ActivityEntry {
  id: string;
  ticketId: string;
  actor: string;
  actorName: string;
  type: ActivityType;
  message: string;
  meta: { from?: string; to?: string };
  createdAt: string;
}
