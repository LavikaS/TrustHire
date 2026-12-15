import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import applicationRoutes from "./routes/application.routes.js";
import verificationRoutes from "./routes/verification.routes.js";

const app = express();

app.use(cors({ origin: process.env.NODE_ENV === "production" ? process.env.FRONTEND_ORIGIN : true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/v1/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "trusthire-api",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

app.use("/api/v1/applications", applicationRoutes);
app.use("/api/v1/verifications", verificationRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.status ? err.message : "Internal server error"
  });
});

export default app;
