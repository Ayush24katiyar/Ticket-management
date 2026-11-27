import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message, errors: err.errors });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ message: 'Invalid JSON body', errors: [] });
    return;
  }

  const mongoError = err as { code?: number; name?: string; keyPattern?: Record<string, unknown> };
  if (mongoError?.code === 11000) {
    const field = Object.keys(mongoError.keyPattern ?? {})[0] ?? 'field';
    res.status(409).json({
      message: `${field} already exists`,
      errors: [{ field, message: 'Duplicate value' }],
    });
    return;
  }

  if (mongoError?.name === 'CastError') {
    res.status(400).json({
      message: 'Invalid identifier',
      errors: [{ field: 'id', message: 'Malformed id' }],
    });
    return;
  }

  const jwtError = err as { name?: string };
  if (jwtError?.name === 'JsonWebTokenError' || jwtError?.name === 'TokenExpiredError') {
    res.status(401).json({ message: 'Invalid or expired token', errors: [] });
    return;
  }

  console.error('Unexpected error:', err);
  res.status(500).json({ message: 'Internal server error', errors: [] });
}
