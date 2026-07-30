import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { placeStickerSchema } from '../../../shared/schemas/validation.js';
import { handleError, ForbiddenError } from '../errors/index.js';
import { extractUserId, validatePathParam } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { StickerResponse } from '../../../shared/types/api.js';
import { randomUUID } from 'crypto';

async function placeSticker(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const pageId = validatePathParam(request, 'id');
    const body = await request.json();
    const data = placeStickerSchema.parse(body);

    const { database } = await getServices();

    // Verify page ownership
    const page = await database.queryOne<{ id: string; coupleId: string }>(
      'SELECT id, couple_id as "coupleId" FROM scrapbook_pages WHERE id = $1',
      [pageId]
    );
    if (!page) {
      return { status: 404, jsonBody: { error: { code: 'NOT_FOUND', message: 'Page not found' } } };
    }

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [page.coupleId, userId]
    );
    if (!couple) {
      throw new ForbiddenError('You do not have permission to add stickers to this page');
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    await database.execute(
      'INSERT INTO stickers (id, page_id, photo_id, emoji, x, y, scale, rotation, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [id, pageId, data.photoId, data.emoji, data.x, data.y, data.scale, data.rotation, now]
    );

    const response: HttpResponseInit = {
      status: 201,
      jsonBody: {
        sticker: { id, pageId, photoId: data.photoId, emoji: data.emoji, x: data.x, y: data.y, scale: data.scale, rotation: data.rotation, createdAt: now },
      } satisfies StickerResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ stickerId: id, pageId }, 'Sticker placed');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('placeSticker', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'pages/{id}/stickers',
  handler: placeSticker,
});
