import { formatIndonesiaRegionLabel } from "../models/commonAddress.js";
import { FarmerApplication } from "../models/FarmerApplication.js";
import { Notification } from "../models/Notification.js";
import { deriveUserPermissions, User } from "../models/User.js";
import { resolveIndonesiaRegion } from "../services/indonesiaRegions.js";
import { cleanString, isValidObjectId, sanitizeDocumentUrl } from "../utils/sanitize.js";
async function applyForFarmer(req, res) {
  const userId = req.user.id;
  const userDoc = await User.findById(userId);
  if (!userDoc) {
    res.status(404).json({ message: "User account not found." });
    return;
  }
  if (userDoc.role === "farmer") {
    res.status(409).json({ message: "Your account already holds Farmer privileges." });
    return;
  }
  if (userDoc.role !== "user") {
    res.status(403).json({ message: "Only User accounts can submit a Become a Farmer application." });
    return;
  }
  if (userDoc.farmerStatus === "pending") {
    res.status(409).json({
      message: "Your farmer application is already pending administrator verification."
    });
    return;
  }
  const fullName = cleanString(req.body.fullName || userDoc.name, 120);
  const rawLoc = req.body.regionLocation && typeof req.body.regionLocation === "object" ? req.body.regionLocation : null;
  let resolvedLoc;
  if (rawLoc && cleanString(rawLoc.provinceCode, 10)) {
    const resolved = await resolveIndonesiaRegion({
      provinceCode: cleanString(rawLoc.provinceCode, 10),
      regencyCode: cleanString(rawLoc.regencyCode, 15),
      districtCode: cleanString(rawLoc.districtCode, 20),
      villageCode: cleanString(rawLoc.villageCode, 25)
    });
    if (resolved) {
      resolvedLoc = {
        country: "Indonesia",
        provinceCode: resolved.provinceCode,
        provinceName: resolved.provinceName,
        regencyCode: resolved.regencyCode,
        regencyName: resolved.regencyName,
        districtCode: resolved.districtCode,
        districtName: resolved.districtName,
        villageCode: resolved.villageCode,
        villageName: resolved.villageName,
        postalCode: cleanString(rawLoc.postalCode, 10),
        detailAddress: cleanString(rawLoc.detailAddress, 250)
      };
    }
  }
  const farmName = cleanString(req.body.farmName, 140);
  const farmLocation = (resolvedLoc ? formatIndonesiaRegionLabel(resolvedLoc) : "") || cleanString(req.body.farmLocation, 220);
  const agriculturalBusinessType = cleanString(req.body.agriculturalBusinessType, 120);
  const landArea = cleanString(req.body.landArea, 80);
  const businessDescription = cleanString(req.body.businessDescription, 1500);
  const rawDocs = typeof req.body.supportingDocuments === "string" ? req.body.supportingDocuments.trim() : "";
  const supportingDocuments = rawDocs ? sanitizeDocumentUrl(rawDocs) : "";
  if (rawDocs && !supportingDocuments) {
    res.status(400).json({
      message: "Supporting document must be a valid URL or PDF/PNG/JPEG/WEBP file."
    });
    return;
  }
  if (!fullName || !farmName || !farmLocation || !agriculturalBusinessType || !landArea || businessDescription.length < 15) {
    res.status(400).json({
      message: "Full name, farm name, Indonesian location, business type, land area, and a detailed description (min 15 chars) are required."
    });
    return;
  }
  const appliedAt = /* @__PURE__ */ new Date();
  const application = await FarmerApplication.create({
    userId: userDoc._id,
    fullName,
    farmName,
    farmLocation,
    regionLocation: resolvedLoc,
    agriculturalBusinessType,
    landArea,
    businessDescription,
    supportingDocuments,
    status: "pending",
    rejectionReason: "",
    statusHistory: [
      {
        status: "pending",
        note: "Farmer application submitted for administrator verification.",
        changedAt: appliedAt,
        changedByName: fullName
      }
    ]
  });
  userDoc.farmerStatus = "pending";
  await userDoc.save();
  const admins = await User.find({ role: "admin", isActive: true }).select("_id").lean();
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        userId: admin._id,
        category: "System",
        title: `New Farmer application from ${fullName}`,
        message: `${fullName} applied to become a Farmer (${farmName}, ${farmLocation}).`
      }))
    );
  }
  res.status(201).json({
    message: "Farmer application submitted and awaiting administrator review.",
    application,
    farmerStatus: userDoc.farmerStatus
  });
}
async function getMyFarmerApplication(req, res) {
  const userDoc = await User.findById(req.user.id).select("role farmerStatus").lean();
  if (!userDoc) {
    res.status(404).json({ message: "User account not found." });
    return;
  }
  const applications = await FarmerApplication.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({
    role: userDoc.role,
    farmerStatus: userDoc.farmerStatus || (userDoc.role === "farmer" ? "approved" : "not_applied"),
    applications
  });
}
async function listFarmerApplications(req, res) {
  const statusFilter = cleanString(req.query.status, 30);
  const filter = {};
  if (statusFilter === "pending" || statusFilter === "approved" || statusFilter === "rejected" || statusFilter === "revision_requested") {
    filter.status = statusFilter;
  }
  const applications = await FarmerApplication.find(filter).populate("userId", "name email username region organization isActive role isConsultant").populate("reviewedBy", "name username").sort({ createdAt: -1 }).lean();
  res.json({ applications });
}
async function reviewFarmerApplication(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid farmer application ID." });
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
      message: "A clear reason or revision note is required when rejecting or requesting revision."
    });
    return;
  }
  const application = await FarmerApplication.findById(id);
  if (!application) {
    res.status(404).json({ message: "Farmer application not found." });
    return;
  }
  const applicant = await User.findById(application.userId);
  if (!applicant) {
    res.status(404).json({ message: "Applicant account no longer exists." });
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
      note: decision === "approved" ? "Farmer verification approved by administrator." : rejectionReason,
      changedAt: reviewedAt,
      changedByName: req.user.name || "Administrator"
    }
  ];
  await application.save();
  applicant.farmerStatus = decision;
  if (decision === "approved") {
    applicant.role = "farmer";
    if (!applicant.organization || applicant.organization === "AgriTech Member") {
      applicant.organization = application.farmName;
    }
    if (application.regionLocation?.provinceCode) {
      applicant.regionLocation = application.regionLocation;
      applicant.region = formatIndonesiaRegionLabel(application.regionLocation) || application.farmLocation;
    }
    applicant.permissions = deriveUserPermissions({
      role: "farmer",
      permissions: applicant.permissions,
      isConsultant: applicant.isConsultant,
      consultantStatus: applicant.consultantStatus,
      consultantSuspended: applicant.consultantSuspended
    });
  }
  await applicant.save();
  await Notification.create({
    userId: applicant._id,
    category: "System",
    title: decision === "approved" ? "Become a Farmer application approved" : decision === "revision_requested" ? "Farmer application requires revision" : "Farmer application rejected",
    message: decision === "approved" ? `Congratulations! "${application.farmName}" was verified. Your account now has Farmer access (and retains any existing consultant privileges).` : `Admin feedback for "${application.farmName}": ${rejectionReason}`
  });
  res.json({
    message: `Farmer application ${decision.replace("_", " ")} successfully.`,
    application,
    applicantStatus: {
      role: applicant.role,
      permissions: applicant.permissions,
      farmerStatus: applicant.farmerStatus
    }
  });
}
export {
  applyForFarmer,
  getMyFarmerApplication,
  listFarmerApplications,
  reviewFarmerApplication
};
