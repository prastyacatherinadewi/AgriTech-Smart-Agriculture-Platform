import { Router } from "express";
import {
  applyForFarmer,
  getMyFarmerApplication,
  listFarmerApplications,
  reviewFarmerApplication
} from "../controllers/farmerApplicationController.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.js";
const router = Router();
router.use(authenticateToken);
router.post("/apply", authorizeRole("user"), applyForFarmer);
router.get("/my-application", getMyFarmerApplication);
router.get("/", authorizeRole("admin"), listFarmerApplications);
router.patch("/:id/review", authorizeRole("admin"), reviewFarmerApplication);
var stdin_default = router;
export {
  stdin_default as default
};
