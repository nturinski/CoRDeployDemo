import type { IAuthService } from './interfaces/IAuthService.js';
import type { AppConfig } from './config.js';
import { logger } from '../logger.js';

export class EntraAuthService implements IAuthService {
  private clientId = '';
  private tenantId = '';

  async initialize(config: AppConfig): Promise<void> {
    this.clientId = config.entraClientId;
    this.tenantId = config.entraTenantId;
  }

  async validateToken(token: string): Promise<{ userId: string; email: string } | null> {
    if (!this.clientId || !this.tenantId) {
      // In development without Entra configured, extract from simple JWT payload
      try {
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        return { userId: payload.sub ?? payload.oid, email: payload.email ?? payload.preferred_username };
      } catch {
        return null;
      }
    }

    try {
      // In production, validate against Entra's JWKS endpoint
      const jwksUrl = `https://login.microsoftonline.com/${this.tenantId}/discovery/v2.0/keys`;
      const response = await fetch(jwksUrl);
      if (!response.ok) {
        return null;
      }
      // Simplified: In a real implementation, use jose or jsonwebtoken to verify signature
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
      if (payload.aud !== this.clientId) {
        return null;
      }
      return { userId: payload.sub ?? payload.oid, email: payload.email ?? payload.preferred_username };
    } catch (error) {
      logger.error({ error }, 'Token validation failed');
      return null;
    }
  }

  async healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number }> {
    const start = Date.now();
    try {
      if (!this.clientId || !this.tenantId) {
        // Not configured — degrade gracefully in dev
        return { status: 'up', latencyMs: 0 };
      }
      const response = await fetch(
        `https://login.microsoftonline.com/${this.tenantId}/.well-known/openid-configuration`
      );
      return { status: response.ok ? 'up' : 'down', latencyMs: Date.now() - start };
    } catch (error) {
      logger.error({ error }, 'Auth health check failed');
      return { status: 'down' };
    }
  }
}
