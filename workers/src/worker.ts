import { Worker } from "bullmq";
import dotenv from "dotenv";
import path from "path";
import { QUEUE_NAMES } from "@resolve-ai/shared";
import { processDocumentJob } from "./processors/documentProcessor";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config();

const connection = {
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379", 10),
  password: process.env.REDIS_PASSWORD || undefined,
};

console.log("[ResolveAI Worker] Initializing BullMQ queues & workers...");

// Document Processing Worker
export const documentWorker = new Worker(
  QUEUE_NAMES.DOCUMENT_PROCESSING,
  async (job) => {
    return await processDocumentJob(job as any);
  },
  { connection }
);

documentWorker.on("completed", (job) => {
  console.log(`[Worker] Document job ${job.id} completed successfully`);
});

documentWorker.on("failed", (job, err) => {
  console.error(`[Worker] Document job ${job?.id} failed:`, err);
});

console.log("[ResolveAI Worker] Background workers ready and listening for jobs");
