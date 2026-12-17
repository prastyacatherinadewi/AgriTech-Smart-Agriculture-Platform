import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import {
  acknowledgeRecommendation,
  deleteRecommendation,
  listRecommendations,
  refreshRecommendations
} from "../controllers/recommendationController.js";
import { getWeatherByRegion, listRegions } from "../controllers/weatherController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { Recommendation } from "../models/Recommendation.js";
const router = Router();
router.use(authenticateToken);
router.get("/dashboard", authorizeRole("farmer", "admin", "user"), getDashboardStats);
router.get("/admin/analytics", authorizeRole("admin"), getDashboardStats);
router.get("/weather/regions", authorizeRole("farmer", "admin", "user"), listRegions);
router.get("/weather", authorizeRole("farmer", "admin", "user"), getWeatherByRegion);
router.get("/recommendations", authorizeRole("farmer", "admin"), listRecommendations);
router.post("/recommendations/refresh", authorizeRole("farmer", "admin"), refreshRecommendations);
router.patch(
  "/recommendations/:id",
  authorizeRole("farmer", "admin"),
  ownershipCheck(Recommendation, "ownerId"),
  acknowledgeRecommendation
);
router.delete(
  "/recommendations/:id",
  authorizeRole("farmer", "admin"),
  ownershipCheck(Recommendation, "ownerId"),
  deleteRecommendation
);
var stdin_default = router;
export {
  stdin_default as default
};
