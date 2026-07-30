import pg from 'pg';
import type { IDatabaseService, IDatabaseClient } from './interfaces/IDatabaseService.js';
import type { AppConfig } from './config.js';
import { logger } from '../logger.js';

const { Pool } = pg;

export class PostgresDatabaseService implements IDatabaseService {
  private pool: pg.Pool | null = null;

  async initialize(config: AppConfig): Promise<void> {
    this.pool = new Pool({ connectionString: config.databaseUrl });
  }

  private getPool(): pg.Pool {
    if (!this.pool) {
      throw new Error('Database service not initialized. Call initialize() first.');
    }
    return this.pool;
  }

  async query<T>(sql: string, params?: unknown[]): Promise<T[]> {
    const result = await this.getPool().query(sql, params);
    return result.rows as T[];
  }

  async queryOne<T>(sql: string, params?: unknown[]): Promise<T | null> {
    const result = await this.getPool().query(sql, params);
    return (result.rows[0] as T) ?? null;
  }

  async execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }> {
    const result = await this.getPool().query(sql, params);
    return { rowCount: result.rowCount ?? 0 };
  }

  async transaction<T>(fn: (client: IDatabaseClient) => Promise<T>): Promise<T> {
    const poolClient = await this.getPool().connect();
    try {
      await poolClient.query('BEGIN');
      const client: IDatabaseClient = {
        async query<U>(sql: string, params?: unknown[]): Promise<U[]> {
          const result = await poolClient.query(sql, params);
          return result.rows as U[];
        },
        async queryOne<U>(sql: string, params?: unknown[]): Promise<U | null> {
          const result = await poolClient.query(sql, params);
          return (result.rows[0] as U) ?? null;
        },
        async execute(sql: string, params?: unknown[]): Promise<{ rowCount: number }> {
          const result = await poolClient.query(sql, params);
          return { rowCount: result.rowCount ?? 0 };
        },
      };
      const result = await fn(client);
      await poolClient.query('COMMIT');
      return result;
    } catch (error) {
      await poolClient.query('ROLLBACK');
      throw error;
    } finally {
      poolClient.release();
    }
  }

  async healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number }> {
    const start = Date.now();
    try {
      await this.getPool().query('SELECT 1');
      return { status: 'up', latencyMs: Date.now() - start };
    } catch (error) {
      logger.error({ error }, 'Database health check failed');
      return { status: 'down' };
    }
  }
}
