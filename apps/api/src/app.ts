import express from "express";
import cors from "cors";
import { Pool } from "pg";

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DB_URL });

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "supportflix-api" });
});

app.get("/health/db", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW() as time");
    res.json({ status: "ok", time: result.rows[0].time });
  } catch (err) {
    res.status(503).json({ status: "error", message: (err as Error).message });
  }
});

app.get("/categories", async (_req, res) => {
  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY name");
    res.json({ status: "ok", data: result.rows });
  } catch (err) {
    res.status(503).json({ status: "error", message: (err as Error).message });
  }
});

export default app;
