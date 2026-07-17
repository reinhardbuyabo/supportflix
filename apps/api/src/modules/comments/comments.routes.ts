import { Router } from "express";
import { pool } from "../../db";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  try {
    const { ticketId } = req.params;
    const result = await pool.query(`
      SELECT id, ticket_id, content, created_at
      FROM ticket_comments
      WHERE ticket_id = $1
      ORDER BY created_at ASC
    `, [ticketId]);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { content } = req.body;
    if (!content || !content.trim()) {
      res.status(400).json({ error: "content is required" });
      return;
    }
    const result = await pool.query(`
      INSERT INTO ticket_comments (ticket_id, content) VALUES ($1, $2)
      RETURNING id, ticket_id, content, created_at
    `, [ticketId, content.trim()]);
    res.status(201).json({ data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
