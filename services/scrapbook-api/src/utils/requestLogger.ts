import { HttpRequest, HttpResponseInit } from '@azure/functions';
import { logger } from '../logger.js';

export function logRequest(request: HttpRequest, response: HttpResponseInit, startTime: number): void {
  const duration = Date.now() - startTime;
  logger.info({
    method: request.method,
    url: request.url,
    status: response.status ?? 200,
    durationMs: duration,
  }, `${request.method} ${new URL(request.url).pathname} ${response.status ?? 200} ${duration}ms`);
}
