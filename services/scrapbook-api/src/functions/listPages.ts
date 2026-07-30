import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import type { PageListResponse } from '../../../shared/types/api.js';
import type { ScrapbookPage } from '../../../shared/types/entities.js';

async function listPages(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database } = await getServices();

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );

    if (!couple) {
      const response: HttpResponseInit = { status: 200, jsonBody: { pages: [] } satisfies PageListResponse };
      logRequest(request, response, startTime);
      return response;
    }

    const pages = await database.query<ScrapbookPage>(
      'SELECT id, couple_id as "coupleId", title, layout, status, created_at as "createdAt", updated_at as "updatedAt" FROM scrapbook_pages WHERE couple_id = $1 ORDER BY created_at DESC',
      [couple.id]
    );

    const response: HttpResponseInit = { status: 200, jsonBody: { pages } satisfies PageListResponse };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('listPages', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'pages',
  handler: listPages,
});
