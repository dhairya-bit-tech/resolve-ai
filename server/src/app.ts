import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { config } from "./config";
import { errorHandler } from "./middleware/errorHandler";
import { authRouter } from "./modules/auth/auth.routes";
import { complaintRouter } from "./modules/complaints/complaint.routes";
import { documentRouter, complaintDocumentRouter } from "./modules/documents/document.routes";
import { aiRouter } from "./modules/ai/ai.routes";
import { ragRouter } from "./modules/ai/rag.routes";
import { letterRouter, complaintLetterRouter } from "./modules/letters/letter.routes";
import { adminRouter } from "./modules/admin/admin.routes";
import { notificationRouter } from "./modules/notifications/notification.routes";
import { reminderRouter } from "./modules/reminders/reminder.routes";

export function createApp(): express.Application {
  const app = express();
  app.set("trust proxy", 1);

  const allowedOrigins = config.corsOrigin
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  for (const candidate of [
    `http://localhost:${config.port}`,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
  ]) {
    if (candidate && !allowedOrigins.includes(candidate)) {
      allowedOrigins.push(candidate);
    }
  }

  // Basic security and parsing middleware
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          upgradeInsecureRequests: null,
        },
      },
    })
  );
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(morgan(config.env === "development" ? "dev" : "combined"));
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
  app.use(cookieParser());

  // Health & Readiness Endpoints
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  app.get("/ready", (_req, res) => {
    res.status(200).json({ status: "ready", service: "resolve-ai-api" });
  });

  // Base API v1 status
  app.get(config.apiPrefix, (_req, res) => {
    res.status(200).json({
      name: "ResolveAI API",
      version: "1.0.0",
      status: "operational",
      jurisdiction: "India (Consumer Protection Act 2019)",
      documentation: `${config.apiPrefix}/docs`,
    });
  });

  // Core API Modules
  app.use(`${config.apiPrefix}/auth`, authRouter);
  app.use(`${config.apiPrefix}/complaints/:id/documents`, complaintDocumentRouter);
  app.use(`${config.apiPrefix}/complaints/:id`, complaintLetterRouter);
  app.use(`${config.apiPrefix}/complaints`, complaintRouter);
  app.use(`${config.apiPrefix}/documents`, documentRouter);
  app.use(`${config.apiPrefix}/drafts`, letterRouter);
  app.use(`${config.apiPrefix}/ai`, aiRouter);
  app.use(`${config.apiPrefix}/ai`, ragRouter);
  app.use(`${config.apiPrefix}/admin`, adminRouter);
  app.use(`${config.apiPrefix}/notifications`, notificationRouter);
  app.use(`${config.apiPrefix}/reminders`, reminderRouter);

  // Production Single-Port Unified Hosting: serve client SPA build
  const clientDistPath = path.resolve(__dirname, "../../client/dist");
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/health") || req.path.startsWith("/ready")) {
        return next();
      }
      res.sendFile(path.join(clientDistPath, "index.html"));
    });
  }

  // Central Error Handler
  app.use(errorHandler);

  return app;
}
