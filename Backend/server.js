import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createApiApp } from "./app.js";
import { connectDatabase, disconnectDatabase, getDatabaseMode } from "./config/db.js";
import { env } from "./config/env.js";
import { seedInitialData } from "./config/seed.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
async function startStandaloneBackend() {
  await connectDatabase();
  await seedInitialData();
  const app = createApiApp();
  if (process.env.SERVE_FRONTEND === "true") {
    const distDir = path.resolve(__dirname, "..", "Frontend", "dist");
    const assetsDir = path.join(distDir, "src", "assets");
    if (fs.existsSync(assetsDir)) {
      app.use("/src/assets", express.static(assetsDir));
    }
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }
  const server = app.listen(env.port, "0.0.0.0", () => {
    console.log(
      `AgriTech Backend API running on http://0.0.0.0:${env.port} (DB mode: ${getDatabaseMode()})`
    );
  });
  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectExecution) {
  startStandaloneBackend().catch((err) => {
    console.error("Failed to start AgriTech Backend server:", err);
    process.exit(1);
  });
}
