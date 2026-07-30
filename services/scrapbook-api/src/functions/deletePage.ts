import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError, NotFoundError, ForbiddenError } from '../errors/index.js';
import { extractUserId, validatePathParam } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { SuccessResponse } from '../../../shared/types/api.js';

async function deletePage(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const pageId = validatePathParam(request, 'id');
    const { database } = await getServices();

    const page = await database.queryOne<{ id: string; coupleId: string }>(
      'SELECT id, couple_id as "coupleId" FROM scrapbook_pages WHERE id = $1',
      [pageId]
    );

    if (!page) {
      throw new NotFoundError('Scrapbook page not found');
    }

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [page.coupleId, userId]
    );
    if (!couple) {
      throw new ForbiddenError('You do not have permission to delete this page');
    }

    await database.transaction(async (client) => {
      await client.execute('DELETE FROM stickers WHERE page_id = $1', [pageId]);
      await client.execute('DELETE FROM scrapbook_pages WHERE id = $1', [pageId]);
    });

    const response: HttpResponseInit = { status: 200, jsonBody: { success: true } satisfies SuccessResponse };
    logRequest(request, response, startTime);
    logger.info({ pageId }, 'Scrapbook page deleted');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('deletePage', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'pages/{id}',
  handler: deletePage,
});
