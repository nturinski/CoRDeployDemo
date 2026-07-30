import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError, NotFoundError, ForbiddenError } from '../errors/index.js';
import { extractUserId, validatePathParam } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { SuccessResponse } from '../../../shared/types/api.js';

async function deleteSticker(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const stickerId = validatePathParam(request, 'id');
    const { database } = await getServices();

    const sticker = await database.queryOne<{ id: string; pageId: string }>(
      'SELECT id, page_id as "pageId" FROM stickers WHERE id = $1',
      [stickerId]
    );

    if (!sticker) {
      throw new NotFoundError('Sticker not found');
    }

    // Verify ownership via page -> couple
    const page = await database.queryOne<{ coupleId: string }>(
      'SELECT couple_id as "coupleId" FROM scrapbook_pages WHERE id = $1',
      [sticker.pageId]
    );
    if (!page) {
      throw new NotFoundError('Page not found');
    }

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [page.coupleId, userId]
    );
    if (!couple) {
      throw new ForbiddenError('You do not have permission to delete this sticker');
    }

    await database.execute('DELETE FROM stickers WHERE id = $1', [stickerId]);

    const response: HttpResponseInit = { status: 200, jsonBody: { success: true } satisfies SuccessResponse };
    logRequest(request, response, startTime);
    logger.info({ stickerId }, 'Sticker deleted');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('deleteSticker', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'stickers/{id}',
  handler: deleteSticker,
});
