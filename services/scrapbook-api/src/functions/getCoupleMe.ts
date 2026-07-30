import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError, NotFoundError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import type { CoupleResponse } from '../../../shared/types/api.js';
import type { User, Couple } from '../../../shared/types/entities.js';

async function getCoupleMe(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database } = await getServices();

    const couple = await database.queryOne<Couple>(
      'SELECT id, user1_id as "user1Id", user2_id as "user2Id", created_at as "createdAt" FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );

    if (!couple) {
      throw new NotFoundError('You are not in a couple');
    }

    const partnerId = couple.user1Id === userId ? couple.user2Id : couple.user1Id;
    const partner = await database.queryOne<User>(
      'SELECT id, email, display_name as "displayName", created_at as "createdAt", updated_at as "updatedAt" FROM users WHERE id = $1',
      [partnerId]
    );

    const response: HttpResponseInit = {
      status: 200,
      jsonBody: { couple, partner: partner! } satisfies CoupleResponse,
    };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('getCoupleMe', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'couples/me',
  handler: getCoupleMe,
});
