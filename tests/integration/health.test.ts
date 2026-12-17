import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../../src/app";
import { pool } from "../../src/db/client";

afterAll(async () => {
  await pool.end();
});

describe("GET /api/v1/health", () => {
  it("responde 200 sem tocar no banco", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.headers["x-request-id"]).toBeTruthy();
  });

  it("devolve erro padronizado em rota inexistente", async () => {
    const res = await request(app).get("/api/v1/nao-existe");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("ROUTE_NOT_FOUND");
  });

  it("rejeita corpo inválido na criação de usuário sem token", async () => {
    const res = await request(app).post("/api/v1/users").send({});
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("MISSING_TOKEN");
  });
});