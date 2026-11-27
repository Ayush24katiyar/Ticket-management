import type { Request, Response } from 'express';
import { getStats } from '../services/dashboard.service';

export async function stats(req: Request, res: Response): Promise<void> {
  const result = await getStats(req.user!);
  res.status(200).json(result);
}
