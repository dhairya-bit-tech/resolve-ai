import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../services/prisma";
import { config } from "../../config";
import { RegisterInput, LoginInput, UserRole } from "@resolve-ai/shared";

export class AuthService {
  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  private generateTokens(user: { id: string; email: string; role: string; name: string }) {
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiresIn as any }
    );

    const rawRefreshToken = crypto.randomBytes(40).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    return { accessToken, rawRefreshToken, expiresAt };
  }

  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });
    if (existing) {
      const err: any = new Error("User with this email already exists");
      err.statusCode = 409;
      err.code = "USER_EXISTS";
      throw err;
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash,
        role: input.role as UserRole,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const tokens = this.generateTokens(user);
    const tokenHash = this.hashToken(tokens.rawRefreshToken);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: tokens.expiresAt,
      },
    });

    return { user, tokens };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });
    if (!user) {
      const err: any = new Error("Invalid email or password");
      err.statusCode = 401;
      err.code = "INVALID_CREDENTIALS";
      throw err;
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      const err: any = new Error("Invalid email or password");
      err.statusCode = 401;
      err.code = "INVALID_CREDENTIALS";
      throw err;
    }

    const tokens = this.generateTokens(user);
    const tokenHash = this.hashToken(tokens.rawRefreshToken);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: tokens.expiresAt,
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      tokens,
    };
  }

  async refreshToken(rawToken: string) {
    if (!rawToken) {
      const err: any = new Error("Refresh token required");
      err.statusCode = 401;
      err.code = "TOKEN_REQUIRED";
      throw err;
    }

    const tokenHash = this.hashToken(rawToken);
    const record = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record) {
      const err: any = new Error("Invalid refresh token");
      err.statusCode = 401;
      err.code = "INVALID_TOKEN";
      throw err;
    }

    // Reuse detection: if revoked, revoke all tokens for this user
    if (record.revokedAt || record.expiresAt < new Date()) {
      await prisma.refreshToken.updateMany({
        where: { userId: record.userId },
        data: { revokedAt: new Date() },
      });
      const err: any = new Error("Refresh token expired or compromised");
      err.statusCode = 401;
      err.code = "TOKEN_COMPROMISED";
      throw err;
    }

    // Revoke current token
    await prisma.refreshToken.update({
      where: { id: record.id },
      data: { revokedAt: new Date() },
    });

    // Issue new pair
    const tokens = this.generateTokens(record.user);
    const newTokenHash = this.hashToken(tokens.rawRefreshToken);

    await prisma.refreshToken.create({
      data: {
        userId: record.userId,
        tokenHash: newTokenHash,
        expiresAt: tokens.expiresAt,
      },
    });

    return { tokens, user: record.user };
  }

  async logout(rawToken: string) {
    if (!rawToken) return;
    const tokenHash = this.hashToken(rawToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { revokedAt: new Date() },
    });
  }
}

export const authService = new AuthService();
