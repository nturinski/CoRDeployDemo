import type { AppConfig } from '../config.js';

export interface IDatabaseService {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }>;
  transaction<T>(fn: (client: IDatabaseClient) => Promise<T>): Promise<T>;
  healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number }>;
  initialize(config: AppConfig): Promise<void>;
}

export interface IDatabaseClient {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }>;
}
