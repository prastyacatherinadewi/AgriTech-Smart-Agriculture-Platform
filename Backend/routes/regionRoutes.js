import { Router } from "express";
import {
  getDistrictsHandler,
  getProvincesHandler,
  getRegenciesHandler,
  getVillagesHandler,
  resolveRegionHandler
} from "../controllers/regionController.js";
const router = Router();
router.get("/provinces", getProvincesHandler);
router.get("/regencies", getRegenciesHandler);
router.get("/districts", getDistrictsHandler);
router.get("/villages", getVillagesHandler);
router.get("/resolve", resolveRegionHandler);
var stdin_default = router;
export {
  stdin_default as default
};
