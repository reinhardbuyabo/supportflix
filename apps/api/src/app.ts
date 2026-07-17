import express from "express";
import cors from "cors";
import { pool } from "./db";
import categoriesRouter from "./modules/categories/categories.routes";
import customersRouter from "./modules/customers/customers.routes";
import ticketsRouter from "./modules/tickets/tickets.routes";
import commentsRouter from "./modules/comments/comments.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "supportflix-api" });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW() as time");
    res.json({ status: "ok", time: result.rows[0].time });
  } catch (err) {
    res.status(503).json({ status: "error", message: (err as Error).message });
  }
});

app.use("/api/categories", categoriesRouter);
app.use("/api/customers", customersRouter);
app.use("/api/tickets", ticketsRouter);
app.use("/api/tickets/:ticketId/comments", commentsRouter);

export default app;
