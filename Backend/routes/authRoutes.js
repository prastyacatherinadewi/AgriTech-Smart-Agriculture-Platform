import { Router } from "express";
import {
  getAdminStatus,
  getMe,
  listUsers,
  login,
  logout,
  register,
  setupAdmin,
  updateProfile,
  updateUserByAdmin
} from "../controllers/authController.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.js";
const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticateToken, getMe);
router.post("/logout", authenticateToken, logout);
router.get("/admin-status", getAdminStatus);
router.post("/setup-admin", setupAdmin);
router.get("/profile", authenticateToken, getMe);
router.put("/profile", authenticateToken, updateProfile);
router.get("/users", authenticateToken, authorizeRole("admin"), listUsers);
router.patch("/users/:id", authenticateToken, authorizeRole("admin"), updateUserByAdmin);
var stdin_default = router;
export {
  stdin_default as default
};
