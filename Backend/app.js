import cors from "cors";
import express from "express";
import { getDatabaseMode } from "./config/db.js";
import { env } from "./config/env.js";
import { rejectNoSqlOperators } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import consultantRoutes from "./routes/consultantRoutes.js";
import cropRoutes from "./routes/cropRoutes.js";
import farmRoutes from "./routes/farmRoutes.js";
import farmerApplicationRoutes from "./routes/farmerApplicationRoutes.js";
import forumRoutes from "./routes/forumRoutes.js";
import marketplaceRoutes from "./routes/marketplaceRoutes.js";
import monitoringRoutes from "./routes/monitoringRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import regionRoutes from "./routes/regionRoutes.js";
function createApiApp() {
  const app = express();
  app.set("trust proxy", 1);
  const allowedExplicitOrigins = new Set(
    [env.frontendUrl, env.appUrl].filter(Boolean).flatMap((v) => v.split(",").map((s) => s.trim()))
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        const allowed = allowedExplicitOrigins.has(origin) || origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:") || origin.endsWith(".run.app");
        callback(null, allowed);
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: "4mb" }));
  app.use(rejectNoSqlOperators);
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "agritech-backend",
      database: getDatabaseMode(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.use("/api/regions", regionRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/farms", farmRoutes);
  app.use("/api/crops", cropRoutes);
  app.use("/api/monitoring", monitoringRoutes);
  app.use("/api/marketplace", marketplaceRoutes);
  app.use("/api/forum", forumRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/consultants", consultantRoutes);
  app.use("/api/farmer-applications", farmerApplicationRoutes);
  app.use("/api", analyticsRoutes);
  app.use("/api", notFoundHandler);
  app.use(errorHandler);
  return app;
}
export {
  createApiApp
};
