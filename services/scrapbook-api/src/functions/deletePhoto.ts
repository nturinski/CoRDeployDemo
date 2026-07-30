import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError, NotFoundError, ForbiddenError } from '../errors/index.js';
import { extractUserId, validatePathParam } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { SuccessResponse } from '../../../shared/types/api.js';

async function deletePhoto(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const photoId = validatePathParam(request, 'id');
    const { database, storage } = await getServices();

    const photo = await database.queryOne<{ id: string; coupleId: string; blobUrl: string; fileName: string }>(
      'SELECT id, couple_id as "coupleId", blob_url as "blobUrl", file_name as "fileName" FROM photos WHERE id = $1',
      [photoId]
    );

    if (!photo) {
      throw new NotFoundError('Photo not found');
    }

    // Verify user belongs to the couple
    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [photo.coupleId, userId]
    );
    if (!couple) {
      throw new ForbiddenError('You do not have permission to delete this photo');
    }

    // Delete from storage and database
    await database.transaction(async (client) => {
      await client.execute('DELETE FROM stickers WHERE photo_id = $1', [photoId]);
      await client.execute('DELETE FROM photos WHERE id = $1', [photoId]);
    });

    // Best-effort blob deletion
    try {
      const blobName = `${photo.coupleId}/${photoId}-${photo.fileName}`;
      await storage.deleteBlob('photos', blobName);
    } catch {
      logger.warn({ photoId }, 'Failed to delete blob, continuing');
    }

    const response: HttpResponseInit = { status: 200, jsonBody: { success: true } satisfies SuccessResponse };
    logRequest(request, response, startTime);
    logger.info({ photoId }, 'Photo deleted');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('deletePhoto', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'photos/{id}',
  handler: deletePhoto,
});
