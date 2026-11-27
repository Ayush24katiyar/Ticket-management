import type { Request, Response } from 'express';
import { listAgents } from '../services/user.service';

export async function getAgents(_req: Request, res: Response): Promise<void> {
  const agents = await listAgents();
  res.status(200).json({ data: agents });
}
