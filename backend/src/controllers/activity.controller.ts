import type { Request, Response } from 'express';
import * as activityService from '../services/activity.service';
import { requireStringParam } from '../utils/request';
import type { CreateCommentInput } from '../validators/activity.validator';

export async function addComment(req: Request, res: Response): Promise<void> {
  const activity = await activityService.addComment(
    req.user!,
    requireStringParam(req, 'id'),
    req.validatedBody as CreateCommentInput,
  );
  res.status(201).json({ activity });
}

export async function getActivity(req: Request, res: Response): Promise<void> {
  const activity = await activityService.getActivity(req.user!, requireStringParam(req, 'id'));
  res.status(200).json({ data: activity });
}
