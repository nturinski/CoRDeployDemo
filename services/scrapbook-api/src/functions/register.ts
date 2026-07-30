import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { registerUserSchema } from '../../../shared/schemas/validation.js';
import { handleError, ConflictError } from '../errors/index.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { UserResponse } from '../../../shared/types/api.js';
import { randomUUID } from 'crypto';

async function register(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const body = await request.json();
    const data = registerUserSchema.parse(body);

    const { database } = await getServices();

    // Check for existing user
    const existing = await database.queryOne<{ id: string }>(
      'SELECT id FROM users WHERE email = $1',
      [data.email]
    );
    if (existing) {
      throw new ConflictError('A user with this email already exists');
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    await database.execute(
      'INSERT INTO users (id, email, display_name, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)',
      [id, data.email, data.displayName, now, now]
    );

    const response: HttpResponseInit = {
      status: 201,
      jsonBody: { user: { id, email: data.email, displayName: data.displayName, createdAt: now, updatedAt: now } } satisfies UserResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ userId: id }, 'User registered');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('register', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'auth/register',
  handler: register,
});
