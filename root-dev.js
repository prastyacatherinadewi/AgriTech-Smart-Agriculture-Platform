import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import express from "express";
import { createServer as createViteServer } from "vite";
import { createApiApp } from "./Backend/app.js";
import { connectDatabase, disconnectDatabase, getDatabaseMode } from "./Backend/config/db.js";
import { env } from "./Backend/config/env.js";
import { seedInitialData } from "./Backend/config/seed.js";
function resolvePreviewPort() {
  const portArgIndex = process.argv.findIndex((arg) => arg === "--port");
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = Number(process.argv[portArgIndex + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Number(process.env.PORT) || 3e3;
}
async function bootstrapPreview() {
  const rootApp = express();
  const httpServer = http.createServer(rootApp);
  const apiApp = createApiApp();
  const frontendDir = path.resolve(process.cwd(), "Frontend");
  const isHmrDisabled = process.env.DISABLE_HMR === "true" || Boolean(process.env.GOOGLE_RUNTIME) || Boolean(process.env.APP_URL);
  let dbReady = false;
  let dbInitError = null;
  const dbBootPromise = (async () => {
    await connectDatabase();
    await seedInitialData();
    dbReady = true;
  })().catch((err) => {
    dbInitError = err instanceof Error ? err : new Error(String(err));
    console.error("Failed to initialize AgriTech database:", dbInitError);
  });
  let vitePromise = null;
  if (env.nodeEnv !== "production") {
    vitePromise = createViteServer({
      configFile: path.join(frontendDir, "vite.config.js"),
      root: frontendDir,
      server: isHmrDisabled ? { middlewareMode: true, hmr: false, ws: false } : { middlewareMode: true, ws: { server: httpServer } },
      appType: "spa"
    });
    vitePromise.catch((err) => {
      console.error("Failed to initialize Vite dev server:", err);
      process.exit(1);
    });
  }
  rootApp.get("/api/health", (_req, res) => {
    if (dbInitError) {
      res.status(503).json({
        status: "error",
        service: "agritech-backend",
        database: "error",
        message: dbInitError.message,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
      return;
    }
    res.json({
      status: "ok",
      service: "agritech-backend",
      database: dbReady ? getDatabaseMode() : "initializing",
      ready: dbReady,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  rootApp.use(async (req, res, next) => {
    if (!req.path.startsWith("/api")) {
      next();
      return;
    }
    await dbBootPromise;
    if (dbInitError) {
      res.status(503).json({
        success: false,
        message: "Database initialization failed. Please check MongoDB configuration.",
        code: "DB_UNAVAILABLE"
      });
      return;
    }
    apiApp(req, res, next);
  });
  if (env.nodeEnv !== "production") {
    rootApp.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.join(frontendDir, "dist");
    const assetsDir = path.join(distDir, "src", "assets");
    if (fs.existsSync(assetsDir)) {
      rootApp.use("/src/assets", express.static(assetsDir));
    }
    rootApp.use(express.static(distDir));
    rootApp.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  const previewPort = resolvePreviewPort();
  const server = httpServer.listen(previewPort, "0.0.0.0", () => {
    console.log(`AgriTech Preview Server listening on http://0.0.0.0:${previewPort}`);
  });
  const shutdown = async () => {
    server.close();
    if (vitePromise) {
      try {
        const vite = await vitePromise;
        await vite.close();
      } catch {
      }
    }
    await disconnectDatabase();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
bootstrapPreview().catch((err) => {
  console.error("Failed to start AgriTech preview server:", err);
  process.exit(1);
});
