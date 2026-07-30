import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import { updatePageSchema } from '../../../shared/schemas/validation.js';
import { handleError, NotFoundError, ForbiddenError } from '../errors/index.js';
import { extractUserId, validatePathParam } from '../utils/auth.js';
import { logRequest } from '../utils/requestLogger.js';
import { logger } from '../logger.js';
import type { PageResponse } from '../../../shared/types/api.js';
import type { ScrapbookPage } from '../../../shared/types/entities.js';

async function updatePage(request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const startTime = Date.now();
  try {
    const userId = await extractUserId(request);
    const pageId = validatePathParam(request, 'id');
    const body = await request.json();
    const data = updatePageSchema.parse(body);

    const { database } = await getServices();

    const page = await database.queryOne<ScrapbookPage>(
      'SELECT id, couple_id as "coupleId", title, layout, status, created_at as "createdAt", updated_at as "updatedAt" FROM scrapbook_pages WHERE id = $1',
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
      throw new ForbiddenError('You do not have permission to update this page');
    }

    const now = new Date().toISOString();
    const updates: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      params.push(data.title);
    }
    if (data.layout !== undefined) {
      updates.push(`layout = $${paramIndex++}`);
      params.push(data.layout);
    }
    updates.push(`updated_at = $${paramIndex++}`);
    params.push(now);
    params.push(pageId);

    await database.execute(
      `UPDATE scrapbook_pages SET ${updates.join(', ')} WHERE id = $${paramIndex}`,
      params
    );

    const updatedPage: ScrapbookPage = {
      ...page,
      title: data.title ?? page.title,
      layout: data.layout !== undefined ? data.layout : page.layout,
      updatedAt: now,
    };

    const response: HttpResponseInit = {
      status: 200,
      jsonBody: { page: updatedPage } satisfies PageResponse,
    };
    logRequest(request, response, startTime);
    logger.info({ pageId }, 'Scrapbook page updated');
    return response;
  } catch (error) {
    const response = handleError(error, request);
    logRequest(request, response, startTime);
    return response;
  }
}

app.http('updatePage', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'pages/{id}',
  handler: updatePage,
});
