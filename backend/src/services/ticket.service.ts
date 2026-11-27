import {
  ACTIVITY_TYPE,
  ALLOWED_STATUS_TRANSITIONS,
  ROLES,
  TICKET_STATUS,
  type Role,
  type TicketPriority,
  type TicketStatus,
} from '../constants';
import type { TicketDetail, TicketRecord } from '../models/ticket.model';
import * as activityRepository from '../repositories/activity.repository';
import * as ticketRepository from '../repositories/ticket.repository';
import * as userRepository from '../repositories/user.repository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';
import type { TicketQueryInput } from '../validators/ticket-query.validator';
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

async function applyPatch(id: string, patch: ticketRepository.TicketFieldPatch): Promise<TicketRecord> {
  const ticket = await ticketRepository.updateFieldsById(id, patch);
  if (!ticket) {
    throw new NotFoundError('Ticket not found');
  }
  return ticket;
}

export async function createTicket(actor: Actor, input: CreateTicketInput): Promise<TicketRecord> {
  const ticket = await ticketRepository.createTicket({
    title: input.title,
    description: input.description,
    category: input.category,
    priority: input.priority,
    status: TICKET_STATUS.OPEN,
    createdBy: actor.id,
  });

  await activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.CREATED,
    message: 'Ticket created',
  });

  return ticket;
}

async function withNames(ticket: TicketRecord): Promise<TicketDetail> {
  const [creator, agent] = await Promise.all([
    userRepository.findById(ticket.createdBy),
    ticket.assignedAgent ? userRepository.findById(ticket.assignedAgent) : Promise.resolve(null),
  ]);

  return {
    ...ticket,
    createdByName: creator?.name ?? 'Unknown user',
    assignedAgentName: agent?.name ?? null,
  };
}

export async function getTicket(actor: Actor, id: string): Promise<TicketDetail> {
  const ticket = await getActiveTicket(id);
  assertOwnerOrAgent(actor, ticket);
  return withNames(ticket);
}

export async function getTicketForHistory(actor: Actor, id: string): Promise<TicketRecord> {
  const ticket = await ticketRepository.findById(id);
  if (!ticket) {
    throw new NotFoundError('Ticket not found');
  }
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

  const updated = await applyPatch(id, patch);

  await activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.UPDATED,
    message: `Ticket updated: ${Object.keys(patch).join(', ')}`,
  });

  return updated;
}

export async function deleteTicket(actor: Actor, id: string): Promise<void> {
  const ticket = await getActiveTicket(id);
  if (actor.role !== ROLES.AGENT) {
    throw new ForbiddenError();
  }

  await ticketRepository.softDeleteById(ticket.id);

  await activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.DELETED,
    message: 'Ticket deleted',
  });
}

export interface TicketListResult {
  data: TicketRecord[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function listTickets(actor: Actor, query: TicketQueryInput): Promise<TicketListResult> {
  const result = await ticketRepository.findTickets({
    createdBy: actor.role === ROLES.AGENT ? undefined : actor.id,
    status: query.status,
    priority: query.priority,
    category: query.category,
    assignedTo: query.assignedTo,
    search: query.q,
    page: query.page,
    limit: query.limit,
    sort: query.sort,
  });

  return {
    data: result.data,
    page: query.page,
    limit: query.limit,
    total: result.total,
    totalPages: Math.ceil(result.total / query.limit),
  };
}

export async function assignAgent(actor: Actor, id: string, agentId: string): Promise<TicketRecord> {
  const ticket = await getActiveTicket(id);
  const agent = await userRepository.findById(agentId);

  if (!agent || agent.role !== ROLES.AGENT) {
    throw new BadRequestError('agentId must refer to an existing AGENT', [
      { field: 'agentId', message: 'User does not exist or is not an AGENT' },
    ]);
  }

  const updated = await applyPatch(ticket.id, { assignedAgent: agent.id });

  await activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.ASSIGNED,
    message: `Ticket assigned to ${agent.name}`,
    meta: { to: agent.id },
  });

  return updated;
}

export async function changeStatus(
  actor: Actor,
  id: string,
  status: TicketStatus,
): Promise<TicketRecord> {
  const ticket = await getActiveTicket(id);
  const allowed = ALLOWED_STATUS_TRANSITIONS[ticket.status];

  if (!allowed.includes(status)) {
    throw new BadRequestError(`Cannot change status from ${ticket.status} to ${status}`, [
      {
        field: 'status',
        message: allowed.length > 0 ? `Allowed next status: ${allowed.join(', ')}` : 'No further status changes allowed',
      },
    ]);
  }

  const updated = await applyPatch(ticket.id, { status });

  await activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.STATUS_CHANGED,
    message: `Status changed from ${ticket.status} to ${status}`,
    meta: { from: ticket.status, to: status },
  });

  return updated;
}

export async function changePriority(
  actor: Actor,
  id: string,
  priority: TicketPriority,
): Promise<TicketRecord> {
  const ticket = await getActiveTicket(id);
  const updated = await applyPatch(ticket.id, { priority });

  await activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.PRIORITY_CHANGED,
    message: `Priority changed from ${ticket.priority} to ${priority}`,
    meta: { from: ticket.priority, to: priority },
  });

  return updated;
}
