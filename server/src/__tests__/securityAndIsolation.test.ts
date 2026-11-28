import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../app";
import { memoryStore } from "../services/memoryStore";
import jwt from "jsonwebtoken";
import { config } from "../config";

describe("OWASP & Security Audit: Authorization, Isolation, and Input Validation", () => {
  const app = createApp();

  // Create two distinct consumer tokens
  const consumerA = {
    id: "aaaaaaaa-0000-0000-0000-000000000001",
    email: "consumer.a@example.com",
    role: "CONSUMER",
    name: "Consumer Alpha",
  };
  const tokenA = jwt.sign(consumerA, config.jwt.accessSecret, { expiresIn: "1h" });

  const consumerB = {
    id: "bbbbbbbb-0000-0000-0000-000000000002",
    email: "consumer.b@example.com",
    role: "CONSUMER",
    name: "Consumer Beta",
  };
  const tokenB = jwt.sign(consumerB, config.jwt.accessSecret, { expiresIn: "1h" });

  const adminUser = {
    id: "22222222-2222-2222-2222-222222222222",
    email: "admin@resolve-ai.internal",
    role: "ADMIN",
    name: "Admin User",
  };
  const adminToken = jwt.sign(adminUser, config.jwt.accessSecret, { expiresIn: "1h" });

  // 1. Cross-User Tenant Isolation (OWASP Broken Access Control / BOLA)
  it("A1: Strict Tenant Isolation - Consumer B cannot view Consumer A's complaint", async () => {
    // Consumer A creates a complaint
    const createRes = await request(app)
      .post("/api/v1/complaints")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        title: "Confidential Grievance Alpha",
        description: "Consumer A private details and dispute documentation",
        category: "BANKING_AND_FINANCIAL",
        companyName: "Private Bank Ltd",
        priority: "HIGH",
      });

    expect(createRes.status).toBe(201);
    const complaintAId = createRes.body.data.id;

    // Consumer A can access it
    const getResA = await request(app)
      .get(`/api/v1/complaints/${complaintAId}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(getResA.status).toBe(200);
    expect(getResA.body.data.title).toBe("Confidential Grievance Alpha");

    // Consumer B attempts to access Consumer A's complaint
    const getResB = await request(app)
      .get(`/api/v1/complaints/${complaintAId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(getResB.status).toBe(403);
    expect(getResB.body.success).toBe(false);
    expect(getResB.body.error.code).toBe("FORBIDDEN");
  });

  it("A2: Cross-User Modification Protection - Consumer B cannot update Consumer A's complaint", async () => {
    // Consumer A creates a complaint
    const createRes = await request(app)
      .post("/api/v1/complaints")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        title: "Dispute Before Tampering",
        description: "Legitimate description",
        category: "E_COMMERCE",
        companyName: "Marketplace Inc",
      });
    const complaintId = createRes.body.data.id;

    // Consumer B attempts to tamper with Consumer A's complaint
    const updateRes = await request(app)
      .patch(`/api/v1/complaints/${complaintId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({
        title: "Tampered Title by Attacker",
      });
    expect(updateRes.status).toBe(403);
    expect(updateRes.body.error.code).toBe("FORBIDDEN");
  });

  // 2. Role-Based Access Control (RBAC Privilege Escalation)
  it("A3: Privilege Escalation Prevention - Consumer cannot access Admin endpoints", async () => {
    // Consumer attempts to access admin analytics
    const res = await request(app)
      .get("/api/v1/admin/analytics")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("FORBIDDEN");

    // Admin CAN access analytics
    const adminRes = await request(app)
      .get("/api/v1/admin/analytics")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.success).toBe(true);
  });

  // 3. Unauthenticated Access Protection
  it("A4: Unauthenticated Request Rejection - Protected routes reject unauthenticated requests", async () => {
    const res = await request(app).get("/api/v1/complaints");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  // 4. State Machine Tampering & Illegal Jumps
  it("A5: State Machine Enforcement - Cannot skip directly from DRAFT to RESOLVED", async () => {
    const createRes = await request(app)
      .post("/api/v1/complaints")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        title: "State Transition Integrity Test",
        description: "Checking illegal state skip",
        category: "TELECOM_AND_INTERNET",
        companyName: "Telecom Corp",
      });
    const complaintId = createRes.body.data.id;

    // Attempt illegal transition DRAFT -> RESOLVED
    const transitionRes = await request(app)
      .post(`/api/v1/complaints/${complaintId}/transition`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        newStatus: "RESOLVED",
        description: "Illegally skipping review to resolved status",
      });
    expect(transitionRes.status).toBe(400);
    expect(transitionRes.body.error.code).toBe("INVALID_STATUS_TRANSITION");
  });

  // 5. Input Validation & Injection Hardening
  it("A6: Input Validation - Rejects malformed payload types and missing mandatory fields", async () => {
    const res = await request(app)
      .post("/api/v1/complaints")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        title: "Short", // Title must be at least 5 chars
        description: "",
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  // 6. Security Headers Audit
  it("A7: OWASP Security Headers - Helmet headers are active", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    // Helmet headers
    expect(res.headers["x-dns-prefetch-control"]).toBe("off");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["strict-transport-security"]).toBeDefined();
  });
});
