import type { AppConfig } from '../config.js';

export interface IStorageService {
  uploadBlob(containerName: string, blobName: string, data: Buffer, mimeType: string): Promise<string>;
  deleteBlob(containerName: string, blobName: string): Promise<void>;
  getBlobUrl(containerName: string, blobName: string): string;
  healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number }>;
  initialize(config: AppConfig): Promise<void>;
}
