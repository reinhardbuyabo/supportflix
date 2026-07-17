import { Router } from "express";
import { pool } from "../../db";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, phone, created_at, updated_at FROM customers ORDER BY created_at DESC"
    );
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email) {
      res.status(400).json({ error: "name and email are required" });
      return;
    }
    if (phone && !/^\+254\d{7,12}$/.test(phone)) {
      res.status(400).json({ error: "phone must start with +254 followed by 7–12 digits" });
      return;
    }
    const result = await pool.query(
      `INSERT INTO customers (name, email, phone) VALUES ($1, $2, $3)
       RETURNING id, name, email, phone, created_at, updated_at`,
      [name, email, phone || null]
    );
    res.status(201).json({ data: result.rows[0] });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg.includes("unique") || msg.includes("duplicate")) {
      res.status(409).json({ error: "A customer with this email already exists" });
      return;
    }
    res.status(500).json({ error: msg });
  }
});

export default router;
