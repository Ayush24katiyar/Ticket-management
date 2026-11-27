import { api } from './client';
import type {
  Ticket,
  TicketFormValues,
  TicketListResponse,
  TicketQuery,
} from '../types/ticket';

export async function listTickets(query: TicketQuery): Promise<TicketListResponse> {
  const { data } = await api.get<TicketListResponse>('/tickets', { params: query });
  return data;
}

export async function getTicket(id: string): Promise<Ticket> {
  const { data } = await api.get<{ ticket: Ticket }>(`/tickets/${id}`);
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
