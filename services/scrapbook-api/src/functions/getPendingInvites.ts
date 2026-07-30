import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';

interface PendingInvite {
  id: string;
  inviteCode: string;
  inviterEmail: string;
  inviterName: string;
  createdAt: string;
}

async function getPendingInvites(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database } = await getServices();

    // Get current user's email
    const user = await database.queryOne<{ email: string }>(
      'SELECT email FROM users WHERE id = $1',
      [userId]
    );

    if (!user) {
      const response: HttpResponseInit = { status: 200, jsonBody: { invites: [] } };
      logRequest(request, response, startTime);
      return response;
    }

    // Find pending invites addressed to this user's email
    const invites = await database.query<PendingInvite>(
      `SELECT ci.id, ci.invite_code as "inviteCode", u.email as "inviterEmail", u.display_name as "inviterName", ci.created_at as "createdAt"
       FROM couple_invites ci
       JOIN users u ON u.id = ci.inviter_user_id
       WHERE ci.partner_email = $1 AND ci.status = 'pending'
       ORDER BY ci.created_at DESC`,
      [user.email]
    );

    const response: HttpResponseInit = { status: 200, jsonBody: { invites } };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('getPendingInvites', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'couples/invites/pending',
  handler: getPendingInvites,
});
