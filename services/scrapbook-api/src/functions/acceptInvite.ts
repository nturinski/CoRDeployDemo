import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { acceptInviteSchema } from '../../../shared/schemas/validation.js';
import { handleError, NotFoundError, ConflictError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { CoupleResponse } from '../../../shared/types/api.js';
import type { User } from '../../../shared/types/entities.js';
import { randomUUID } from 'crypto';

async function acceptInvite(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const body = await request.json();
    const data = acceptInviteSchema.parse(body);

    const { database } = await getServices();

    // Check if user already in a couple
    const existingCouple = await database.queryOne(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );
    if (existingCouple) {
      throw new ConflictError('You are already in a couple');
    }

    const invite = await database.queryOne<{ id: string; inviterUserId: string; status: string }>(
      "SELECT id, inviter_user_id as \"inviterUserId\", status FROM couple_invites WHERE invite_code = $1",
      [data.inviteCode]
    );

    if (!invite) {
      throw new NotFoundError('Invite not found');
    }
    if (invite.status !== 'pending') {
      throw new ConflictError('Invite has already been used or expired');
    }

    const couple = await database.transaction(async (client) => {
      const coupleId = randomUUID();
      const now = new Date().toISOString();

      await client.execute(
        'INSERT INTO couples (id, user1_id, user2_id, created_at) VALUES ($1, $2, $3, $4)',
        [coupleId, invite.inviterUserId, userId, now]
      );

      await client.execute(
        "UPDATE couple_invites SET status = 'accepted' WHERE id = $1",
        [invite.id]
      );

      return { id: coupleId, user1Id: invite.inviterUserId, user2Id: userId, createdAt: now };
    });

    const partner = await database.queryOne<User>(
      'SELECT id, email, display_name as "displayName", created_at as "createdAt", updated_at as "updatedAt" FROM users WHERE id = $1',
      [invite.inviterUserId]
    );

    const response: HttpResponseInit = {
      status: 200,
      jsonBody: { couple, partner: partner! } satisfies CoupleResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ coupleId: couple.id }, 'Couple invite accepted');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('acceptInvite', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'couples/accept',
  handler: acceptInvite,
});
