import { api } from './client';
import type {
  Ticket,
  TicketDetail,
  TicketFormValues,
  TicketListResponse,
  TicketPriority,
  TicketQuery,
  TicketStatus,
} from '../types/ticket';

export async function listTickets(query: TicketQuery): Promise<TicketListResponse> {
  const { data } = await api.get<TicketListResponse>('/tickets', { params: query });
  return data;
}

export async function getTicket(id: string): Promise<TicketDetail> {
  const { data } = await api.get<{ ticket: TicketDetail }>(`/tickets/${id}`);
  return data.ticket;
}

export async function createTicket(values: TicketFormValues): Promise<Ticket> {
  const { data } = await api.post<{ ticket: Ticket }>('/tickets', values);
  return data.ticket;
}

export async function updateTicket(id: string, values: TicketFormValues): Promise<Ticket> {
  const { data } = await api.patch<{ ticket: Ticket }>(`/tickets/${id}`, values);
  return data.ticket;
}

export async function assignAgent(id: string, agentId: string): Promise<Ticket> {
  const { data } = await api.patch<{ ticket: Ticket }>(`/tickets/${id}/assign`, { agentId });
  return data.ticket;
}

export async function changeStatus(id: string, status: TicketStatus): Promise<Ticket> {
  const { data } = await api.patch<{ ticket: Ticket }>(`/tickets/${id}/status`, { status });
  return data.ticket;
}

export async function changePriority(id: string, priority: TicketPriority): Promise<Ticket> {
  const { data } = await api.patch<{ ticket: Ticket }>(`/tickets/${id}/priority`, { priority });
  return data.ticket;
}

export async function deleteTicket(id: string): Promise<void> {
  await api.delete(`/tickets/${id}`);
}
