import { Router } from "express";
import {
  createCrop,
  deleteCrop,
  getCrop,
  listCrops,
  updateCrop
} from "../controllers/cropController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { Crop } from "../models/Crop.js";
const router = Router();
router.use(authenticateToken, authorizeRole("farmer", "admin"));
router.get("/", listCrops);
router.get("/:id", ownershipCheck(Crop, "ownerId"), getCrop);
router.post("/", createCrop);
router.put("/:id", ownershipCheck(Crop, "ownerId"), updateCrop);
router.delete("/:id", ownershipCheck(Crop, "ownerId"), deleteCrop);
var stdin_default = router;
export {
  stdin_default as default
};
