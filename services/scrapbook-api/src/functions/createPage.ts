import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { createPageSchema } from '../../../shared/schemas/validation.js';
import { handleError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { PageResponse } from '../../../shared/types/api.js';
import { randomUUID } from 'crypto';

async function createPage(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const body = await request.json();
    const data = createPageSchema.parse(body);

    const { database } = await getServices();

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );
    if (!couple) {
      return { status: 401, jsonBody: { error: { code: 'UNAUTHORIZED', message: 'You must be in a couple' } } };
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    await database.execute(
      'INSERT INTO scrapbook_pages (id, couple_id, title, layout, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [id, couple.id, data.title, null, 'draft', now, now]
    );

    const response: HttpResponseInit = {
      status: 201,
      jsonBody: {
        page: { id, coupleId: couple.id, title: data.title, layout: null, status: 'draft', createdAt: now, updatedAt: now },
      } satisfies PageResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ pageId: id, coupleId: couple.id }, 'Scrapbook page created');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('createPage', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'pages',
  handler: createPage,
});
