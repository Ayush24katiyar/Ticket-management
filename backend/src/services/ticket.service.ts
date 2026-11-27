import { ROLES, TICKET_STATUS, type Role } from '../constants';
import type { TicketRecord } from '../models/ticket.model';
import * as ticketRepository from '../repositories/ticket.repository';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import type { CreateTicketInput, UpdateTicketInput } from '../validators/ticket.validator';

export interface Actor {
  id: string;
  role: Role;
}

async function getActiveTicket(id: string): Promise<TicketRecord> {
  const ticket = await ticketRepository.findById(id);
  if (!ticket || ticket.isDeleted) {
    throw new NotFoundError('Ticket not found');
  }
  return ticket;
}

function assertOwnerOrAgent(actor: Actor, ticket: TicketRecord): void {
  if (actor.role !== ROLES.AGENT && ticket.createdBy !== actor.id) {
    throw new ForbiddenError('You do not have access to this ticket');
  }
}

export async function createTicket(actor: Actor, input: CreateTicketInput): Promise<TicketRecord> {
  return ticketRepository.createTicket({
    title: input.title,
    description: input.description,
    category: input.category,
    priority: input.priority,
    status: TICKET_STATUS.OPEN,
    createdBy: actor.id,
  });
}

export async function getTicket(actor: Actor, id: string): Promise<TicketRecord> {
  const ticket = await getActiveTicket(id);
  assertOwnerOrAgent(actor, ticket);
  return ticket;
}

export async function updateTicket(
  actor: Actor,
  id: string,
  patch: UpdateTicketInput,
): Promise<TicketRecord> {
  const ticket = await getActiveTicket(id);
  assertOwnerOrAgent(actor, ticket);

  if (actor.role === ROLES.USER && ticket.status !== TICKET_STATUS.OPEN) {
    throw new ForbiddenError('Tickets can only be edited while OPEN');
  }

  const updated = await ticketRepository.updateById(id, patch);
  if (!updated) {
    throw new NotFoundError('Ticket not found');
  }
  return updated;
}

export async function deleteTicket(actor: Actor, id: string): Promise<void> {
  const ticket = await getActiveTicket(id);
  if (actor.role !== ROLES.AGENT) {
    throw new ForbiddenError();
  }
  await ticketRepository.softDeleteById(ticket.id);
}

export async function listTickets(actor: Actor): Promise<TicketRecord[]> {
  return actor.role === ROLES.AGENT
    ? ticketRepository.findAllActive()
    : ticketRepository.findByOwner(actor.id);
}
