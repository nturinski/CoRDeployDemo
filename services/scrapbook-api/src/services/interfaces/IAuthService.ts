import type { AppConfig } from '../config.js';

export interface IAuthService {
  validateToken(token: string): Promise<{ userId: string; email: string } | null>;
  healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number }>;
  initialize(config: AppConfig): Promise<void>;
}
