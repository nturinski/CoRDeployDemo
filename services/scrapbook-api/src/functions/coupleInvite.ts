import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { coupleInviteSchema } from '../../../shared/schemas/validation.js';
import { handleError, ConflictError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { CoupleInviteResponse } from '../../../shared/types/api.js';
import { randomUUID } from 'crypto';

async function coupleInvite(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const body = await request.json();
    const data = coupleInviteSchema.parse(body);

    const { database } = await getServices();

    // Check if user already in a couple
    const existingCouple = await database.queryOne(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );
    if (existingCouple) {
      throw new ConflictError('You are already in a couple');
    }

    // Check for pending invite
    const existingInvite = await database.queryOne(
      "SELECT id FROM couple_invites WHERE inviter_user_id = $1 AND status = 'pending'",
      [userId]
    );
    if (existingInvite) {
      throw new ConflictError('You already have a pending invite');
    }

    const id = randomUUID();
    const inviteCode = randomUUID().slice(0, 8).toUpperCase();
    const now = new Date().toISOString();

    await database.execute(
      'INSERT INTO couple_invites (id, inviter_user_id, partner_email, invite_code, status, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, userId, data.partnerEmail, inviteCode, 'pending', now]
    );

    const response: HttpResponseInit = {
      status: 201,
      jsonBody: {
        invite: { id, inviterUserId: userId, partnerEmail: data.partnerEmail, inviteCode, status: 'pending', createdAt: now },
      } satisfies CoupleInviteResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ userId, inviteId: id }, 'Couple invite sent');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('coupleInvite', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'couples/invite',
  handler: coupleInvite,
});
