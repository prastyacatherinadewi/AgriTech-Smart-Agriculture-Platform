import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { getDatabaseMode } from "../config/db.js";
import { env } from "../config/env.js";
import { clearAuthCookie, setAuthCookie, signAuthToken } from "../middleware/auth.js";
import {
  formatIndonesiaRegionLabel
} from "../models/commonAddress.js";
import {
  deriveUserPermissions,
  normalizeUserRole,
  User
} from "../models/User.js";
import { resolveIndonesiaRegion } from "../services/indonesiaRegions.js";
import { cleanString, isValidObjectId, sanitizeImageUrl } from "../utils/sanitize.js";
function ensureDbConnected(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: "Database connection is not active. Please check your MongoDB Atlas connection and try again.",
      code: "DB_UNAVAILABLE"
    });
    return false;
  }
  return true;
}
function serializeUser(user) {
  const normalizedRole = normalizeUserRole(user.role) || "user";
  const consultantStatus = user.consultantStatus || "not_applied";
  const consultantSuspended = Boolean(
    user.consultantSuspended || consultantStatus === "suspended"
  );
  const isConsultant = Boolean(
    user.isConsultant && consultantStatus === "approved" && !consultantSuspended
  );
  const permissions = deriveUserPermissions({
    role: normalizedRole,
    permissions: user.permissions,
    isConsultant,
    consultantStatus,
    consultantSuspended
  });
  const farmerStatus = user.farmerStatus || (normalizedRole === "farmer" ? "approved" : "not_applied");
  const lang = user.preferences?.language === "id" ? "id" : "en";
  const regionLocation = {
    country: "Indonesia",
    provinceCode: user.regionLocation?.provinceCode || "",
    provinceName: user.regionLocation?.provinceName || "",
    regencyCode: user.regionLocation?.regencyCode || "",
    regencyName: user.regionLocation?.regencyName || "",
    districtCode: user.regionLocation?.districtCode || "",
    districtName: user.regionLocation?.districtName || "",
    villageCode: user.regionLocation?.villageCode || "",
    villageName: user.regionLocation?.villageName || "",
    postalCode: user.regionLocation?.postalCode || "",
    detailAddress: user.regionLocation?.detailAddress || ""
  };
  const derivedRegion = formatIndonesiaRegionLabel(regionLocation) || (user.region && user.region !== "Salinas Valley" ? user.region : "Kota Bandung, Jawa Barat");
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    username: user.username || user.email.split("@")[0],
    role: normalizedRole,
    permissions,
    phone: user.phone || "",
    region: derivedRegion,
    regionLocation,
    savedAddresses: Array.isArray(user.savedAddresses) ? user.savedAddresses : [],
    organization: user.organization || (normalizedRole === "farmer" ? "Independent Grower" : "AgriTech Member"),
    avatarUrl: user.avatarUrl || "",
    isActive: user.isActive ?? true,
    farmerStatus,
    consultantStatus,
    isConsultant,
    consultantSuspended,
    consultantSuspendedReason: user.consultantSuspendedReason || "",
    averageRating: Number((user.averageRating || 0).toFixed(2)),
    totalRatings: user.totalRatings || 0,
    completedConsultationsCount: user.completedConsultationsCount || 0,
    consultantProfile: {
      fullName: user.consultantProfile?.fullName || "",
      expertiseArea: user.consultantProfile?.expertiseArea || "",
      education: user.consultantProfile?.education || "",
      experience: user.consultantProfile?.experience || "",
      description: user.consultantProfile?.description || "",
      documentUrl: user.consultantProfile?.documentUrl || "",
      appliedAt: user.consultantProfile?.appliedAt || null,
      reviewedAt: user.consultantProfile?.reviewedAt || null,
      rejectionReason: user.consultantProfile?.rejectionReason || "",
      availability: user.consultantProfile?.availability || {
        acceptingRequests: true,
        timezone: "Asia/Jakarta",
        scheduleNote: "",
        weeklySlots: []
      }
    },
    preferences: {
      emailAlerts: user.preferences?.emailAlerts ?? true,
      weatherAlerts: user.preferences?.weatherAlerts ?? true,
      orderAlerts: user.preferences?.orderAlerts ?? true,
      language: lang
    },
    lastLoginAt: user.lastLoginAt || null,
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null
  };
}
async function register(req, res) {
  if (!ensureDbConnected(res)) return;
  const name = cleanString(req.body.name, 100);
  const email = cleanString(req.body.email, 160).toLowerCase();
  const username = cleanString(req.body.username, 40).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const confirmPassword = typeof req.body.confirmPassword === "string" ? req.body.confirmPassword : "";
  const rawRegionLoc = req.body.regionLocation && typeof req.body.regionLocation === "object" ? req.body.regionLocation : null;
  let resolvedRegionLoc = {
    country: "Indonesia",
    provinceCode: "32",
    provinceName: "Jawa Barat",
    regencyCode: "32.73",
    regencyName: "Kota Bandung",
    districtCode: "",
    districtName: "",
    villageCode: "",
    villageName: "",
    postalCode: "",
    detailAddress: ""
  };
  if (rawRegionLoc && cleanString(rawRegionLoc.provinceCode, 10)) {
    const resolved = await resolveIndonesiaRegion({
      provinceCode: cleanString(rawRegionLoc.provinceCode, 10),
      regencyCode: cleanString(rawRegionLoc.regencyCode, 15),
      districtCode: cleanString(rawRegionLoc.districtCode, 20),
      villageCode: cleanString(rawRegionLoc.villageCode, 25)
    });
    if (resolved) {
      resolvedRegionLoc = {
        country: "Indonesia",
        provinceCode: resolved.provinceCode,
        provinceName: resolved.provinceName,
        regencyCode: resolved.regencyCode,
        regencyName: resolved.regencyName,
        districtCode: resolved.districtCode,
        districtName: resolved.districtName,
        villageCode: resolved.villageCode,
        villageName: resolved.villageName,
        postalCode: cleanString(rawRegionLoc.postalCode, 10),
        detailAddress: cleanString(rawRegionLoc.detailAddress, 250)
      };
    }
  }
  const region = formatIndonesiaRegionLabel(resolvedRegionLoc) || cleanString(req.body.region, 140) || "Kota Bandung, Jawa Barat";
  const phone = cleanString(req.body.phone, 30);
  const organization = cleanString(req.body.organization, 120) || "AgriTech Member";
  const language = req.body.language === "id" ? "id" : "en";
  const assignedRole = "user";
  if (!name || name.length < 2) {
    res.status(400).json({ success: false, message: "Full name must be at least 2 characters." });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ success: false, message: "Please enter a valid email address." });
    return;
  }
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    res.status(400).json({
      success: false,
      message: "Username must be 3–40 characters and contain only letters, numbers, dots, hyphens, or underscores."
    });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({
      success: false,
      message: "Password and confirmation password do not match."
    });
    return;
  }
  const existing = await User.findOne({ $or: [{ email }, { username }] }).lean();
  if (existing) {
    const conflictField = existing.email === email ? "email address" : "username";
    res.status(409).json({
      success: false,
      message: `An account with this ${conflictField} already exists.`
    });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    username,
    password: passwordHash,
    role: assignedRole,
    permissions: ["buyer"],
    phone,
    region,
    regionLocation: resolvedRegionLoc,
    organization,
    farmerStatus: "not_applied",
    consultantStatus: "not_applied",
    isConsultant: false,
    consultantSuspended: false,
    preferences: {
      emailAlerts: true,
      weatherAlerts: true,
      orderAlerts: true,
      language
    },
    lastLoginAt: /* @__PURE__ */ new Date()
  });
  const token = signAuthToken(user._id.toString(), assignedRole);
  const serialized = serializeUser(user);
  setAuthCookie(req, res, token);
  res.status(201).json({
    success: true,
    message: "Account registered successfully.",
    token,
    user: serialized,
    data: {
      user: serialized,
      token
    }
  });
}
async function login(req, res) {
  if (!ensureDbConnected(res)) return;
  const rawIdentifier = cleanString(req.body.identifier, 160) || cleanString(req.body.email, 160) || cleanString(req.body.username, 160);
  const identifier = rawIdentifier.toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!identifier || !password) {
    res.status(400).json({
      success: false,
      message: "Email or username and password are required."
    });
    return;
  }
  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }]
  }).select("+password");
  if (!user) {
    res.status(401).json({
      success: false,
      message: "No account found with that email or username.",
      code: "ACCOUNT_NOT_FOUND"
    });
    return;
  }
  if (user.isActive === false) {
    res.status(403).json({
      success: false,
      message: "This account has been deactivated by an administrator.",
      code: "ACCOUNT_INACTIVE"
    });
    return;
  }
  const rawDoc = user;
  const storedPasswordHash = user.password || rawDoc.passwordHash || "";
  if (!storedPasswordHash) {
    res.status(401).json({
      success: false,
      message: "This account does not have a valid password configured. Please contact an administrator.",
      code: "PASSWORD_UNAVAILABLE"
    });
    return;
  }
  const valid = await bcrypt.compare(password, storedPasswordHash);
  if (!valid) {
    res.status(401).json({
      success: false,
      message: "Incorrect password. Please check your password and try again.",
      code: "INVALID_PASSWORD"
    });
    return;
  }
  const normalizedRole = normalizeUserRole(rawDoc.role);
  if (!normalizedRole) {
    res.status(403).json({
      success: false,
      message: "Your account role is invalid or missing. Please contact an administrator.",
      code: "INVALID_ROLE"
    });
    return;
  }
  const consultantStatus = user.consultantStatus || "not_applied";
  const consultantSuspended = Boolean(
    user.consultantSuspended || consultantStatus === "suspended"
  );
  const isConsultant = Boolean(
    user.isConsultant && consultantStatus === "approved" && !consultantSuspended
  );
  const derivedPermissions = deriveUserPermissions({
    role: normalizedRole,
    permissions: user.permissions,
    isConsultant,
    consultantStatus,
    consultantSuspended
  });
  const updateSet = {
    lastLoginAt: /* @__PURE__ */ new Date(),
    role: normalizedRole,
    permissions: derivedPermissions
  };
  if (!user.username) {
    const baseUsername = user.email.split("@")[0].replace(/[^a-z0-9._-]/gi, "").toLowerCase() || "user";
    updateSet.username = `${baseUsername}_${user._id.toString().slice(-4)}`;
    user.username = String(updateSet.username);
  }
  if (!user.password && rawDoc.passwordHash) {
    updateSet.password = rawDoc.passwordHash;
  }
  await User.updateOne({ _id: user._id }, { $set: updateSet });
  user.role = normalizedRole;
  user.permissions = derivedPermissions;
  user.lastLoginAt = updateSet.lastLoginAt;
  const token = signAuthToken(user._id.toString(), normalizedRole);
  const serialized = serializeUser(user);
  setAuthCookie(req, res, token);
  res.json({
    success: true,
    message: "Login successful.",
    token,
    user: serialized,
    data: {
      user: serialized,
      token
    }
  });
}
async function getMe(req, res) {
  if (!ensureDbConnected(res)) return;
  const user = await User.findById(req.user.id).select("-password").lean();
  if (!user) {
    res.status(404).json({ success: false, message: "User account not found." });
    return;
  }
  const serialized = serializeUser(user);
  res.json({
    success: true,
    user: serialized,
    data: {
      user: serialized
    }
  });
}
async function logout(req, res) {
  clearAuthCookie(req, res);
  res.json({ success: true, message: "Logged out successfully." });
}
const ADMIN_ROLE_FILTER = {
  role: { $in: ["admin", "Admin", "ADMIN", "administrator"] }
};
async function getAdminStatus(_req, res) {
  const databaseConnected = mongoose.connection.readyState === 1;
  if (!databaseConnected) {
    res.json({
      success: true,
      adminClaimed: false,
      requiresBootstrapPasscode: Boolean(env.adminBootstrapPasscode),
      databaseConnected: false,
      databaseMode: getDatabaseMode()
    });
    return;
  }
  const adminCount = await User.countDocuments(ADMIN_ROLE_FILTER);
  res.json({
    success: true,
    adminClaimed: adminCount > 0,
    requiresBootstrapPasscode: Boolean(env.adminBootstrapPasscode),
    databaseConnected: true,
    databaseMode: getDatabaseMode()
  });
}
async function setupAdmin(req, res) {
  if (!ensureDbConnected(res)) return;
  const name = cleanString(req.body.name, 100) || "Platform Administrator";
  const email = cleanString(req.body.email, 160).toLowerCase();
  const username = cleanString(req.body.username, 40).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const passcode = typeof req.body.passcode === "string" ? req.body.passcode.trim() : "";
  const adminCount = await User.countDocuments(ADMIN_ROLE_FILTER);
  if (adminCount > 0) {
    res.status(403).json({
      success: false,
      message: "An administrator account already exists. Please sign in on the login page."
    });
    return;
  }
  if (env.adminBootstrapPasscode && passcode !== env.adminBootstrapPasscode) {
    res.status(403).json({
      success: false,
      message: "Invalid administrator bootstrap passcode."
    });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ success: false, message: "Please provide a valid email address." });
    return;
  }
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    res.status(400).json({
      success: false,
      message: "Please provide a valid username (3–40 chars)."
    });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({
      success: false,
      message: "Admin password must be at least 8 characters."
    });
    return;
  }
  const existing = await User.findOne({ $or: [{ email }, { username }] }).lean();
  if (existing) {
    res.status(409).json({
      success: false,
      message: "An account with this email or username already exists."
    });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name,
    email,
    username,
    password: passwordHash,
    role: "admin",
    permissions: ["admin"],
    region: "Kota Bandung, Jawa Barat",
    organization: "AgriTech Indonesia Operations",
    isActive: true,
    lastLoginAt: /* @__PURE__ */ new Date()
  });
  const token = signAuthToken(admin._id.toString(), "admin");
  const serialized = serializeUser(admin);
  setAuthCookie(req, res, token);
  res.status(201).json({
    success: true,
    message: "Administrator account provisioned successfully.",
    token,
    user: serialized,
    data: {
      user: serialized,
      token
    }
  });
}
async function updateProfile(req, res) {
  const name = cleanString(req.body.name, 100);
  const phone = cleanString(req.body.phone, 30);
  const region = cleanString(req.body.region, 160);
  const organization = cleanString(req.body.organization, 120);
  const newPassword = typeof req.body.newPassword === "string" ? req.body.newPassword : "";
  const updateFields = {};
  if (name) {
    if (name.length < 2) {
      res.status(400).json({ message: "Name must be at least 2 characters." });
      return;
    }
    updateFields.name = name;
  }
  if (req.body.phone !== void 0) updateFields.phone = phone;
  if (region) updateFields.region = region;
  if (organization) updateFields.organization = organization;
  if (req.body.regionLocation && typeof req.body.regionLocation === "object") {
    const rawLoc = req.body.regionLocation;
    const provinceCode = cleanString(rawLoc.provinceCode, 10);
    if (provinceCode) {
      const resolved = await resolveIndonesiaRegion({
        provinceCode,
        regencyCode: cleanString(rawLoc.regencyCode, 15),
        districtCode: cleanString(rawLoc.districtCode, 20),
        villageCode: cleanString(rawLoc.villageCode, 25)
      });
      if (!resolved) {
        res.status(400).json({ message: "Invalid Indonesian administrative region selected." });
        return;
      }
      const nextLoc = {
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
      updateFields.regionLocation = nextLoc;
      updateFields.region = formatIndonesiaRegionLabel(nextLoc) || resolved.displayLabel;
    }
  }
  if (Array.isArray(req.body.savedAddresses)) {
    const cleanedAddresses = [];
    for (const rawAddr of req.body.savedAddresses.slice(0, 10)) {
      if (!rawAddr || typeof rawAddr !== "object") continue;
      const addr = rawAddr;
      const provinceCode = cleanString(addr.provinceCode, 10);
      const regencyCode = cleanString(addr.regencyCode, 15);
      const districtCode = cleanString(addr.districtCode, 20);
      const recipientName = cleanString(addr.recipientName, 120);
      const addrPhone = cleanString(addr.phone, 30);
      const detailAddress = cleanString(addr.detailAddress, 250);
      if (!provinceCode || !regencyCode || !districtCode || !recipientName || !addrPhone || !detailAddress) {
        continue;
      }
      const resolved = await resolveIndonesiaRegion({
        provinceCode,
        regencyCode,
        districtCode,
        villageCode: cleanString(addr.villageCode, 25)
      });
      if (!resolved || !resolved.regencyCode || !resolved.districtCode) continue;
      cleanedAddresses.push({
        id: cleanString(addr.id, 60) || `addr-${Date.now()}-${cleanedAddresses.length}`,
        label: cleanString(addr.label, 60) || "Alamat",
        recipientName,
        phone: addrPhone,
        country: "Indonesia",
        provinceCode: resolved.provinceCode,
        provinceName: resolved.provinceName,
        regencyCode: resolved.regencyCode,
        regencyName: resolved.regencyName,
        districtCode: resolved.districtCode,
        districtName: resolved.districtName,
        villageCode: resolved.villageCode,
        villageName: resolved.villageName,
        postalCode: cleanString(addr.postalCode, 10),
        detailAddress,
        isDefault: Boolean(addr.isDefault)
      });
    }
    updateFields.savedAddresses = cleanedAddresses;
  }
  if (req.body.avatarUrl !== void 0) {
    const rawAvatar = typeof req.body.avatarUrl === "string" ? req.body.avatarUrl.trim() : "";
    if (!rawAvatar) {
      updateFields.avatarUrl = "";
    } else {
      const sanitizedAvatar = sanitizeImageUrl(rawAvatar);
      if (!sanitizedAvatar) {
        res.status(400).json({
          message: "Invalid avatar image format. Use a PNG/JPEG/WEBP image or valid URL."
        });
        return;
      }
      updateFields.avatarUrl = sanitizedAvatar;
    }
  }
  if (req.body.preferences && typeof req.body.preferences === "object") {
    const prefs = req.body.preferences;
    if (typeof prefs.emailAlerts === "boolean") {
      updateFields["preferences.emailAlerts"] = prefs.emailAlerts;
    }
    if (typeof prefs.weatherAlerts === "boolean") {
      updateFields["preferences.weatherAlerts"] = prefs.weatherAlerts;
    }
    if (typeof prefs.orderAlerts === "boolean") {
      updateFields["preferences.orderAlerts"] = prefs.orderAlerts;
    }
    if (prefs.language === "en" || prefs.language === "id") {
      updateFields["preferences.language"] = prefs.language;
    }
  }
  const currentPassword = typeof req.body.currentPassword === "string" ? req.body.currentPassword : "";
  if (newPassword) {
    if (newPassword.length < 8) {
      res.status(400).json({ message: "New password must be at least 8 characters." });
      return;
    }
    if (!currentPassword) {
      res.status(400).json({ message: "Current password is required to set a new password." });
      return;
    }
    const authUser = await User.findById(req.user.id).select("+password");
    if (!authUser || !authUser.password) {
      res.status(404).json({ message: "User not found." });
      return;
    }
    const matchesCurrent = await bcrypt.compare(currentPassword, authUser.password);
    if (!matchesCurrent) {
      res.status(401).json({ message: "Current password is incorrect." });
      return;
    }
    updateFields.password = await bcrypt.hash(newPassword, 10);
  }
  const updated = await User.findByIdAndUpdate(
    req.user.id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).select("-password").lean();
  if (!updated) {
    res.status(404).json({ message: "User not found." });
    return;
  }
  res.json({ user: serializeUser(updated) });
}
async function listUsers(req, res) {
  const roleFilter = cleanString(req.query.role, 20);
  const consultantStatusFilter = cleanString(req.query.consultantStatus, 25);
  const filter = {};
  if (roleFilter === "admin" || roleFilter === "farmer" || roleFilter === "user") {
    filter.role = roleFilter;
  }
  if (consultantStatusFilter === "not_applied" || consultantStatusFilter === "pending" || consultantStatusFilter === "approved" || consultantStatusFilter === "rejected" || consultantStatusFilter === "revision_requested" || consultantStatusFilter === "suspended") {
    filter.consultantStatus = consultantStatusFilter;
  }
  const users = await User.find(filter).select("-password").sort({ createdAt: -1 }).lean();
  res.json({ users: users.map(serializeUser) });
}
async function updateUserByAdmin(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid user ID." });
    return;
  }
  if (id === req.user.id && req.body.isActive === false) {
    res.status(400).json({ message: "Administrators cannot deactivate their own account." });
    return;
  }
  if (id === req.user.id && req.body.role && req.body.role !== "admin") {
    res.status(400).json({ message: "Administrators cannot remove their own admin role." });
    return;
  }
  const user = await User.findById(id).select("-password");
  if (!user) {
    res.status(404).json({ message: "User not found." });
    return;
  }
  if (typeof req.body.isActive === "boolean") {
    user.isActive = req.body.isActive;
  }
  if (req.body.role === "admin" || req.body.role === "farmer" || req.body.role === "user") {
    user.role = req.body.role;
    if (req.body.role === "farmer") {
      user.farmerStatus = "approved";
    }
    if (req.body.role === "admin") {
      user.isConsultant = false;
    }
  }
  await user.save();
  res.json({ user: serializeUser(user) });
}
export {
  getAdminStatus,
  getMe,
  listUsers,
  login,
  logout,
  register,
  serializeUser,
  setupAdmin,
  updateProfile,
  updateUserByAdmin
};
