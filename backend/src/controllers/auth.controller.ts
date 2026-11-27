import type { Request, Response } from 'express';
import { login, register } from '../services/auth.service';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

export async function registerUser(req: Request, res: Response): Promise<void> {
  const user = await register(req.validatedBody as RegisterInput);
  res.status(201).json({ user });
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const result = await login(req.validatedBody as LoginInput);
  res.status(200).json(result);
}
