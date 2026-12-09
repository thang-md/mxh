import express from "express";
import env from "./config/env.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", env: env.NODE_ENV });
});

const start = async () => {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log(`API listening on port ${env.PORT}`);
  });
};

start().catch((error) => {
  console.error("Failed to start:", error);
  process.exit(1);
});