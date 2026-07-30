import { HttpRequest, HttpResponseInit } from '@azure/functions';
import { ZodError } from 'zod';
import { AppError, ValidationError } from './AppError.js';
import { logger } from '../logger.js';
import type { ErrorResponse } from '../../../shared/types/api.js';

export function handleError(error: unknown, request: HttpRequest): HttpResponseInit {
  if (error instanceof AppError) {
    const body: ErrorResponse = {
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
    logger.warn({ code: error.code, path: request.url, method: request.method }, error.message);
    return { status: error.statusCode, jsonBody: body };
  }

  if (error instanceof ZodError) {
    const validationError = new ValidationError('Validation failed', error.errors);
    const body: ErrorResponse = {
      error: {
        code: validationError.code,
        message: validationError.message,
        details: error.errors,
      },
    };
    logger.warn({ path: request.url, method: request.method, errors: error.errors }, 'Validation failed');
    return { status: 422, jsonBody: body };
  }

  logger.error({ error, path: request.url, method: request.method }, 'Unhandled error');
  const body: ErrorResponse = {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  };
  return { status: 500, jsonBody: body };
}
