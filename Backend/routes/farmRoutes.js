import { Router } from "express";
import {
  createFarm,
  deleteFarm,
  getFarm,
  listFarms,
  updateFarm
} from "../controllers/farmController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { Farm } from "../models/Farm.js";
const router = Router();
router.use(authenticateToken, authorizeRole("farmer", "admin"));
router.get("/", listFarms);
router.get("/:id", ownershipCheck(Farm, "ownerId"), getFarm);
router.post("/", createFarm);
router.put("/:id", ownershipCheck(Farm, "ownerId"), updateFarm);
router.delete("/:id", ownershipCheck(Farm, "ownerId"), deleteFarm);
var stdin_default = router;
export {
  stdin_default as default
};
