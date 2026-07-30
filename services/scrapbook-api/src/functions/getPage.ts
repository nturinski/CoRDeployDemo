import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError, NotFoundError, ForbiddenError } from '../errors/index.js';
import { extractUserId, validatePathParam } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import type { PageDetailResponse } from '../../../shared/types/api.js';
import type { ScrapbookPage, Photo, Sticker } from '../../../shared/types/entities.js';

async function getPage(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const pageId = validatePathParam(request, 'id');
    const { database } = await getServices();

    const page = await database.queryOne<ScrapbookPage>(
      'SELECT id, couple_id as "coupleId", title, layout, status, created_at as "createdAt", updated_at as "updatedAt" FROM scrapbook_pages WHERE id = $1',
      [pageId]
    );

    if (!page) {
      throw new NotFoundError('Scrapbook page not found');
    }

    // Verify ownership
    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
      [page.coupleId, userId]
    );
    if (!couple) {
      throw new ForbiddenError('You do not have permission to view this page');
    }

    const photos = await database.query<Photo>(
      'SELECT id, couple_id as "coupleId", uploaded_by_user_id as "uploadedByUserId", blob_url as "blobUrl", caption, file_name as "fileName", file_size as "fileSize", mime_type as "mimeType", created_at as "createdAt" FROM photos WHERE couple_id = $1 ORDER BY created_at DESC',
      [couple.id]
    );

    const stickers = await database.query<Sticker>(
      'SELECT id, page_id as "pageId", photo_id as "photoId", emoji, x, y, scale, rotation, created_at as "createdAt" FROM stickers WHERE page_id = $1',
      [pageId]
    );

    const response: HttpResponseInit = {
      status: 200,
      jsonBody: { page, photos, stickers } satisfies PageDetailResponse,
    };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('getPage', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'pages/{id}',
  handler: getPage,
});
