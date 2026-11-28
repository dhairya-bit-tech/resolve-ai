import dotenv from "dotenv";
import path from "path";

// Load .env from root or local
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "5000", 10),
  apiPrefix: process.env.API_PREFIX || "/api/v1",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",

  database: {
    url: process.env.DATABASE_URL || "postgresql://resolveai:resolveai_secret@localhost:5432/resolveai_db?schema=public",
  },

  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "resolveai_access_token_secret_min_32_chars_long_key_sample",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "resolveai_refresh_token_secret_min_32_chars_long_key_sample",
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },

  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
    embeddingModel: process.env.GEMINI_EMBEDDING_MODEL || "text-embedding-004",
  },

  storage: {
    endpoint: process.env.STORAGE_ENDPOINT || "localhost",
    port: parseInt(process.env.STORAGE_PORT || "9000", 10),
    useSSL: process.env.STORAGE_USE_SSL === "true",
    accessKey: process.env.STORAGE_ACCESS_KEY || "minioadmin",
    secretKey: process.env.STORAGE_SECRET_KEY || "minioadmin",
    bucket: process.env.STORAGE_BUCKET || "resolveai-documents",
  },
};
