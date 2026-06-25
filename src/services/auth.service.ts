import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "../config/database.js";
import { AppError } from "../middleware/errorHandler.js";
import type { AuthTokens, JwtPayload } from "../types/index.js";

const JWT_SECRET = process.env.JWT_SECRET || "default-secret-change-in-production";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || "7d";

function generateAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function parseExpiresIn(duration: string): Date {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return new Date(Date.now() + value * (multipliers[unit] || multipliers.d));
}

export async function registerUser(email: string, password: string, name: string): Promise<{ user: Omit<JwtPayload, "iat" | "exp">; tokens: AuthTokens }> {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "Email already registered", "EMAIL_EXISTS");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email, passwordHash, name },
  });

  const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = generateAccessToken(payload);

  const refreshTokenValue = uuidv4();
  const refreshTokenExpiresAt = parseExpiresIn(REFRESH_TOKEN_EXPIRES_IN);

  await prisma.refreshToken.create({
    data: {
      token: refreshTokenValue,
      userId: user.id,
      expiresAt: refreshTokenExpiresAt,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "REGISTER",
      resource: "user",
      resourceId: user.id,
    },
  });

  return {
    user: { sub: user.id, email: user.email, role: user.role },
    tokens: { accessToken, refreshToken: refreshTokenValue },
  };
}

export async function loginUser(email: string, password: string): Promise<{ user: Omit<JwtPayload, "iat" | "exp">; tokens: AuthTokens }> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new AppError(403, "Account is deactivated", "ACCOUNT_DISABLED");
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = generateAccessToken(payload);

  const refreshTokenValue = uuidv4();
  const refreshTokenExpiresAt = parseExpiresIn(REFRESH_TOKEN_EXPIRES_IN);

  await prisma.refreshToken.create({
    data: {
      token: refreshTokenValue,
      userId: user.id,
      expiresAt: refreshTokenExpiresAt,
    },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "LOGIN",
      resource: "user",
      resourceId: user.id,
    },
  });

  return {
    user: { sub: user.id, email: user.email, role: user.role },
    tokens: { accessToken, refreshToken: refreshTokenValue },
  };
}

export async function refreshAccessToken(refreshToken: string): Promise<AuthTokens> {
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true },
  });

  if (!storedToken) {
    throw new AppError(401, "Invalid refresh token", "INVALID_REFRESH_TOKEN");
  }

  if (storedToken.revokedAt) {
    throw new AppError(401, "Refresh token revoked", "TOKEN_REVOKED");
  }

  if (storedToken.expiresAt < new Date()) {
    throw new AppError(401, "Refresh token expired", "TOKEN_EXPIRED");
  }

  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { revokedAt: new Date() },
  });

  const payload: JwtPayload = {
    sub: storedToken.user.id,
    email: storedToken.user.email,
    role: storedToken.user.role,
  };
  const accessToken = generateAccessToken(payload);

  const newRefreshTokenValue = uuidv4();
  const refreshTokenExpiresAt = parseExpiresIn(REFRESH_TOKEN_EXPIRES_IN);

  await prisma.refreshToken.create({
    data: {
      token: newRefreshTokenValue,
      userId: storedToken.user.id,
      expiresAt: refreshTokenExpiresAt,
    },
  });

  return { accessToken, refreshToken: newRefreshTokenValue };
}

export async function logoutUser(userId: string, refreshToken?: string): Promise<void> {
  if (refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken, userId },
      data: { revokedAt: new Date() },
    });
  } else {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId,
      action: "LOGOUT",
      resource: "user",
      resourceId: userId,
    },
  });
}
