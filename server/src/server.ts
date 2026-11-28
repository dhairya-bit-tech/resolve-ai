import { createApp } from "./app";
import { config } from "./config";

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[ResolveAI API] Server running on port ${config.port} (${config.env})`);
  console.log(`[ResolveAI API] REST API available at: http://localhost:${config.port}${config.apiPrefix}`);
});

// Graceful shutdown handling
const shutdown = () => {
  console.log("[ResolveAI API] Shutting down gracefully...");
  server.close(() => {
    console.log("[ResolveAI API] HTTP server closed");
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
