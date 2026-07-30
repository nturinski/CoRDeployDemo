import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { getServices } from '../services/registry.js';
import type { HealthResponse } from '../../../shared/types/api.js';
import { logger } from '../logger.js';

async function health(_request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const { database, storage, auth } = await getServices();

  const [dbHealth, storageHealth, authHealth] = await Promise.all([
    database.healthCheck(),
    storage.healthCheck(),
    auth.healthCheck(),
  ]);

  const serviceStatuses = {
    database: dbHealth,
    storage: storageHealth,
    auth: authHealth,
  };

  const allUp = Object.values(serviceStatuses).every(s => s.status === 'up');
  const allDown = Object.values(serviceStatuses).every(s => s.status === 'down');

  let status: HealthResponse['status'];
  let statusCode: number;

  if (allUp) {
    status = 'healthy';
    statusCode = 200;
  } else if (allDown) {
    status = 'unhealthy';
    statusCode = 503;
  } else {
    status = 'degraded';
    statusCode = 200;
  }

  const body: HealthResponse = { status, services: serviceStatuses };
  logger.info({ status }, 'Health check performed');
  return { status: statusCode, jsonBody: body };
}

app.http('health', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'health',
  handler: health,
});
