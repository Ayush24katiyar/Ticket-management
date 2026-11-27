import type { Request } from 'express';
import { BadRequestError } from './errors';

export function requireStringParam(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== 'string' || value.length === 0) {
    throw new BadRequestError('Invalid route parameter', [
      { field: name, message: 'Must be a non-empty string' },
    ]);
  }
  return value;
}
