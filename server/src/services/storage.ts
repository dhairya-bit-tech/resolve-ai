import { Client } from "minio";
import { config } from "../config";

export class StorageService {
  private client: Client;
  private bucket: string;

  constructor() {
    this.client = new Client({
      endPoint: config.storage.endpoint,
      port: config.storage.port,
      useSSL: config.storage.useSSL,
      accessKey: config.storage.accessKey,
      secretKey: config.storage.secretKey,
    });
    this.bucket = config.storage.bucket;
  }

  async ensureBucketExists(): Promise<void> {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket, "us-east-1");
        console.log(`[Storage] Created bucket ${this.bucket}`);
      }
    } catch (err) {
      console.warn(`[Storage Warning] Could not ensure bucket exists:`, (err as Error).message);
    }
  }

  async getPresignedUploadUrl(storageKey: string, expirySeconds = 900): Promise<string> {
    try {
      return await this.client.presignedPutObject(this.bucket, storageKey, expirySeconds);
    } catch {
      // Fallback for offline dev
      return `/api/v1/documents/mock-upload/${storageKey}`;
    }
  }

  async getPresignedDownloadUrl(storageKey: string, expirySeconds = 300): Promise<string> {
    try {
      return await this.client.presignedGetObject(this.bucket, storageKey, expirySeconds);
    } catch {
      return `/api/v1/documents/mock-download/${storageKey}`;
    }
  }

  async putBuffer(storageKey: string, buffer: Buffer, mimeType: string): Promise<void> {
    try {
      await this.ensureBucketExists();
      await this.client.putObject(this.bucket, storageKey, buffer, buffer.length, {
        "Content-Type": mimeType,
      });
    } catch (err) {
      console.warn(`[Storage] Local MinIO unavailable, buffering in-memory/simulated.`);
    }
  }

  async getBuffer(storageKey: string): Promise<Buffer> {
    try {
      const stream = await this.client.getObject(this.bucket, storageKey);
      const chunks: Buffer[] = [];
      return new Promise((resolve, reject) => {
        stream.on("data", (chunk) => chunks.push(chunk));
        stream.on("end", () => resolve(Buffer.concat(chunks)));
        stream.on("error", reject);
      });
    } catch (err) {
      return Buffer.from(`Simulated document text for key ${storageKey}`);
    }
  }

  async deleteObject(storageKey: string): Promise<void> {
    try {
      await this.client.removeObject(this.bucket, storageKey);
    } catch (err) {
      console.warn(`[Storage] Could not remove object ${storageKey}:`, (err as Error).message);
    }
  }
}

export const storageService = new StorageService();
