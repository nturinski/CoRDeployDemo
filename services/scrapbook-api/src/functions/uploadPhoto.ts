import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { photoUploadSchema, fileUploadSchema } from '../../../shared/schemas/validation.js';
import { handleError, UnauthorizedError } from '../errors/index.js';
import { extractUserId } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { PhotoResponse } from '../../../shared/types/api.js';
import { randomUUID } from 'crypto';

async function uploadPhoto(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const { database, storage } = await getServices();

    // Verify user is in a couple
    const couple = await database.queryOne<{ id: string }>(
      'SELECT id FROM couples WHERE user1_id = $1 OR user2_id = $1',
      [userId]
    );
    if (!couple) {
      throw new UnauthorizedError('You must be in a couple to upload photos');
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return { status: 422, jsonBody: { error: { code: 'VALIDATION_ERROR', message: 'No file provided' } } };
    }

    // Validate file
    fileUploadSchema.parse({ mimeType: file.type, size: file.size });

    const caption = formData.get('caption') as string | null;
    if (caption) {
      photoUploadSchema.parse({ caption });
    }

    const id = randomUUID();
    const blobName = `${couple.id}/${id}-${file.name}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const blobUrl = await storage.uploadBlob('photos', blobName, buffer, file.type);

    const now = new Date().toISOString();
    await database.execute(
      'INSERT INTO photos (id, couple_id, uploaded_by_user_id, blob_url, caption, file_name, file_size, mime_type, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [id, couple.id, userId, blobUrl, caption, file.name, file.size, file.type, now]
    );

    const response: HttpResponseInit = {
      status: 201,
      jsonBody: {
        photo: { id, coupleId: couple.id, uploadedByUserId: userId, blobUrl, caption, fileName: file.name, fileSize: file.size, mimeType: file.type, createdAt: now },
      } satisfies PhotoResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ photoId: id, coupleId: couple.id }, 'Photo uploaded');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('uploadPhoto', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'photos/upload',
  handler: uploadPhoto,
});
