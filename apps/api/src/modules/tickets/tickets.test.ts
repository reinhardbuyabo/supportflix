import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../../app";
import { pool } from "../../db";

describe("Tickets API", () => {
  let customerId: string;
  let categoryId: string;
  let ticketId: string;

  beforeAll(async () => {
    const cust = await pool.query(
      `INSERT INTO customers (name, email) VALUES ('Ticket Tester', 'tickets@test.com') RETURNING id`
    );
    customerId = cust.rows[0].id;
    const cat = await pool.query(
      `SELECT id FROM categories LIMIT 1`
    );
    categoryId = cat.rows[0].id;
  });

  it("GET /api/tickets returns empty list initially", async () => {
    const res = await request(app).get("/api/tickets");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("POST /api/tickets creates a ticket", async () => {
    const res = await request(app)
      .post("/api/tickets")
      .send({
        customer_id: customerId,
        category_id: categoryId,
        title: "Test ticket",
        description: "A test ticket",
        priority: "high",
        status: "open",
      });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe("Test ticket");
    expect(res.body.data.priority).toBe("high");
    expect(res.body.data.status).toBe("open");
    expect(res.body.data.customer_name).toBe("Ticket Tester");
    expect(res.body.data.category_name).toBeDefined();
    ticketId = res.body.data.id;
  });

  it("GET /api/tickets/:id returns the ticket", async () => {
    const res = await request(app).get(`/api/tickets/${ticketId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(ticketId);
  });

  it("PATCH /api/tickets/:id updates status", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .send({ status: "in-progress" });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("in-progress");
  });

  it("PATCH /api/tickets/:id updates priority", async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .send({ priority: "critical" });
    expect(res.status).toBe(200);
    expect(res.body.data.priority).toBe("critical");
  });

  it("GET /api/tickets/:id/comments returns empty list", async () => {
    const res = await request(app).get(`/api/tickets/${ticketId}/comments`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("POST /api/tickets/:id/comments adds a comment", async () => {
    const res = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .send({ content: "Working on this" });
    expect(res.status).toBe(201);
    expect(res.body.data.content).toBe("Working on this");
    expect(res.body.data.ticket_id).toBe(ticketId);
  });

  it("GET /api/tickets/:id/comments returns the comment", async () => {
    const res = await request(app).get(`/api/tickets/${ticketId}/comments`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].content).toBe("Working on this");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM ticket_comments WHERE ticket_id = $1", [ticketId]);
    await pool.query("DELETE FROM tickets WHERE id = $1", [ticketId]);
    await pool.query("DELETE FROM customers WHERE id = $1", [customerId]);
  });
});
