import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { handleError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import type { TimelineResponse } from '../../../shared/types/api.js';
import type { Photo, User } from '../../../shared/types/entities.js';

async function getTimeline(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database } = await getServices();

    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );

    if (!couple) {
      const response: HttpResponseInit = { status: 200, jsonBody: { entries: [] } satisfies TimelineResponse };
      logRequest(request, response, startTime);
      return response;
    }

    const photos = await database.query<Photo & { uploaderDisplayName: string; uploaderEmail: string; uploaderId: string }>(
      `SELECT p.id, p.couple_id as "coupleId", p.uploaded_by_user_id as "uploadedByUserId",
              p.blob_url as "blobUrl", p.caption, p.file_name as "fileName",
              p.file_size as "fileSize", p.mime_type as "mimeType", p.created_at as "createdAt",
              u.id as "uploaderId", u.display_name as "uploaderDisplayName", u.email as "uploaderEmail"
       FROM photos p
       JOIN users u ON u.id = p.uploaded_by_user_id
       WHERE p.couple_id = $1
       ORDER BY p.created_at DESC`,
      [couple.id]
    );

    const entries = photos.map((row) => ({
      photo: {
        id: row.id,
        coupleId: row.coupleId,
        uploadedByUserId: row.uploadedByUserId,
        blobUrl: row.blobUrl,
        caption: row.caption,
        fileName: row.fileName,
        fileSize: row.fileSize,
        mimeType: row.mimeType,
        createdAt: row.createdAt,
      },
      uploadedBy: {
        id: row.uploaderId,
        email: row.uploaderEmail,
        displayName: row.uploaderDisplayName,
        createdAt: '',
        updatedAt: '',
      } as User,
      page: null,
    }));

    const response: HttpResponseInit = { status: 200, jsonBody: { entries } satisfies TimelineResponse };
    logRequest(request, response, startTime);
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('getTimeline', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'timeline',
  handler: getTimeline,
});
