import { api } from './client';
import type { ActivityEntry } from '../types/activity';

export async function getActivity(ticketId: string): Promise<ActivityEntry[]> {
  const { data } = await api.get<{ data: ActivityEntry[] }>(`/tickets/${ticketId}/activity`);
  return data.data;
}

export async function addComment(ticketId: string, message: string): Promise<ActivityEntry> {
  const { data } = await api.post<{ activity: ActivityEntry }>(`/tickets/${ticketId}/comments`, {
    message,
  });
  return data.activity;
}
