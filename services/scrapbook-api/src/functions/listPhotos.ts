import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import type { PhotoListResponse } from '../../../shared/types/api.js';
import type { Photo } from '../../../shared/types/entities.js';

async function listPhotos(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database } = await getServices();

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );

    if (!couple) {
      const response: HttpResponseInit = { status: 200, jsonBody: { photos: [] } satisfies PhotoListResponse };
      logRequest(request, response, startTime);
      return response;
    }

    const photos = await database.query<Photo>(
      'SELECT id, couple_id as "coupleId", uploaded_by_user_id as "uploadedByUserId", blob_url as "blobUrl", caption, file_name as "fileName", file_size as "fileSize", mime_type as "mimeType", created_at as "createdAt" FROM photos WHERE couple_id = $1 ORDER BY created_at DESC',
      [couple.id]
    );

    const response: HttpResponseInit = { status: 200, jsonBody: { photos } satisfies PhotoListResponse };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('listPhotos', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'photos',
  handler: listPhotos,
});
