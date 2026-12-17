import { Router } from "express";
import {
  createCropMonitoring,
  createSoilMonitoring,
  deleteCropMonitoring,
  deleteSoilMonitoring,
  listCropMonitoring,
  listSoilMonitoring
} from "../controllers/monitoringController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { SoilMonitoring } from "../models/SoilMonitoring.js";
const router = Router();
router.use(authenticateToken, authorizeRole("farmer", "admin"));
router.get("/crops", listCropMonitoring);
router.post("/crops", createCropMonitoring);
router.delete("/crops/:id", ownershipCheck(CropMonitoring, "ownerId"), deleteCropMonitoring);
router.get("/soil", listSoilMonitoring);
router.post("/soil", createSoilMonitoring);
router.delete("/soil/:id", ownershipCheck(SoilMonitoring, "ownerId"), deleteSoilMonitoring);
var stdin_default = router;
export {
  stdin_default as default
};
