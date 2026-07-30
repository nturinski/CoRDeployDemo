import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import type { UserProfileResponse } from '../../../shared/types/api.js';
import type { User, Couple } from '../../../shared/types/entities.js';

async function getMe(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database } = await getServices();

    const user = await database.queryOne<User>(
      'SELECT id, email, display_name as "displayName", created_at as "createdAt", updated_at as "updatedAt" FROM users WHERE id = $1',
      [userId]
    );

    if (!user) {
      const response: HttpResponseInit = { status: 401, jsonBody: { error: { code: 'UNAUTHORIZED', message: 'User not found' } } };
      logRequest(request, response, startTime);
      return response;
    }

    const couple = await database.queryOne<Couple>(
      'SELECT id, user1_id as "user1Id", user2_id as "user2Id", created_at as "createdAt" FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );

    const response: HttpResponseInit = {
      status: 200,
      jsonBody: { user, couple } satisfies UserProfileResponse,
    };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('getMe', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'users/me',
  handler: getMe,
});
