import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../app";

describe("Customers API", () => {
  let createdId: string;
  const testEmail = `jane-${Date.now()}@test.com`;

  it("GET /api/customers returns a list", async () => {
    const res = await request(app).get("/api/customers");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("POST /api/customers creates a customer", async () => {
    const res = await request(app)
      .post("/api/customers")
      .send({ name: "Jane Doe", email: testEmail, phone: "+1 555 0000" });
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe("Jane Doe");
    expect(res.body.data.email).toBe(testEmail);
    expect(res.body.data).toHaveProperty("id");
    createdId = res.body.data.id;
  });

  it("POST /api/customers rejects duplicate email", async () => {
    const res = await request(app)
      .post("/api/customers")
      .send({ name: "Jane Dup", email: testEmail });
    expect(res.status).toBe(409);
  });

  it("POST /api/customers rejects missing name", async () => {
    const res = await request(app)
      .post("/api/customers")
      .send({ email: "only@email.com" });
    expect(res.status).toBe(400);
  });

  it("GET /api/customers includes the created customer", async () => {
    const res = await request(app).get("/api/customers");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    const found = res.body.data.find((c: any) => c.id === createdId);
    expect(found).toBeDefined();
  });

  afterAll(async () => {
    if (createdId) {
      await request(app).delete(`/api/customers/${createdId}`).expect(404);
    }
  });
});
