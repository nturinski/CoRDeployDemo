import type { IDatabaseService } from './interfaces/IDatabaseService.js';
import type { IStorageService } from './interfaces/IStorageService.js';
import type { IAuthService } from './interfaces/IAuthService.js';
import { PostgresDatabaseService } from './database.js';
import { BlobStorageService } from './storage.js';
import { EntraAuthService } from './auth.js';
import { loadConfig } from './config.js';
import { logger } from '../logger.js';

export interface ServiceRegistry {
  database: IDatabaseService;
  storage: IStorageService;
  auth: IAuthService;
}

let services: ServiceRegistry | null = null;

async function initializeServices(): Promise<ServiceRegistry> {
  const config = loadConfig();

  const database = new PostgresDatabaseService();
  await database.initialize(config);

  const storage = new BlobStorageService();
  await storage.initialize(config);

  let auth: IAuthService;
  try {
    const entraAuth = new EntraAuthService();
    await entraAuth.initialize(config);
    auth = entraAuth;
  } catch (error) {
    logger.warn({ error }, 'Auth service initialization failed, using degraded mode');
    auth = {
      async validateToken() { return null; },
      async healthCheck() { return { status: 'down' as const }; },
      async initialize() {},
    };
  }

  logger.info('All services initialized');
  return { database, storage, auth };
}

export async function getServices(): Promise<ServiceRegistry> {
  if (!services) {
    services = await initializeServices();
  }
  return services;
}

export function registerServices(registry: ServiceRegistry): void {
  services = registry;
}

export function resetServices(): void {
  services = null;
}
