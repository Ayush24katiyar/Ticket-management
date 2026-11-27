import type { Request, Response } from 'express';
import * as ticketService from '../services/ticket.service';
import { requireStringParam } from '../utils/request';
import type { TicketQueryInput } from '../validators/ticket-query.validator';
import type {
  AssignTicketInput,
  ChangePriorityInput,
  ChangeStatusInput,
  CreateTicketInput,
  UpdateTicketInput,
} from '../validators/ticket.validator';

export async function create(req: Request, res: Response): Promise<void> {
  const ticket = await ticketService.createTicket(req.user!, req.validatedBody as CreateTicketInput);
  res.status(201).json({ ticket });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const ticket = await ticketService.getTicket(req.user!, requireStringParam(req, 'id'));
  res.status(200).json({ ticket });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ticket = await ticketService.updateTicket(
    req.user!,
    requireStringParam(req, 'id'),
    req.validatedBody as UpdateTicketInput,
  );
  res.status(200).json({ ticket });
}

export async function remove(req: Request, res: Response): Promise<void> {
  await ticketService.deleteTicket(req.user!, requireStringParam(req, 'id'));
  res.status(204).send();
}

export async function list(req: Request, res: Response): Promise<void> {
  const result = await ticketService.listTickets(req.user!, req.validatedQuery as TicketQueryInput);
  res.status(200).json(result);
}

export async function assign(req: Request, res: Response): Promise<void> {
  const { agentId } = req.validatedBody as AssignTicketInput;
  const ticket = await ticketService.assignAgent(req.user!, requireStringParam(req, 'id'), agentId);
  res.status(200).json({ ticket });
}

export async function changeStatus(req: Request, res: Response): Promise<void> {
  const { status } = req.validatedBody as ChangeStatusInput;
  const ticket = await ticketService.changeStatus(req.user!, requireStringParam(req, 'id'), status);
  res.status(200).json({ ticket });
}

export async function changePriority(req: Request, res: Response): Promise<void> {
  const { priority } = req.validatedBody as ChangePriorityInput;
  const ticket = await ticketService.changePriority(req.user!, requireStringParam(req, 'id'), priority);
  res.status(200).json({ ticket });
}
