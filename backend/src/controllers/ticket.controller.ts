import type { Request, Response } from 'express';
import * as ticketService from '../services/ticket.service';
import { requireStringParam } from '../utils/request';
import type { CreateTicketInput, UpdateTicketInput } from '../validators/ticket.validator';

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
  const tickets = await ticketService.listTickets(req.user!);
  res.status(200).json({ data: tickets });
}
