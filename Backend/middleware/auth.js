import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import {
  deriveUserPermissions,
  normalizeUserRole,
  User
} from "../models/User.js";
import { hasNoSqlOperators, isValidObjectId } from "../utils/sanitize.js";
const AUTH_COOKIE_NAME = "agritech_session";
function signAuthToken(userId, role) {
  return jwt.sign({ sub: userId, role }, env.jwtSecret, { expiresIn: "24h" });
}
function isHttpsRequest(req) {
  const protoHeader = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  return Boolean(req.secure || protoHeader === "https");
}
function setAuthCookie(req, res, token) {
  const secure = isHttpsRequest(req);
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    path: "/",
    maxAge: 24 * 60 * 60 * 1e3
  });
}
function clearAuthCookie(req, res) {
  const secure = isHttpsRequest(req);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure,
    sameSite: secure ? "none" : "lax",
    partitioned: secure,
    path: "/"
  });
}
function parseCookieValue(cookieHeader, key) {
  if (!cookieHeader) return "";
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex <= 0) continue;
    const name = pair.slice(0, eqIndex).trim();
    if (name === key) {
      return decodeURIComponent(pair.slice(eqIndex + 1).trim());
    }
  }
  return "";
}
function rejectNoSqlOperators(req, res, next) {
  if (hasNoSqlOperators(req.body) || hasNoSqlOperators(req.query)) {
    res.status(400).json({ message: "Invalid request payload format." });
    return;
  }
  next();
}
async function authenticateToken(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      res.status(503).json({
        message: "Database connection is unavailable. Please try again in a moment.",
        code: "DB_UNAVAILABLE"
      });
      return;
    }
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const cookieToken = !bearerToken ? parseCookieValue(req.headers.cookie, AUTH_COOKIE_NAME) : "";
    const token = bearerToken || cookieToken;
    if (!token) {
      res.status(401).json({
        message: "Authentication token is required.",
        code: "TOKEN_MISSING"
      });
      return;
    }
    if (!bearerToken && cookieToken && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      const requestedWith = String(req.headers["x-requested-with"] || "");
      const origin = String(req.headers.origin || "");
      const host = String(req.headers["x-forwarded-host"] || req.headers.host || "");
      const originMatchesHost = Boolean(origin && host) && (() => {
        try {
          return new URL(origin).host === host;
        } catch {
          return false;
        }
      })();
      if (requestedWith !== "XMLHttpRequest" && !originMatchesHost) {
        res.status(403).json({ message: "Cross-site request validation failed." });
        return;
      }
    }
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!decoded || !decoded.sub || !isValidObjectId(decoded.sub)) {
      res.status(401).json({
        message: "Invalid authentication token.",
        code: "TOKEN_INVALID"
      });
      return;
    }
    const userDoc = await User.findById(decoded.sub).select("-password").lean();
    if (!userDoc) {
      res.status(401).json({ message: "Account no longer exists.", code: "ACCOUNT_NOT_FOUND" });
      return;
    }
    if (userDoc.isActive === false) {
      res.status(403).json({
        message: "This account has been deactivated by an administrator.",
        code: "ACCOUNT_INACTIVE"
      });
      return;
    }
    const normalizedRole = normalizeUserRole(userDoc.role);
    if (!normalizedRole) {
      res.status(403).json({
        message: "Account role is invalid or unrecognized. Please contact an administrator.",
        code: "INVALID_ROLE"
      });
      return;
    }
    const consultantStatus = userDoc.consultantStatus || "not_applied";
    const consultantSuspended = Boolean(
      userDoc.consultantSuspended || consultantStatus === "suspended"
    );
    const isConsultant = Boolean(
      userDoc.isConsultant && consultantStatus === "approved" && !consultantSuspended
    );
    const permissions = deriveUserPermissions({
      role: normalizedRole,
      permissions: userDoc.permissions,
      isConsultant,
      consultantStatus,
      consultantSuspended
    });
    req.user = {
      id: userDoc._id.toString(),
      email: userDoc.email,
      username: userDoc.username || userDoc.email.split("@")[0],
      name: userDoc.name,
      role: normalizedRole,
      permissions,
      region: userDoc.region || "Kota Bandung, Jawa Barat",
      organization: userDoc.organization || "AgriTech Member",
      avatarUrl: userDoc.avatarUrl || "",
      farmerStatus: userDoc.farmerStatus || (normalizedRole === "farmer" ? "approved" : "not_applied"),
      consultantStatus,
      isConsultant,
      consultantSuspended
    };
    next();
  } catch (err) {
    const isExpired = err instanceof Error && err.name === "TokenExpiredError";
    res.status(401).json({
      message: isExpired ? "Your session has expired. Please log in again." : "Invalid authentication token.",
      code: isExpired ? "TOKEN_EXPIRED" : "TOKEN_INVALID"
    });
  }
}
function authorizeRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: "Access forbidden: insufficient role permissions." });
      return;
    }
    next();
  };
}
function authorizePermission(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }
    if (req.user.role === "admin") {
      next();
      return;
    }
    const hasPerm = requiredPermissions.some((perm) => req.user.permissions.includes(perm));
    if (!hasPerm) {
      res.status(403).json({ message: "Access forbidden: required permission not granted." });
      return;
    }
    next();
  };
}
function requireApprovedConsultant(req, res, next) {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }
  if (req.user.role === "admin" || req.user.isConsultant && req.user.consultantStatus === "approved" && !req.user.consultantSuspended && req.user.permissions.includes("consultant")) {
    next();
    return;
  }
  res.status(403).json({
    message: req.user.consultantSuspended ? "Your consultant privileges have been suspended by an administrator." : "Only verified agricultural consultants can access this workspace."
  });
}
function ownershipCheck(model, ownerField = "ownerId", paramName = "id") {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: "Authentication required." });
        return;
      }
      const targetId = req.params[paramName];
      if (!isValidObjectId(targetId)) {
        res.status(400).json({ message: "Invalid resource identifier." });
        return;
      }
      const record = await model.findById(targetId).select(ownerField).lean();
      if (!record) {
        res.status(404).json({ message: "Requested resource not found." });
        return;
      }
      if (req.user.role === "admin") {
        next();
        return;
      }
      const ownerValue = record[ownerField];
      const ownerId = ownerValue && typeof ownerValue === "object" && "_id" in ownerValue ? String(ownerValue._id) : String(ownerValue);
      if (ownerId !== req.user.id) {
        res.status(403).json({
          message: "Access forbidden: you do not have permission to access another user record."
        });
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
export {
  AUTH_COOKIE_NAME,
  authenticateToken,
  authorizePermission,
  authorizeRole,
  clearAuthCookie,
  ownershipCheck,
  rejectNoSqlOperators,
  requireApprovedConsultant,
  setAuthCookie,
  signAuthToken
};
