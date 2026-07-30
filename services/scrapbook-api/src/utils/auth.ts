import { HttpRequest } from '@azure/functions';
import { UnauthorizedError } from '../errors/AppError.js';
import { getServices } from '../services/registry.js';
import { uuidParamSchema } from '../../../shared/schemas/validation.js';
import { ValidationError } from '../errors/AppError.js';

export async function extractUserId(request: HttpRequest): Promise<string> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid authorization header');
  }

  const token = authHeader.slice(7);
  const { auth } = await getServices();
  const result = await auth.validateToken(token);

  if (!result) {
    throw new UnauthorizedError('Invalid or expired token');
  }

  // Validate userId format
  const parseResult = uuidParamSchema.safeParse({ id: result.userId });
  if (!parseResult.success) {
    throw new UnauthorizedError('Invalid user identity');
  }

  return result.userId;
}

export function validatePathParam(request: HttpRequest, paramName: string): string {
  const value = request.params[paramName];
  if (!value) {
    throw new ValidationError(`Missing path parameter: ${paramName}`);
  }
  const parseResult = uuidParamSchema.safeParse({ id: value });
  if (!parseResult.success) {
    throw new ValidationError(`Invalid ${paramName} format`);
  }
  return value;
}
