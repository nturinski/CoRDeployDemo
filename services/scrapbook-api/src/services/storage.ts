import { BlobServiceClient } from '@azure/storage-blob';
import type { IStorageService } from './interfaces/IStorageService.js';
import type { AppConfig } from './config.js';
import { logger } from '../logger.js';

export class BlobStorageService implements IStorageService {
  private client: BlobServiceClient | null = null;

  async initialize(config: AppConfig): Promise<void> {
    this.client = BlobServiceClient.fromConnectionString(config.storageConnectionString);
  }

  private getClient(): BlobServiceClient {
    if (!this.client) {
      throw new Error('Storage service not initialized. Call initialize() first.');
    }
    return this.client;
  }

  async uploadBlob(containerName: string, blobName: string, data: Buffer, mimeType: string): Promise<string> {
    const containerClient = this.getClient().getContainerClient(containerName);
    await containerClient.createIfNotExists({ access: 'blob' });
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.upload(data, data.length, {
      blobHTTPHeaders: { blobContentType: mimeType },
    });
    return blockBlobClient.url;
  }

  async deleteBlob(containerName: string, blobName: string): Promise<void> {
    const containerClient = this.getClient().getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.deleteIfExists();
  }

  getBlobUrl(containerName: string, blobName: string): string {
    return this.getClient().getContainerClient(containerName).getBlockBlobClient(blobName).url;
  }

  async healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number }> {
    const start = Date.now();
    try {
      // List containers to verify connectivity
      const iter = this.getClient().listContainers();
      await iter.next();
      return { status: 'up', latencyMs: Date.now() - start };
    } catch (error) {
      logger.error({ error }, 'Storage health check failed');
      return { status: 'down' };
    }
  }
}
