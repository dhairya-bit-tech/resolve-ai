import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../app";

describe("ResolveAI Express API Foundation", () => {
  const app = createApp();

  it("GET /health should return 200 with status healthy", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("healthy");
    expect(res.body.timestamp).toBeDefined();
  });

  it("GET /ready should return 200 with status ready", async () => {
    const res = await request(app).get("/ready");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ready");
    expect(res.body.service).toBe("resolve-ai-api");
  });

  it("GET /api/v1 should return API metadata and operational status", async () => {
    const res = await request(app).get("/api/v1");
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("ResolveAI API");
    expect(res.body.status).toBe("operational");
    expect(res.body.jurisdiction).toContain("Consumer Protection Act 2019");
  });

  it("POST /api/v1/auth/register should reject invalid payload with 400 VALIDATION_ERROR", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ email: "invalid-email", password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details).toBeInstanceOf(Array);
  });
});
