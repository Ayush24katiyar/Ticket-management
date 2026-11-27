export interface FieldError {
  field: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors: FieldError[] = [],
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad request', errors: FieldError[] = []) {
    super(400, message, errors);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required', errors: FieldError[] = []) {
    super(401, message, errors);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You are not allowed to perform this action', errors: FieldError[] = []) {
    super(403, message, errors);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', errors: FieldError[] = []) {
    super(404, message, errors);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists', errors: FieldError[] = []) {
    super(409, message, errors);
  }
}
