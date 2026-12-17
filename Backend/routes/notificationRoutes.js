import { Router } from "express";
import {
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  streamNotifications
} from "../controllers/notificationController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { Notification } from "../models/Notification.js";
const router = Router();
router.use(authenticateToken, authorizeRole("farmer", "admin", "user"));
router.get("/stream", streamNotifications);
router.get("/", listNotifications);
router.patch("/read-all", markAllNotificationsRead);
router.patch("/:id/read", ownershipCheck(Notification, "userId"), markNotificationRead);
router.delete("/:id", ownershipCheck(Notification, "userId"), deleteNotification);
var stdin_default = router;
export {
  stdin_default as default
};
