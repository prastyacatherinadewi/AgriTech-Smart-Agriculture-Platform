import { Router } from "express";
import {
  applyForConsultant,
  closeConsultation,
  createConsultation,
  decideConsultationRequest,
  getConsultantDashboard,
  getConsultantPublicProfile,
  getConsultationDetail,
  getMyConsultantApplication,
  listApprovedConsultants,
  listConsultationMessages,
  listConsultationReports,
  listConsultations,
  listConsultantApplications,
  listManagedConsultants,
  listSchedules,
  rateConsultation,
  respondToConsultation,
  reviewConsultantApplication,
  sendConsultationMessage,
  startConsultationSession,
  submitConsultationReport,
  updateConsultantStatusByAdmin,
  updateMyConsultantProfile,
  updateSchedule
} from "../controllers/consultantController.js";
import {
  authenticateToken,
  authorizeRole,
  requireApprovedConsultant
} from "../middleware/auth.js";
const router = Router();
router.use(authenticateToken);
router.post("/apply", authorizeRole("user", "farmer"), applyForConsultant);
router.get("/my-application", getMyConsultantApplication);
router.get("/approved", authorizeRole("admin", "farmer", "user"), listApprovedConsultants);
router.get("/profile/:id", authorizeRole("admin", "farmer", "user"), getConsultantPublicProfile);
router.get("/dashboard", requireApprovedConsultant, getConsultantDashboard);
router.put("/my-profile", requireApprovedConsultant, updateMyConsultantProfile);
router.get("/applications", authorizeRole("admin"), listConsultantApplications);
router.patch("/applications/:id/review", authorizeRole("admin"), reviewConsultantApplication);
router.get("/manage", authorizeRole("admin"), listManagedConsultants);
router.patch("/:userId/status", authorizeRole("admin"), updateConsultantStatusByAdmin);
router.get("/consultations", authorizeRole("admin", "farmer", "user"), listConsultations);
router.post("/consultations", authorizeRole("farmer", "user"), createConsultation);
router.get("/consultations/:id", authorizeRole("admin", "farmer", "user"), getConsultationDetail);
router.patch("/consultations/:id/decision", requireApprovedConsultant, decideConsultationRequest);
router.patch("/consultations/:id/start", requireApprovedConsultant, startConsultationSession);
router.get("/consultations/:id/messages", authorizeRole("admin", "farmer", "user"), listConsultationMessages);
router.post("/consultations/:id/messages", authorizeRole("admin", "farmer", "user"), sendConsultationMessage);
router.post("/consultations/:id/respond", authorizeRole("admin", "farmer", "user"), respondToConsultation);
router.post("/consultations/:id/report", requireApprovedConsultant, submitConsultationReport);
router.post("/consultations/:id/rate", authorizeRole("farmer", "user"), rateConsultation);
router.patch("/consultations/:id/close", authorizeRole("admin", "farmer", "user"), closeConsultation);
router.get("/schedules", authorizeRole("admin", "farmer", "user"), listSchedules);
router.patch("/schedules/:id", authorizeRole("admin", "farmer", "user"), updateSchedule);
router.get("/reports", authorizeRole("admin", "farmer", "user"), listConsultationReports);
var stdin_default = router;
export {
  stdin_default as default
};
