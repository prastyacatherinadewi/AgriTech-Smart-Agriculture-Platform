import mongoose from "mongoose";
import { ConsultantApplication } from "../models/ConsultantApplication.js";
import {
  Consultation
} from "../models/Consultation.js";
import { ConsultationMessage } from "../models/ConsultationMessage.js";
import { ConsultationReport } from "../models/ConsultationReport.js";
import { ConsultationSchedule } from "../models/ConsultationSchedule.js";
import { Notification } from "../models/Notification.js";
import { deriveUserPermissions, User } from "../models/User.js";
import {
  cleanNumber,
  cleanString,
  escapeRegex,
  isValidObjectId,
  sanitizeDocumentUrl,
  sanitizeImageUrl
} from "../utils/sanitize.js";
const VALID_CONSULTATION_CATEGORIES = [
  "Crop Cultivation",
  "Soil Health",
  "Pest & Disease",
  "Irrigation",
  "Agribusiness"
];
async function recalculateConsultantRating(consultantId) {
  const agg = await Consultation.aggregate([
    {
      $match: {
        consultantId: new mongoose.Types.ObjectId(consultantId.toString()),
        rating: { $gte: 1, $lte: 5 }
      }
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        totalRatings: { $sum: 1 }
      }
    }
  ]);
  const completedCount = await Consultation.countDocuments({
    consultantId,
    status: { $in: ["completed", "closed", "answered"] }
  });
  const stats = agg[0] || { avgRating: 0, totalRatings: 0 };
  await User.updateOne(
    { _id: consultantId },
    {
      $set: {
        averageRating: Number((stats.avgRating || 0).toFixed(2)),
        totalRatings: stats.totalRatings || 0,
        completedConsultationsCount: completedCount
      }
    }
  );
}
async function applyForConsultant(req, res) {
  const userId = req.user.id;
  const userDoc = await User.findById(userId);
  if (!userDoc) {
    res.status(404).json({ message: "User account not found." });
    return;
  }
  if (userDoc.role !== "user" && userDoc.role !== "farmer") {
    res.status(403).json({
      message: "Only User or Farmer accounts can apply for agricultural consultant privileges."
    });
    return;
  }
  if (userDoc.consultantStatus === "pending") {
    res.status(409).json({
      message: "Your consultant application is already pending administrator review."
    });
    return;
  }
  if (userDoc.consultantStatus === "suspended" || userDoc.consultantSuspended) {
    res.status(403).json({
      message: "Your consultant privileges are currently suspended. Please contact an administrator."
    });
    return;
  }
  if (userDoc.consultantStatus === "approved" && userDoc.isConsultant) {
    res.status(409).json({
      message: "Your account already holds verified consultant privileges."
    });
    return;
  }
  const fullName = cleanString(req.body.fullName || userDoc.name, 120);
  const email = cleanString(req.body.email || userDoc.email, 160).toLowerCase();
  const phone = cleanString(req.body.phone || userDoc.phone, 30);
  const expertiseArea = cleanString(req.body.expertiseArea, 120);
  const education = cleanString(req.body.education, 200);
  const experience = cleanString(req.body.experience, 200);
  const description = cleanString(req.body.description, 1200);
  const rawDoc = typeof req.body.documentUrl === "string" ? req.body.documentUrl.trim() : "";
  const documentUrl = rawDoc ? sanitizeDocumentUrl(rawDoc) : "";
  if (rawDoc && !documentUrl) {
    res.status(400).json({
      message: "Supporting document must be a valid URL or PDF/PNG/JPEG/WEBP file."
    });
    return;
  }
  if (!fullName || !expertiseArea || !education || !experience || description.length < 15) {
    res.status(400).json({
      message: "Full name, expertise area, education, experience, and a detailed expertise description (min 15 chars) are required."
    });
    return;
  }
  const appliedAt = /* @__PURE__ */ new Date();
  const application = await ConsultantApplication.create({
    userId: userDoc._id,
    fullName,
    email,
    phone,
    expertiseArea,
    education,
    experience,
    description,
    documentUrl,
    status: "pending",
    rejectionReason: "",
    statusHistory: [
      {
        status: "pending",
        note: "Consultant application submitted for verification.",
        changedAt: appliedAt,
        changedByName: fullName
      }
    ]
  });
  userDoc.consultantStatus = "pending";
  userDoc.isConsultant = false;
  if (phone && !userDoc.phone) {
    userDoc.phone = phone;
  }
  userDoc.consultantProfile = {
    fullName,
    expertiseArea,
    education,
    experience,
    description,
    documentUrl,
    appliedAt,
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: "",
    availability: userDoc.consultantProfile?.availability || {
      acceptingRequests: true,
      timezone: "Asia/Jakarta",
      scheduleNote: "",
      weeklySlots: []
    }
  };
  await userDoc.save();
  const admins = await User.find({ role: "admin", isActive: true }).select("_id").lean();
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        userId: admin._id,
        category: "Consultation",
        title: `New consultant application from ${fullName}`,
        message: `${fullName} (${userDoc.role}) applied for consultant verification in ${expertiseArea}.`
      }))
    );
  }
  res.status(201).json({
    message: "Consultant application submitted and awaiting administrator verification.",
    application,
    consultantStatus: userDoc.consultantStatus,
    isConsultant: userDoc.isConsultant
  });
}
async function getMyConsultantApplication(req, res) {
  const userDoc = await User.findById(req.user.id).select(
    "role permissions consultantStatus isConsultant consultantSuspended consultantSuspendedReason consultantProfile averageRating totalRatings completedConsultationsCount"
  ).lean();
  if (!userDoc) {
    res.status(404).json({ message: "User not found." });
    return;
  }
  const applications = await ConsultantApplication.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({
    role: userDoc.role,
    permissions: userDoc.permissions || [],
    consultantStatus: userDoc.consultantStatus || "not_applied",
    isConsultant: Boolean(
      userDoc.isConsultant && userDoc.consultantStatus === "approved" && !userDoc.consultantSuspended
    ),
    consultantSuspended: Boolean(userDoc.consultantSuspended),
    consultantSuspendedReason: userDoc.consultantSuspendedReason || "",
    consultantProfile: userDoc.consultantProfile || {},
    averageRating: userDoc.averageRating || 0,
    totalRatings: userDoc.totalRatings || 0,
    completedConsultationsCount: userDoc.completedConsultationsCount || 0,
    applications
  });
}
async function listConsultantApplications(req, res) {
  const statusFilter = cleanString(req.query.status, 30);
  const filter = {};
  if (statusFilter === "pending" || statusFilter === "approved" || statusFilter === "rejected" || statusFilter === "revision_requested") {
    filter.status = statusFilter;
  }
  const applications = await ConsultantApplication.find(filter).populate("userId", "name email username phone region organization role isActive").populate("reviewedBy", "name username").sort({ createdAt: -1 }).lean();
  res.json({ applications });
}
async function reviewConsultantApplication(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid application ID." });
    return;
  }
  const decision = cleanString(req.body.decision, 30).toLowerCase();
  const rejectionReason = cleanString(req.body.rejectionReason, 500);
  if (decision !== "approved" && decision !== "rejected" && decision !== "revision_requested") {
    res.status(400).json({
      message: "Decision must be approved, rejected, or revision_requested."
    });
    return;
  }
  if ((decision === "rejected" || decision === "revision_requested") && !rejectionReason) {
    res.status(400).json({
      message: "A clear reason or feedback note is required when rejecting or requesting revision."
    });
    return;
  }
  const application = await ConsultantApplication.findById(id);
  if (!application) {
    res.status(404).json({ message: "Consultant application not found." });
    return;
  }
  const applicant = await User.findById(application.userId);
  if (!applicant) {
    res.status(404).json({ message: "Applicant user account no longer exists." });
    return;
  }
  const reviewedAt = /* @__PURE__ */ new Date();
  application.status = decision;
  application.rejectionReason = decision === "approved" ? "" : rejectionReason;
  application.reviewedAt = reviewedAt;
  application.reviewedBy = req.user.id;
  application.statusHistory = [
    ...application.statusHistory || [],
    {
      status: decision,
      note: decision === "approved" ? "Consultant verification approved by administrator." : rejectionReason,
      changedAt: reviewedAt,
      changedByName: req.user.name || "Administrator"
    }
  ];
  await application.save();
  applicant.consultantStatus = decision;
  applicant.isConsultant = decision === "approved";
  applicant.consultantSuspended = false;
  applicant.consultantSuspendedReason = "";
  applicant.consultantProfile = {
    ...applicant.consultantProfile,
    fullName: application.fullName,
    expertiseArea: application.expertiseArea,
    education: application.education,
    experience: application.experience,
    description: application.description,
    documentUrl: application.documentUrl,
    appliedAt: application.createdAt,
    reviewedAt,
    reviewedBy: application.reviewedBy,
    rejectionReason: decision === "approved" ? "" : rejectionReason,
    availability: applicant.consultantProfile?.availability || {
      acceptingRequests: true,
      timezone: "Asia/Jakarta",
      scheduleNote: "",
      weeklySlots: []
    }
  };
  applicant.permissions = deriveUserPermissions({
    role: applicant.role,
    permissions: applicant.permissions,
    isConsultant: applicant.isConsultant,
    consultantStatus: applicant.consultantStatus,
    consultantSuspended: false
  });
  await applicant.save();
  await Notification.create({
    userId: applicant._id,
    category: "Consultation",
    title: decision === "approved" ? "Consultant application approved" : decision === "revision_requested" ? "Consultant application needs revision" : "Consultant application rejected",
    message: decision === "approved" ? `Your consultant application (${application.expertiseArea}) was approved. You now have access to the Consultant Center.` : `Admin feedback on your consultant application: ${rejectionReason}`
  });
  res.json({
    message: `Application ${decision.replace("_", " ")} successfully.`,
    application,
    applicantStatus: {
      role: applicant.role,
      permissions: applicant.permissions,
      consultantStatus: applicant.consultantStatus,
      isConsultant: applicant.isConsultant
    }
  });
}
async function listManagedConsultants(_req, res) {
  const consultants = await User.find({
    $or: [
      { isConsultant: true },
      { consultantStatus: { $in: ["approved", "suspended"] } }
    ]
  }).select(
    "name email username role permissions region organization avatarUrl isActive consultantStatus isConsultant consultantSuspended consultantSuspendedReason consultantProfile averageRating totalRatings completedConsultationsCount createdAt"
  ).sort({ name: 1 }).lean();
  const ids = consultants.map((c) => c._id);
  const activeCountsAgg = await Consultation.aggregate([
    {
      $match: {
        consultantId: { $in: ids },
        status: { $in: ["pending", "accepted", "scheduled", "in_progress", "open", "answered"] }
      }
    },
    { $group: { _id: "$consultantId", count: { $sum: 1 } } }
  ]);
  const activeMap = /* @__PURE__ */ new Map();
  for (const row of activeCountsAgg) {
    activeMap.set(String(row._id), row.count);
  }
  res.json({
    consultants: consultants.map((c) => ({
      id: c._id.toString(),
      name: c.consultantProfile?.fullName || c.name,
      accountName: c.name,
      email: c.email,
      username: c.username,
      role: c.role,
      permissions: c.permissions || [],
      region: c.region,
      organization: c.organization,
      avatarUrl: c.avatarUrl || "",
      isActive: c.isActive,
      consultantStatus: c.consultantStatus,
      isConsultant: c.isConsultant,
      consultantSuspended: Boolean(c.consultantSuspended || c.consultantStatus === "suspended"),
      consultantSuspendedReason: c.consultantSuspendedReason || "",
      expertiseArea: c.consultantProfile?.expertiseArea || "General Agronomy",
      education: c.consultantProfile?.education || "",
      experience: c.consultantProfile?.experience || "",
      averageRating: c.averageRating || 0,
      totalRatings: c.totalRatings || 0,
      completedConsultationsCount: c.completedConsultationsCount || 0,
      activeConsultationsCount: activeMap.get(c._id.toString()) || 0,
      acceptingRequests: c.consultantProfile?.availability?.acceptingRequests ?? true
    }))
  });
}
async function updateConsultantStatusByAdmin(req, res) {
  const { userId } = req.params;
  if (!isValidObjectId(userId)) {
    res.status(400).json({ message: "Invalid consultant user ID." });
    return;
  }
  const action = cleanString(req.body.action, 20).toLowerCase();
  const reason = cleanString(req.body.reason, 400);
  if (action !== "suspend" && action !== "reactivate") {
    res.status(400).json({ message: "Action must be suspend or reactivate." });
    return;
  }
  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({ message: "Consultant account not found." });
    return;
  }
  if (action === "suspend") {
    if (!reason) {
      res.status(400).json({ message: "Please provide a reason for suspending this consultant." });
      return;
    }
    user.isConsultant = false;
    user.consultantSuspended = true;
    user.consultantStatus = "suspended";
    user.consultantSuspendedReason = reason;
  } else {
    user.isConsultant = true;
    user.consultantSuspended = false;
    user.consultantStatus = "approved";
    user.consultantSuspendedReason = "";
  }
  await user.save();
  await Notification.create({
    userId: user._id,
    category: "Consultation",
    title: action === "suspend" ? "Consultant privileges suspended" : "Consultant privileges reactivated",
    message: action === "suspend" ? `An administrator suspended your consultant advisory access: ${reason}` : "An administrator restored your Verified Consultant access in AgriTech."
  });
  res.json({
    message: action === "suspend" ? "Consultant privileges suspended. Primary account role and consultation history preserved." : "Consultant privileges reactivated successfully.",
    consultant: {
      id: user._id.toString(),
      role: user.role,
      permissions: user.permissions,
      consultantStatus: user.consultantStatus,
      isConsultant: user.isConsultant,
      consultantSuspended: user.consultantSuspended,
      consultantSuspendedReason: user.consultantSuspendedReason
    }
  });
}
async function listApprovedConsultants(req, res) {
  const search = cleanString(req.query.search, 100);
  const expertise = cleanString(req.query.expertise, 100);
  const minRating = cleanNumber(req.query.minRating, 0, 5);
  const availableOnly = req.query.availableOnly === "true";
  const filter = {
    role: { $in: ["user", "farmer"] },
    isActive: true,
    consultantStatus: "approved",
    isConsultant: true,
    consultantSuspended: { $ne: true }
  };
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: regex },
      { "consultantProfile.fullName": regex },
      { "consultantProfile.expertiseArea": regex },
      { "consultantProfile.description": regex },
      { "consultantProfile.experience": regex },
      { region: regex }
    ];
  }
  if (expertise && expertise !== "All") {
    filter["consultantProfile.expertiseArea"] = new RegExp(escapeRegex(expertise), "i");
  }
  if (minRating !== null && minRating > 0) {
    filter.averageRating = { $gte: minRating };
  }
  if (availableOnly) {
    filter["consultantProfile.availability.acceptingRequests"] = { $ne: false };
  }
  const consultants = await User.find(filter).select(
    "name username role region organization avatarUrl consultantProfile averageRating totalRatings completedConsultationsCount"
  ).sort({ averageRating: -1, completedConsultationsCount: -1, name: 1 }).lean();
  res.json({
    consultants: consultants.map((c) => ({
      id: c._id.toString(),
      name: c.consultantProfile?.fullName || c.name,
      username: c.username,
      role: c.role,
      region: c.region,
      organization: c.organization,
      avatarUrl: c.avatarUrl || "",
      expertiseArea: c.consultantProfile?.expertiseArea || "General Agronomy",
      education: c.consultantProfile?.education || "",
      experience: c.consultantProfile?.experience || "",
      description: c.consultantProfile?.description || "",
      documentUrl: c.consultantProfile?.documentUrl || "",
      availability: c.consultantProfile?.availability || {
        acceptingRequests: true,
        timezone: "Asia/Jakarta",
        scheduleNote: "",
        weeklySlots: []
      },
      averageRating: Number((c.averageRating || 0).toFixed(2)),
      totalRatings: c.totalRatings || 0,
      completedConsultationsCount: c.completedConsultationsCount || 0
    }))
  });
}
async function getConsultantPublicProfile(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultant ID." });
    return;
  }
  const consultant = await User.findOne({
    _id: id,
    isActive: true,
    isConsultant: true,
    consultantStatus: "approved",
    consultantSuspended: { $ne: true }
  }).select(
    "name username role region organization avatarUrl consultantProfile averageRating totalRatings completedConsultationsCount"
  ).lean();
  if (!consultant) {
    res.status(404).json({ message: "Verified consultant profile not found." });
    return;
  }
  const reviews = await Consultation.find({
    consultantId: consultant._id,
    rating: { $gte: 1, $lte: 5 }
  }).select("requesterName topic category rating review reviewedAt").sort({ reviewedAt: -1 }).limit(10).lean();
  res.json({
    consultant: {
      id: consultant._id.toString(),
      name: consultant.consultantProfile?.fullName || consultant.name,
      username: consultant.username,
      role: consultant.role,
      region: consultant.region,
      organization: consultant.organization,
      avatarUrl: consultant.avatarUrl || "",
      expertiseArea: consultant.consultantProfile?.expertiseArea || "General Agronomy",
      education: consultant.consultantProfile?.education || "",
      experience: consultant.consultantProfile?.experience || "",
      description: consultant.consultantProfile?.description || "",
      documentUrl: consultant.consultantProfile?.documentUrl || "",
      availability: consultant.consultantProfile?.availability || {
        acceptingRequests: true,
        timezone: "Asia/Jakarta",
        scheduleNote: "",
        weeklySlots: []
      },
      averageRating: Number((consultant.averageRating || 0).toFixed(2)),
      totalRatings: consultant.totalRatings || 0,
      completedConsultationsCount: consultant.completedConsultationsCount || 0
    },
    reviews
  });
}
async function updateMyConsultantProfile(req, res) {
  const userDoc = await User.findById(req.user.id);
  if (!userDoc) {
    res.status(404).json({ message: "User not found." });
    return;
  }
  const fullName = cleanString(req.body.fullName, 120);
  const expertiseArea = cleanString(req.body.expertiseArea, 120);
  const education = cleanString(req.body.education, 200);
  const experience = cleanString(req.body.experience, 200);
  const description = cleanString(req.body.description, 1200);
  if (fullName) userDoc.consultantProfile.fullName = fullName;
  if (expertiseArea) userDoc.consultantProfile.expertiseArea = expertiseArea;
  if (education) userDoc.consultantProfile.education = education;
  if (experience) userDoc.consultantProfile.experience = experience;
  if (description) userDoc.consultantProfile.description = description;
  if (req.body.documentUrl !== void 0) {
    const rawDoc = typeof req.body.documentUrl === "string" ? req.body.documentUrl.trim() : "";
    if (!rawDoc) {
      userDoc.consultantProfile.documentUrl = "";
    } else {
      const sanitized = sanitizeDocumentUrl(rawDoc);
      if (!sanitized) {
        res.status(400).json({ message: "Invalid certificate format or URL." });
        return;
      }
      userDoc.consultantProfile.documentUrl = sanitized;
    }
  }
  if (req.body.availability && typeof req.body.availability === "object") {
    const av = req.body.availability;
    if (typeof av.acceptingRequests === "boolean") {
      userDoc.consultantProfile.availability.acceptingRequests = av.acceptingRequests;
    }
    if (typeof av.timezone === "string") {
      userDoc.consultantProfile.availability.timezone = cleanString(av.timezone, 60) || "Asia/Jakarta";
    }
    if (typeof av.scheduleNote === "string") {
      userDoc.consultantProfile.availability.scheduleNote = cleanString(av.scheduleNote, 300);
    }
    if (Array.isArray(av.weeklySlots)) {
      const cleanSlots = av.weeklySlots.filter((s) => Boolean(s && typeof s === "object")).slice(0, 7).map((s) => ({
        day: cleanString(s.day, 20),
        startTime: cleanString(s.startTime, 10) || "09:00",
        endTime: cleanString(s.endTime, 10) || "17:00",
        enabled: Boolean(s.enabled)
      })).filter((s) => s.day);
      if (cleanSlots.length > 0) {
        userDoc.consultantProfile.availability.weeklySlots = cleanSlots;
      }
    }
  }
  await userDoc.save();
  res.json({
    message: "Consultant profile updated successfully.",
    consultantProfile: userDoc.consultantProfile
  });
}
async function getConsultantDashboard(req, res) {
  const consultantId = new mongoose.Types.ObjectId(req.user.id);
  const now = /* @__PURE__ */ new Date();
  const [
    consultantDoc,
    totalRequests,
    pendingRequests,
    activeConsultations,
    completedConsultations,
    recentRequests,
    upcomingSchedules,
    recentReports,
    recentMessages
  ] = await Promise.all([
    User.findById(consultantId).select(
      "name avatarUrl consultantProfile averageRating totalRatings completedConsultationsCount"
    ).lean(),
    Consultation.countDocuments({
      $or: [{ consultantId }, { consultantId: null }],
      requesterId: { $ne: consultantId }
    }),
    Consultation.countDocuments({
      $or: [{ consultantId }, { consultantId: null }],
      requesterId: { $ne: consultantId },
      status: { $in: ["pending", "open"] }
    }),
    Consultation.countDocuments({
      consultantId,
      status: { $in: ["accepted", "scheduled", "in_progress", "answered"] }
    }),
    Consultation.countDocuments({
      consultantId,
      status: { $in: ["completed", "closed"] }
    }),
    Consultation.find({
      $or: [{ consultantId }, { consultantId: null }],
      requesterId: { $ne: consultantId }
    }).sort({ createdAt: -1 }).limit(6).lean(),
    ConsultationSchedule.find({
      consultantId,
      status: { $in: ["scheduled", "reschedule_requested"] },
      startTime: { $gte: new Date(now.getTime() - 2 * 60 * 60 * 1e3) }
    }).sort({ startTime: 1 }).limit(6).lean(),
    ConsultationReport.find({ consultantId }).sort({ createdAt: -1 }).limit(4).lean(),
    ConsultationMessage.find({ senderId: consultantId }).sort({ createdAt: -1 }).limit(4).lean()
  ]);
  const activities = [
    ...recentReports.map((r) => ({
      id: r._id.toString(),
      type: "report",
      title: `Completed report: ${r.issueTitle}`,
      subtitle: `For ${r.requesterName}`,
      timestamp: r.createdAt
    })),
    ...recentMessages.map((m) => ({
      id: m._id.toString(),
      type: "message",
      title: "Sent consultation message",
      subtitle: m.message.slice(0, 80),
      timestamp: m.createdAt
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 6);
  res.json({
    consultant: {
      name: consultantDoc?.consultantProfile?.fullName || consultantDoc?.name || req.user.name,
      expertiseArea: consultantDoc?.consultantProfile?.expertiseArea || "General Agronomy",
      avatarUrl: consultantDoc?.avatarUrl || "",
      acceptingRequests: consultantDoc?.consultantProfile?.availability?.acceptingRequests ?? true
    },
    stats: {
      totalRequests,
      pendingRequests,
      activeConsultations,
      completedConsultations,
      averageRating: Number((consultantDoc?.averageRating || 0).toFixed(2)),
      totalRatings: consultantDoc?.totalRatings || 0
    },
    recentRequests,
    upcomingSchedules,
    recentActivities: activities
  });
}
async function listConsultations(req, res) {
  const scope = cleanString(req.query.scope, 20);
  const statusFilter = cleanString(req.query.status, 30);
  const user = req.user;
  let filter = {};
  if (user.role === "admin" && scope !== "mine") {
    filter = {};
  } else if (user.isConsultant) {
    if (scope === "inbox") {
      filter = {
        $or: [{ consultantId: user.id }, { consultantId: null }],
        requesterId: { $ne: user.id }
      };
    } else if (scope === "mine") {
      filter = { requesterId: user.id };
    } else {
      filter = {
        $or: [
          { requesterId: user.id },
          { consultantId: user.id },
          { consultantId: null }
        ]
      };
    }
  } else {
    filter = { requesterId: user.id };
  }
  if (statusFilter && statusFilter !== "all") {
    if (statusFilter === "pending") {
      filter.status = { $in: ["pending", "open"] };
    } else if (statusFilter === "active") {
      filter.status = { $in: ["accepted", "scheduled", "in_progress", "answered"] };
    } else if (statusFilter === "completed") {
      filter.status = { $in: ["completed", "closed"] };
    } else {
      filter.status = statusFilter;
    }
  }
  const consultations = await Consultation.find(filter).sort({ updatedAt: -1 }).lean();
  res.json({ consultations });
}
async function getConsultationDetail(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const consultation = await Consultation.findById(id).lean();
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  const isRequester = consultation.requesterId.toString() === req.user.id;
  const isAssignedConsultant = consultation.consultantId && consultation.consultantId.toString() === req.user.id;
  const isOpenInboxConsultant = req.user.isConsultant && !consultation.consultantId && !isRequester;
  const isAdmin = req.user.role === "admin";
  if (!isRequester && !isAssignedConsultant && !isOpenInboxConsultant && !isAdmin) {
    res.status(403).json({ message: "You do not have permission to view this consultation." });
    return;
  }
  const [messages, schedule, report] = await Promise.all([
    ConsultationMessage.find({ consultationId: consultation._id }).sort({ createdAt: 1 }).lean(),
    ConsultationSchedule.findOne({ consultationId: consultation._id }).lean(),
    ConsultationReport.findOne({ consultationId: consultation._id }).lean()
  ]);
  res.json({ consultation, messages, schedule, report });
}
async function createConsultation(req, res) {
  const topic = cleanString(req.body.topic, 160);
  const category = cleanString(req.body.category, 60);
  const cropOrFarmContext = cleanString(req.body.cropOrFarmContext, 200);
  const question = cleanString(req.body.question, 2e3);
  const rawConsultantId = cleanString(req.body.consultantId, 40);
  const rawImage = typeof req.body.attachmentImageUrl === "string" ? req.body.attachmentImageUrl.trim() : "";
  const attachmentImageUrl = rawImage ? sanitizeImageUrl(rawImage) : "";
  if (rawImage && !attachmentImageUrl) {
    res.status(400).json({ message: "Invalid attachment image format." });
    return;
  }
  let requestedSchedule = null;
  if (req.body.requestedSchedule) {
    const parsed = new Date(String(req.body.requestedSchedule));
    if (Number.isNaN(parsed.getTime())) {
      res.status(400).json({ message: "Invalid requested consultation schedule date/time." });
      return;
    }
    requestedSchedule = parsed;
  }
  if (topic.length < 3 || question.length < 5) {
    res.status(400).json({
      message: "Please provide a consultation topic (min 3 chars) and question (min 5 chars)."
    });
    return;
  }
  const safeCategory = VALID_CONSULTATION_CATEGORIES.includes(category) ? category : "Crop Cultivation";
  let targetConsultantId = null;
  let targetConsultantName = "Any Verified Consultant";
  if (rawConsultantId) {
    if (!isValidObjectId(rawConsultantId)) {
      res.status(400).json({ message: "Invalid consultant selection." });
      return;
    }
    const consultant = await User.findOne({
      _id: rawConsultantId,
      role: { $in: ["user", "farmer"] },
      isConsultant: true,
      consultantStatus: "approved",
      consultantSuspended: { $ne: true },
      isActive: true
    }).select("name consultantProfile.fullName consultantProfile.availability").lean();
    if (!consultant) {
      res.status(404).json({ message: "Selected verified consultant was not found or unavailable." });
      return;
    }
    if (consultant._id.toString() === req.user.id) {
      res.status(400).json({ message: "You cannot assign a consultation request to yourself." });
      return;
    }
    targetConsultantId = consultant._id.toString();
    targetConsultantName = consultant.consultantProfile?.fullName || consultant.name;
  }
  const consultation = await Consultation.create({
    requesterId: req.user.id,
    requesterName: req.user.name,
    requesterRole: req.user.role,
    requesterAvatarUrl: req.user.avatarUrl || "",
    consultantId: targetConsultantId,
    consultantName: targetConsultantName,
    topic,
    category: safeCategory,
    cropOrFarmContext,
    question,
    attachmentImageUrl,
    requestedSchedule,
    status: "pending"
  });
  if (targetConsultantId) {
    await Notification.create({
      userId: targetConsultantId,
      category: "Consultation",
      title: `New consultation request: ${topic}`,
      message: `${req.user.name} requested agronomic advice in ${safeCategory}.`
    });
  } else {
    const consultants = await User.find({
      role: { $in: ["user", "farmer"] },
      isConsultant: true,
      consultantStatus: "approved",
      consultantSuspended: { $ne: true },
      isActive: true,
      _id: { $ne: req.user.id }
    }).select("_id").lean();
    if (consultants.length > 0) {
      await Notification.insertMany(
        consultants.map((c) => ({
          userId: c._id,
          category: "Consultation",
          title: `Open consultation request: ${topic}`,
          message: `${req.user.name} posted a consultation request in ${safeCategory}.`
        }))
      );
    }
  }
  res.status(201).json({ consultation });
}
async function decideConsultationRequest(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const decision = cleanString(req.body.decision, 20).toLowerCase();
  const rejectionReason = cleanString(req.body.rejectionReason, 500);
  const durationMinutes = cleanNumber(req.body.durationMinutes ?? 45, 15, 240) ?? 45;
  const timezone = cleanString(req.body.timezone, 60) || "Asia/Jakarta";
  if (decision !== "accept" && decision !== "reject") {
    res.status(400).json({ message: "Decision must be accept or reject." });
    return;
  }
  const consultation = await Consultation.findById(id);
  if (!consultation) {
    res.status(404).json({ message: "Consultation request not found." });
    return;
  }
  if (consultation.requesterId.toString() === req.user.id) {
    res.status(403).json({ message: "You cannot accept or reject your own consultation request." });
    return;
  }
  if (req.user.role !== "admin" && consultation.consultantId && consultation.consultantId.toString() !== req.user.id) {
    res.status(403).json({ message: "This consultation request belongs to another consultant." });
    return;
  }
  if (consultation.status !== "pending" && consultation.status !== "open") {
    res.status(400).json({
      message: `Cannot ${decision} a consultation that is currently ${consultation.status}.`
    });
    return;
  }
  if (decision === "reject") {
    if (!rejectionReason) {
      res.status(400).json({ message: "A rejection reason is required when declining a request." });
      return;
    }
    consultation.status = "rejected";
    consultation.rejectionReason = rejectionReason;
    if (!consultation.consultantId && req.user.isConsultant) {
      consultation.consultantId = req.user.id;
      consultation.consultantName = req.user.name;
    }
    await consultation.save();
    await Notification.create({
      userId: consultation.requesterId,
      category: "Consultation",
      title: `Consultation request declined: ${consultation.topic}`,
      message: `${req.user.name} declined the request: ${rejectionReason}`
    });
    res.json({ message: "Consultation request declined.", consultation });
    return;
  }
  const consultantId = consultation.consultantId ? consultation.consultantId.toString() : req.user.id;
  const consultantName = consultation.consultantId ? consultation.consultantName : req.user.name;
  let startTime;
  if (req.body.scheduledAt) {
    const parsed = new Date(String(req.body.scheduledAt));
    if (Number.isNaN(parsed.getTime())) {
      res.status(400).json({ message: "Invalid scheduled date/time." });
      return;
    }
    startTime = parsed;
  } else if (consultation.requestedSchedule) {
    startTime = new Date(consultation.requestedSchedule);
  } else {
    startTime = new Date(Date.now() + 2 * 60 * 60 * 1e3);
  }
  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1e3);
  const conflict = await ConsultationSchedule.findOne({
    consultantId,
    consultationId: { $ne: consultation._id },
    status: "scheduled",
    startTime: { $lt: endTime },
    endTime: { $gt: startTime }
  }).lean();
  if (conflict) {
    res.status(409).json({
      message: `Schedule conflict with "${conflict.title}". Please pick another time slot.`
    });
    return;
  }
  consultation.consultantId = consultantId;
  consultation.consultantName = consultantName;
  consultation.scheduledAt = startTime;
  consultation.durationMinutes = durationMinutes;
  consultation.status = "scheduled";
  consultation.rejectionReason = "";
  await consultation.save();
  const schedule = await ConsultationSchedule.findOneAndUpdate(
    { consultationId: consultation._id },
    {
      $set: {
        consultantId,
        requesterId: consultation.requesterId,
        consultantName,
        requesterName: consultation.requesterName,
        title: consultation.topic,
        category: consultation.category,
        startTime,
        endTime,
        timezone,
        status: "scheduled",
        rescheduleNote: ""
      }
    },
    { upsert: true, new: true }
  ).lean();
  const formattedTime = `${String(startTime.getDate()).padStart(2, "0")}-${String(startTime.getMonth() + 1).padStart(2, "0")}-${startTime.getFullYear()} ${String(startTime.getHours()).padStart(2, "0")}.${String(startTime.getMinutes()).padStart(2, "0")}`;
  await Notification.create({
    userId: consultation.requesterId,
    category: "Consultation",
    title: `Consultation accepted: ${consultation.topic}`,
    message: `${consultantName} accepted your consultation for ${formattedTime}.`
  });
  res.json({
    message: "Consultation request accepted and scheduled.",
    consultation,
    schedule
  });
}
async function startConsultationSession(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const consultation = await Consultation.findById(id);
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  if (req.user.role !== "admin" && (!consultation.consultantId || consultation.consultantId.toString() !== req.user.id)) {
    res.status(403).json({ message: "Only the assigned consultant can start this session." });
    return;
  }
  if (consultation.status !== "accepted" && consultation.status !== "scheduled" && consultation.status !== "in_progress") {
    res.status(400).json({
      message: `Consultation cannot transition to in_progress from ${consultation.status}.`
    });
    return;
  }
  consultation.status = "in_progress";
  await consultation.save();
  await Notification.create({
    userId: consultation.requesterId,
    category: "Consultation",
    title: `Consultation session started: ${consultation.topic}`,
    message: `${consultation.consultantName} started your active consultation session.`
  });
  res.json({ consultation });
}
async function listConsultationMessages(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const consultation = await Consultation.findById(id).lean();
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  const isRequester = consultation.requesterId.toString() === req.user.id;
  const isAssignedConsultant = consultation.consultantId && consultation.consultantId.toString() === req.user.id;
  const isAdmin = req.user.role === "admin";
  if (!isRequester && !isAssignedConsultant && !isAdmin) {
    res.status(403).json({ message: "Access forbidden for this consultation thread." });
    return;
  }
  const messages = await ConsultationMessage.find({ consultationId: consultation._id }).sort({ createdAt: 1 }).lean();
  res.json({ messages });
}
async function sendConsultationMessage(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const message = cleanString(req.body.message, 2e3);
  const recommendations = cleanString(req.body.recommendations, 1e3);
  const rawImg = typeof req.body.imageUrl === "string" ? req.body.imageUrl.trim() : "";
  const imageUrl = rawImg ? sanitizeImageUrl(rawImg) : "";
  if (rawImg && !imageUrl) {
    res.status(400).json({ message: "Invalid image attachment." });
    return;
  }
  if (message.length < 1 && !imageUrl) {
    res.status(400).json({ message: "Please enter a message or attach an image." });
    return;
  }
  const consultation = await Consultation.findById(id);
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  if (consultation.status === "rejected" || consultation.status === "cancelled" || consultation.status === "closed") {
    res.status(400).json({
      message: `Cannot send messages to a ${consultation.status} consultation.`
    });
    return;
  }
  const isRequester = consultation.requesterId.toString() === req.user.id;
  const isVerifiedConsultant = req.user.isConsultant && req.user.consultantStatus === "approved" && !req.user.consultantSuspended;
  const isAdmin = req.user.role === "admin";
  if (!isRequester && !isVerifiedConsultant && !isAdmin) {
    res.status(403).json({
      message: "Only verified consultants, administrators, or the requester may send messages."
    });
    return;
  }
  if (!isRequester && !isAdmin && consultation.consultantId && consultation.consultantId.toString() !== req.user.id) {
    res.status(403).json({
      message: "This consultation is assigned to another verified consultant."
    });
    return;
  }
  const senderIsConsultant = isVerifiedConsultant && !isRequester;
  const createdMsg = await ConsultationMessage.create({
    consultationId: consultation._id,
    senderId: req.user.id,
    senderName: req.user.name,
    senderRole: req.user.role,
    senderIsConsultant,
    message: message || "[Image attachment]",
    imageUrl,
    recommendations: senderIsConsultant || isAdmin ? recommendations : ""
  });
  consultation.responses.push({
    responderId: req.user.id,
    responderName: req.user.name,
    responderRole: req.user.role,
    responderIsConsultant: senderIsConsultant,
    message: message || "[Image attachment]",
    recommendations: senderIsConsultant || isAdmin ? recommendations : "",
    createdAt: /* @__PURE__ */ new Date()
  });
  if (senderIsConsultant || isAdmin) {
    if (consultation.status === "pending" || consultation.status === "open" || consultation.status === "accepted" || consultation.status === "scheduled") {
      consultation.status = "in_progress";
    }
    if (!consultation.consultantId && isVerifiedConsultant) {
      consultation.consultantId = req.user.id;
      consultation.consultantName = req.user.name;
    }
    if (!isRequester) {
      await Notification.create({
        userId: consultation.requesterId,
        category: "Consultation",
        title: `New consultant message: ${consultation.topic}`,
        message: `${req.user.name} replied in your consultation session.`
      });
    }
  } else if (consultation.consultantId) {
    await Notification.create({
      userId: consultation.consultantId,
      category: "Consultation",
      title: `New message on: ${consultation.topic}`,
      message: `${req.user.name} sent a message in your consultation session.`
    });
  }
  await consultation.save();
  res.status(201).json({ message: createdMsg, consultation });
}
async function respondToConsultation(req, res) {
  await sendConsultationMessage(req, res);
}
async function closeConsultation(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const consultation = await Consultation.findById(id);
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  const isRequester = consultation.requesterId.toString() === req.user.id;
  const isAssignedConsultant = req.user.isConsultant && (!consultation.consultantId || consultation.consultantId.toString() === req.user.id);
  const isAdmin = req.user.role === "admin";
  if (!isRequester && !isAssignedConsultant && !isAdmin) {
    res.status(403).json({ message: "You do not have permission to close this consultation." });
    return;
  }
  if (consultation.status === "pending" || consultation.status === "scheduled") {
    consultation.status = isRequester ? "cancelled" : "closed";
    await ConsultationSchedule.updateOne(
      { consultationId: consultation._id },
      { $set: { status: "cancelled" } }
    );
  } else {
    consultation.status = "completed";
    consultation.completedAt = consultation.completedAt || /* @__PURE__ */ new Date();
    await ConsultationSchedule.updateOne(
      { consultationId: consultation._id },
      { $set: { status: "completed" } }
    );
  }
  await consultation.save();
  if (consultation.consultantId) {
    await recalculateConsultantRating(consultation.consultantId);
  }
  res.json({ consultation });
}
async function listSchedules(req, res) {
  const scope = cleanString(req.query.scope, 20);
  const filter = {};
  if (req.user.role === "admin" && scope !== "mine") {
  } else if (req.user.isConsultant && scope !== "mine") {
    filter.consultantId = req.user.id;
  } else {
    filter.requesterId = req.user.id;
  }
  const schedules = await ConsultationSchedule.find(filter).sort({ startTime: 1 }).lean();
  res.json({ schedules });
}
async function updateSchedule(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid schedule ID." });
    return;
  }
  const schedule = await ConsultationSchedule.findById(id);
  if (!schedule) {
    res.status(404).json({ message: "Schedule entry not found." });
    return;
  }
  const isConsultantOwner = schedule.consultantId.toString() === req.user.id;
  const isRequester = schedule.requesterId.toString() === req.user.id;
  const isAdmin = req.user.role === "admin";
  if (!isConsultantOwner && !isRequester && !isAdmin) {
    res.status(403).json({ message: "Access forbidden for this schedule item." });
    return;
  }
  const nextStartRaw = req.body.startTime ? new Date(String(req.body.startTime)) : null;
  if (nextStartRaw && Number.isNaN(nextStartRaw.getTime())) {
    res.status(400).json({ message: "Invalid schedule date/time." });
    return;
  }
  const durationMinutes = cleanNumber(req.body.durationMinutes ?? 45, 15, 240) ?? 45;
  const rescheduleNote = cleanString(req.body.rescheduleNote, 400);
  if (isRequester && !isConsultantOwner && !isAdmin) {
    if (!nextStartRaw) {
      res.status(400).json({ message: "Please propose a new schedule time." });
      return;
    }
    schedule.status = "reschedule_requested";
    schedule.rescheduleRequestedAt = nextStartRaw;
    schedule.rescheduleNote = rescheduleNote;
    await schedule.save();
    const formattedNext = `${String(nextStartRaw.getDate()).padStart(2, "0")}-${String(
      nextStartRaw.getMonth() + 1
    ).padStart(2, "0")}-${nextStartRaw.getFullYear()} ${String(
      nextStartRaw.getHours()
    ).padStart(2, "0")}.${String(nextStartRaw.getMinutes()).padStart(2, "0")}`;
    await Notification.create({
      userId: schedule.consultantId,
      category: "Consultation",
      title: `Reschedule requested: ${schedule.title}`,
      message: `${schedule.requesterName} requested moving the session to ${formattedNext}.`
    });
    res.json({ schedule });
    return;
  }
  if (nextStartRaw) {
    const nextEnd = new Date(nextStartRaw.getTime() + durationMinutes * 60 * 1e3);
    const conflict = await ConsultationSchedule.findOne({
      consultantId: schedule.consultantId,
      _id: { $ne: schedule._id },
      status: "scheduled",
      startTime: { $lt: nextEnd },
      endTime: { $gt: nextStartRaw }
    }).lean();
    if (conflict) {
      res.status(409).json({
        message: `Schedule conflict with "${conflict.title}". Please choose a non-overlapping slot.`
      });
      return;
    }
    schedule.startTime = nextStartRaw;
    schedule.endTime = nextEnd;
    schedule.status = "scheduled";
    schedule.rescheduleRequestedAt = null;
    if (rescheduleNote) schedule.rescheduleNote = rescheduleNote;
    if (req.body.timezone) schedule.timezone = cleanString(req.body.timezone, 60) || schedule.timezone;
    await Consultation.updateOne(
      { _id: schedule.consultationId },
      { $set: { scheduledAt: nextStartRaw, durationMinutes, status: "scheduled" } }
    );
    const formattedNext = `${String(nextStartRaw.getDate()).padStart(2, "0")}-${String(
      nextStartRaw.getMonth() + 1
    ).padStart(2, "0")}-${nextStartRaw.getFullYear()} ${String(
      nextStartRaw.getHours()
    ).padStart(2, "0")}.${String(nextStartRaw.getMinutes()).padStart(2, "0")}`;
    await Notification.create({
      userId: schedule.requesterId,
      category: "Consultation",
      title: `Session rescheduled: ${schedule.title}`,
      message: `${schedule.consultantName} updated your consultation time to ${formattedNext}.`
    });
  }
  await schedule.save();
  res.json({ schedule });
}
async function submitConsultationReport(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const consultation = await Consultation.findById(id);
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  if (req.user.role !== "admin" && (!consultation.consultantId || consultation.consultantId.toString() !== req.user.id)) {
    res.status(403).json({
      message: "Only the assigned verified consultant can submit a consultation report."
    });
    return;
  }
  const consultationSummary = cleanString(req.body.consultationSummary, 2e3);
  const identifiedProblem = cleanString(req.body.identifiedProblem, 1500);
  const analysis = cleanString(req.body.analysis, 2e3);
  const recommendations = cleanString(req.body.recommendations, 2e3);
  const suggestedTreatment = cleanString(req.body.suggestedTreatment, 1500);
  const followUpAdvice = cleanString(req.body.followUpAdvice, 1500);
  if (!consultationSummary || !identifiedProblem || !analysis || !recommendations) {
    res.status(400).json({
      message: "Consultation summary, identified problem, agronomic analysis, and recommendations are required."
    });
    return;
  }
  const report = await ConsultationReport.findOneAndUpdate(
    { consultationId: consultation._id },
    {
      $set: {
        consultantId: consultation.consultantId || req.user.id,
        consultantName: consultation.consultantName || req.user.name,
        requesterId: consultation.requesterId,
        requesterName: consultation.requesterName,
        issueTitle: consultation.topic,
        category: consultation.category,
        consultationSummary,
        identifiedProblem,
        analysis,
        recommendations,
        suggestedTreatment,
        followUpAdvice
      }
    },
    { upsert: true, new: true }
  ).lean();
  consultation.status = "completed";
  consultation.hasReport = true;
  consultation.completedAt = /* @__PURE__ */ new Date();
  await consultation.save();
  await ConsultationSchedule.updateOne(
    { consultationId: consultation._id },
    { $set: { status: "completed" } }
  );
  if (consultation.consultantId) {
    await recalculateConsultantRating(consultation.consultantId);
  }
  await Notification.create({
    userId: consultation.requesterId,
    category: "Consultation",
    title: `Consultation report ready: ${consultation.topic}`,
    message: `${consultation.consultantName} completed your consultation and submitted an advisory report. You may now review and rate the session.`
  });
  res.status(201).json({ report, consultation });
}
async function listConsultationReports(req, res) {
  const scope = cleanString(req.query.scope, 20);
  let filter = {};
  if (req.user.role === "admin" && scope !== "mine") {
    filter = {};
  } else if (req.user.isConsultant && scope !== "mine") {
    filter = { consultantId: req.user.id };
  } else {
    filter = { requesterId: req.user.id };
  }
  const reports = await ConsultationReport.find(filter).populate("consultationId", "requestCode status rating review scheduledAt").sort({ createdAt: -1 }).lean();
  res.json({ reports });
}
async function rateConsultation(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid consultation ID." });
    return;
  }
  const rating = cleanNumber(req.body.rating, 1, 5);
  const review = cleanString(req.body.review, 800);
  if (rating === null) {
    res.status(400).json({ message: "Rating must be between 1 and 5." });
    return;
  }
  const consultation = await Consultation.findById(id);
  if (!consultation) {
    res.status(404).json({ message: "Consultation not found." });
    return;
  }
  if (consultation.requesterId.toString() !== req.user.id) {
    res.status(403).json({
      message: "Only the consultation requester can submit a rating and review."
    });
    return;
  }
  if (consultation.status !== "completed" && consultation.status !== "closed" && consultation.status !== "answered") {
    res.status(400).json({
      message: "Ratings can only be submitted after the consultation is completed."
    });
    return;
  }
  consultation.rating = Math.round(rating);
  consultation.review = review;
  consultation.reviewedAt = /* @__PURE__ */ new Date();
  await consultation.save();
  if (consultation.consultantId) {
    await recalculateConsultantRating(consultation.consultantId);
    await Notification.create({
      userId: consultation.consultantId,
      category: "Consultation",
      title: `New ${consultation.rating}★ review received`,
      message: `${req.user.name} rated "${consultation.topic}" ${consultation.rating}/5.`
    });
  }
  res.json({ consultation });
}
export {
  applyForConsultant,
  closeConsultation,
  createConsultation,
  decideConsultationRequest,
  getConsultantDashboard,
  getConsultantPublicProfile,
  getConsultationDetail,
  getMyConsultantApplication,
  listApprovedConsultants,
  listConsultantApplications,
  listConsultationMessages,
  listConsultationReports,
  listConsultations,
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
};
