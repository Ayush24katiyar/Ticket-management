import { ACTIVITY_TYPE } from '../constants';
import type { ActivityRecord } from '../models/activity.model';
import * as activityRepository from '../repositories/activity.repository';
import * as ticketService from './ticket.service';
import type { CreateCommentInput } from '../validators/activity.validator';
import type { Actor } from './ticket.service';

export async function addComment(
  actor: Actor,
  ticketId: string,
  input: CreateCommentInput,
): Promise<ActivityRecord> {
  const ticket = await ticketService.getTicket(actor, ticketId);

  return activityRepository.createActivity({
    ticketId: ticket.id,
    actor: actor.id,
    type: ACTIVITY_TYPE.COMMENT,
    message: input.message,
  });
}

export async function getActivity(actor: Actor, ticketId: string): Promise<ActivityRecord[]> {
  const ticket = await ticketService.getTicketForHistory(actor, ticketId);
  return activityRepository.findByTicketId(ticket.id);
}
