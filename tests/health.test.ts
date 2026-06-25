import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import type { Express } from "express";

let app: Express;

beforeAll(() => {
  app = createApp();
});

describe("Health Check", () => {
  it("GET /api/health returns 200 with status", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("status");
    expect(res.body).toHaveProperty("timestamp");
    expect(res.body).toHaveProperty("uptime");
  });

  it("GET /api/health returns healthy status", async () => {
    const res = await request(app).get("/api/health");

    expect(res.body.status).toBe("healthy");
    expect(typeof res.body.uptime).toBe("number");
  });
});
