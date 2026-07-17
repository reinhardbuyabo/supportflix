import { Router } from "express";
import { pool } from "../../db";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id, t.title, t.description,
        t.customer_id, c.name AS customer_name,
        t.category_id, cat.name AS category_name,
        LOWER(t.priority::text) AS priority,
        LOWER(REPLACE(t.status::text, '_', '-')) AS status,
        t.created_at, t.updated_at, t.resolved_at, t.closed_at
      FROM tickets t
      JOIN customers c ON c.id = t.customer_id
      JOIN categories cat ON cat.id = t.category_id
      ORDER BY t.created_at DESC
    `);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id, t.title, t.description,
        t.customer_id, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
        t.category_id, cat.name AS category_name,
        LOWER(t.priority::text) AS priority,
        LOWER(REPLACE(t.status::text, '_', '-')) AS status,
        t.created_at, t.updated_at, t.resolved_at, t.closed_at
      FROM tickets t
      JOIN customers c ON c.id = t.customer_id
      JOIN categories cat ON cat.id = t.category_id
      WHERE t.id = $1
    `, [req.params.id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Ticket not found" });
      return;
    }
    res.json({ data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { customer_id, category_id, title, description, priority, status } = req.body;
    if (!customer_id || !category_id || !title) {
      res.status(400).json({ error: "customer_id, category_id, and title are required" });
      return;
    }
    const dbPriority = priority ? priority.toUpperCase() : "MEDIUM";
    const dbStatus = status ? status.toUpperCase().replace("-", "_") : "OPEN";
    const result = await pool.query(`
      INSERT INTO tickets (customer_id, category_id, title, description, priority, status)
      VALUES ($1, $2, $3, $4, $5::ticket_priority, $6::ticket_status)
      RETURNING id
    `, [customer_id, category_id, title, description || null, dbPriority, dbStatus]);
    const ticketId = result.rows[0].id;
    const full = await pool.query(`
      SELECT
        t.id, t.title, t.description,
        t.customer_id, c.name AS customer_name,
        t.category_id, cat.name AS category_name,
        LOWER(t.priority::text) AS priority,
        LOWER(REPLACE(t.status::text, '_', '-')) AS status,
        t.created_at, t.updated_at, t.resolved_at, t.closed_at
      FROM tickets t
      JOIN customers c ON c.id = t.customer_id
      JOIN categories cat ON cat.id = t.category_id
      WHERE t.id = $1
    `, [ticketId]);
    res.status(201).json({ data: full.rows[0] });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { priority, status, description, title } = req.body;
    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (priority !== undefined) {
      sets.push(`priority = $${idx++}::ticket_priority`);
      params.push(priority.toUpperCase());
    }
    if (status !== undefined) {
      sets.push(`status = $${idx++}::ticket_status`);
      params.push(status.toUpperCase().replace("-", "_"));
    }
    if (description !== undefined) {
      sets.push(`description = $${idx++}`);
      params.push(description);
    }
    if (title !== undefined) {
      sets.push(`title = $${idx++}`);
      params.push(title);
    }
    if (sets.length === 0) {
      res.status(400).json({ error: "No fields to update" });
      return;
    }

    sets.push(`updated_at = NOW()`);
    params.push(req.params.id);

    const result = await pool.query(`
      UPDATE tickets SET ${sets.join(", ")} WHERE id = $${idx}
      RETURNING id
    `, params);

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Ticket not found" });
      return;
    }

    const full = await pool.query(`
      SELECT
        t.id, t.title, t.description,
        t.customer_id, c.name AS customer_name,
        t.category_id, cat.name AS category_name,
        LOWER(t.priority::text) AS priority,
        LOWER(REPLACE(t.status::text, '_', '-')) AS status,
        t.created_at, t.updated_at, t.resolved_at, t.closed_at
      FROM tickets t
      JOIN customers c ON c.id = t.customer_id
      JOIN categories cat ON cat.id = t.category_id
      WHERE t.id = $1
    `, [result.rows[0].id]);
    res.json({ data: full.rows[0] });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
