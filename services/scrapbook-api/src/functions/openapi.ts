import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Scrapbook API',
    version: '1.0.0',
    description: 'Couples photo scrapbook API — upload photos, decorate with stickers, and view in scrapbook pages.',
  },
  servers: [{ url: '/api', description: 'Local development' }],
  paths: {
    '/health': {
      get: { summary: 'Health check', operationId: 'health', responses: { '200': { description: 'Healthy or degraded' }, '503': { description: 'Unhealthy' } } },
    },
    '/auth/register': {
      post: { summary: 'Register user', operationId: 'register', requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { email: { type: 'string' }, displayName: { type: 'string' } }, required: ['email', 'displayName'] } } } }, responses: { '201': { description: 'User created' }, '409': { description: 'Conflict' }, '422': { description: 'Validation error' } } },
    },
    '/users/me': {
      get: { summary: 'Get current user', operationId: 'getMe', security: [{ bearer: [] }], responses: { '200': { description: 'User profile' }, '401': { description: 'Unauthorized' } } },
    },
    '/couples/invite': {
      post: { summary: 'Send couple invite', operationId: 'coupleInvite', security: [{ bearer: [] }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { partnerEmail: { type: 'string' } }, required: ['partnerEmail'] } } } }, responses: { '201': { description: 'Invite created' }, '409': { description: 'Conflict' }, '422': { description: 'Validation error' } } },
    },
    '/couples/accept': {
      post: { summary: 'Accept couple invite', operationId: 'acceptInvite', security: [{ bearer: [] }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { inviteCode: { type: 'string' } }, required: ['inviteCode'] } } } }, responses: { '200': { description: 'Couple created' }, '404': { description: 'Invite not found' }, '409': { description: 'Conflict' } } },
    },
    '/couples/me': {
      get: { summary: 'Get current couple', operationId: 'getCoupleMe', security: [{ bearer: [] }], responses: { '200': { description: 'Couple info' }, '401': { description: 'Unauthorized' }, '404': { description: 'Not in couple' } } },
    },
    '/photos/upload': {
      post: { summary: 'Upload photo', operationId: 'uploadPhoto', security: [{ bearer: [] }], requestBody: { content: { 'multipart/form-data': { schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' }, caption: { type: 'string' } }, required: ['file'] } } } }, responses: { '201': { description: 'Photo uploaded' }, '413': { description: 'File too large' }, '422': { description: 'Validation error' } } },
    },
    '/photos': {
      get: { summary: 'List photos', operationId: 'listPhotos', security: [{ bearer: [] }], responses: { '200': { description: 'Photo list' }, '401': { description: 'Unauthorized' } } },
    },
    '/photos/{id}': {
      delete: { summary: 'Delete photo', operationId: 'deletePhoto', security: [{ bearer: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'Deleted' }, '403': { description: 'Forbidden' }, '404': { description: 'Not found' } } },
    },
    '/pages': {
      post: { summary: 'Create page', operationId: 'createPage', security: [{ bearer: [] }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { title: { type: 'string' } }, required: ['title'] } } } }, responses: { '201': { description: 'Page created' }, '422': { description: 'Validation error' } } },
      get: { summary: 'List pages', operationId: 'listPages', security: [{ bearer: [] }], responses: { '200': { description: 'Page list' }, '401': { description: 'Unauthorized' } } },
    },
    '/pages/{id}': {
      get: { summary: 'Get page detail', operationId: 'getPage', security: [{ bearer: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'Page detail' }, '403': { description: 'Forbidden' }, '404': { description: 'Not found' } } },
      put: { summary: 'Update page', operationId: 'updatePage', security: [{ bearer: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { title: { type: 'string' }, layout: { type: 'string', nullable: true } } } } } }, responses: { '200': { description: 'Page updated' }, '403': { description: 'Forbidden' }, '404': { description: 'Not found' }, '422': { description: 'Validation error' } } },
      delete: { summary: 'Delete page', operationId: 'deletePage', security: [{ bearer: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'Deleted' }, '403': { description: 'Forbidden' }, '404': { description: 'Not found' } } },
    },
    '/pages/{id}/stickers': {
      post: { summary: 'Place sticker', operationId: 'placeSticker', security: [{ bearer: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { photoId: { type: 'string' }, emoji: { type: 'string' }, x: { type: 'number' }, y: { type: 'number' }, scale: { type: 'number' }, rotation: { type: 'number' } }, required: ['photoId', 'emoji', 'x', 'y', 'scale', 'rotation'] } } } }, responses: { '201': { description: 'Sticker placed' }, '403': { description: 'Forbidden' }, '422': { description: 'Validation error' } } },
    },
    '/stickers/{id}': {
      delete: { summary: 'Delete sticker', operationId: 'deleteSticker', security: [{ bearer: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }], responses: { '200': { description: 'Deleted' }, '403': { description: 'Forbidden' }, '404': { description: 'Not found' } } },
    },
    '/timeline': {
      get: { summary: 'Get timeline', operationId: 'getTimeline', security: [{ bearer: [] }], responses: { '200': { description: 'Timeline entries' }, '401': { description: 'Unauthorized' } } },
    },
  },
  components: {
    securitySchemes: {
      bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
};

async function openapi(_request: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 200, jsonBody: openApiSpec };
}

app.http('openapi', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'docs',
  handler: openapi,
});
