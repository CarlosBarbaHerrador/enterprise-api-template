import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import type { Express } from "express";

let app: Express;

beforeAll(() => {
  app = createApp();
});

describe("Authentication", () => {
  describe("POST /api/auth/register", () => {
    it("should reject invalid email", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "invalid", password: "Test1234!", name: "Test" });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("VALIDATION_ERROR");
    });

    it("should reject weak password", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "test@example.com", password: "weak", name: "Test" });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("POST /api/auth/login", () => {
    it("should reject missing credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("VALIDATION_ERROR");
    });

    it("should reject invalid email format", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "not-an-email", password: "password" });

      expect(res.status).toBe(400);
    });
  });
});

describe("API Documentation", () => {
  it("GET /api/health returns CORS headers", async () => {
    const res = await request(app).get("/api/health");

    expect(res.headers["access-control-allow-origin"]).toBeDefined();
  });

  it("includes correlation ID in response", async () => {
    const res = await request(app).get("/api/health");

    expect(res.headers["x-correlation-id"]).toBeDefined();
  });
});
