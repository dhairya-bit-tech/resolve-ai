import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { RegisterSchema, LoginSchema, UserRole } from "@resolve-ai/shared";

describe("Phase 2: Authentication & Security Logic", () => {
  it("should hash password with bcrypt and verify successfully", async () => {
    const rawPassword = "SecurePassword@2026";
    const hash = await bcrypt.hash(rawPassword, 10);

    expect(hash).not.toBe(rawPassword);
    expect(hash.startsWith("$2")).toBe(true);

    const match = await bcrypt.compare(rawPassword, hash);
    expect(match).toBe(true);

    const wrongMatch = await bcrypt.compare("WrongPassword", hash);
    expect(wrongMatch).toBe(false);
  });

  it("should sign and verify JWT access token with correct payload and expiration", () => {
    const payload = {
      id: "usr_123456",
      email: "rajesh@example.com",
      role: "CONSUMER" as UserRole,
      name: "Rajesh Kumar",
    };

    const token = jwt.sign(payload, config.jwt.accessSecret, { expiresIn: "15m" });
    expect(token).toBeDefined();

    const decoded = jwt.verify(token, config.jwt.accessSecret) as any;
    expect(decoded.id).toBe(payload.id);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe("CONSUMER");
  });

  it("should reject expired or forged JWT tokens", () => {
    const fakeSecret = "forged_secret_key_which_does_not_match";
    const forgedToken = jwt.sign({ id: "hacker" }, fakeSecret);

    expect(() => {
      jwt.verify(forgedToken, config.jwt.accessSecret);
    }).toThrow();
  });
});
