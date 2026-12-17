import mongoose, { Schema } from "mongoose";
import {
  IndonesiaRegionSchema,
  SavedIndonesianAddressSchema
} from "./commonAddress.js";
const DEFAULT_WEEKLY_SLOTS = [
  { day: "Monday", startTime: "08:30", endTime: "17:00", enabled: true },
  { day: "Tuesday", startTime: "08:30", endTime: "17:00", enabled: true },
  { day: "Wednesday", startTime: "08:30", endTime: "17:00", enabled: true },
  { day: "Thursday", startTime: "08:30", endTime: "17:00", enabled: true },
  { day: "Friday", startTime: "08:30", endTime: "15:00", enabled: true },
  { day: "Saturday", startTime: "09:00", endTime: "13:00", enabled: false },
  { day: "Sunday", startTime: "09:00", endTime: "13:00", enabled: false }
];
const AvailabilitySlotSchema = new Schema(
  {
    day: { type: String, required: true, trim: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true }
  },
  { _id: false }
);
const ConsultantAvailabilitySchema = new Schema(
  {
    acceptingRequests: { type: Boolean, default: true },
    timezone: { type: String, trim: true, default: "Asia/Jakarta", maxlength: 60 },
    scheduleNote: { type: String, trim: true, default: "", maxlength: 300 },
    weeklySlots: { type: [AvailabilitySlotSchema], default: () => DEFAULT_WEEKLY_SLOTS }
  },
  { _id: false }
);
const ConsultantProfileSchema = new Schema(
  {
    fullName: { type: String, trim: true, default: "", maxlength: 120 },
    expertiseArea: { type: String, trim: true, default: "", maxlength: 120 },
    education: { type: String, trim: true, default: "", maxlength: 200 },
    experience: { type: String, trim: true, default: "", maxlength: 200 },
    description: { type: String, trim: true, default: "", maxlength: 1200 },
    documentUrl: { type: String, trim: true, default: "" },
    appliedAt: { type: Date, default: null },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    rejectionReason: { type: String, trim: true, default: "", maxlength: 500 },
    availability: {
      type: ConsultantAvailabilitySchema,
      default: () => ({
        acceptingRequests: true,
        timezone: "Asia/Jakarta",
        scheduleNote: "",
        weeklySlots: DEFAULT_WEEKLY_SLOTS
      })
    }
  },
  { _id: false }
);
const UserPreferencesSchema = new Schema(
  {
    emailAlerts: { type: Boolean, default: true },
    weatherAlerts: { type: Boolean, default: true },
    orderAlerts: { type: Boolean, default: true },
    language: { type: String, enum: ["en", "id"], default: "en" }
  },
  { _id: false }
);
function normalizeUserRole(rawRole) {
  if (typeof rawRole !== "string") return null;
  const cleaned = rawRole.trim().toLowerCase();
  if (cleaned === "admin" || cleaned === "administrator") return "admin";
  if (cleaned === "farmer" || cleaned === "seller" || cleaned === "grower") return "farmer";
  if (cleaned === "user" || cleaned === "buyer" || cleaned === "member") return "user";
  return null;
}
function deriveUserPermissions(input) {
  const base = new Set(Array.isArray(input.permissions) ? input.permissions : []);
  base.delete("admin");
  base.delete("farmer");
  base.delete("buyer");
  if (input.role === "admin") {
    base.add("admin");
  } else if (input.role === "farmer") {
    base.add("farmer");
  } else {
    base.add("buyer");
  }
  const activeConsultant = Boolean(
    input.isConsultant && input.consultantStatus === "approved" && !input.consultantSuspended
  );
  if (activeConsultant) {
    base.add("consultant");
  } else {
    base.delete("consultant");
  }
  return Array.from(base);
}
const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"]
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [40, "Username cannot exceed 40 characters"],
      match: [
        /^[a-z0-9._-]+$/,
        "Username may only contain letters, numbers, dots, hyphens, or underscores"
      ]
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false
    },
    role: {
      type: String,
      enum: ["admin", "farmer", "user"],
      default: "user",
      required: true
    },
    permissions: {
      type: [String],
      default: ["buyer"]
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30
    },
    region: {
      type: String,
      trim: true,
      default: "Kota Bandung, Jawa Barat",
      maxlength: 160
    },
    regionLocation: {
      type: IndonesiaRegionSchema,
      default: () => ({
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
      })
    },
    savedAddresses: {
      type: [SavedIndonesianAddressSchema],
      default: []
    },
    organization: {
      type: String,
      trim: true,
      default: "AgriTech Member",
      maxlength: 120
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    },
    farmerStatus: {
      type: String,
      enum: ["not_applied", "pending", "approved", "rejected", "revision_requested"],
      default: "not_applied",
      index: true
    },
    consultantStatus: {
      type: String,
      enum: ["not_applied", "pending", "approved", "rejected", "revision_requested", "suspended"],
      default: "not_applied",
      index: true
    },
    isConsultant: {
      type: Boolean,
      default: false,
      index: true
    },
    consultantSuspended: {
      type: Boolean,
      default: false,
      index: true
    },
    consultantSuspendedReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 400
    },
    consultantProfile: {
      type: ConsultantProfileSchema,
      default: () => ({})
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalRatings: {
      type: Number,
      default: 0,
      min: 0
    },
    completedConsultationsCount: {
      type: Number,
      default: 0,
      min: 0
    },
    preferences: {
      type: UserPreferencesSchema,
      default: () => ({
        emailAlerts: true,
        weatherAlerts: true,
        orderAlerts: true,
        language: "en"
      })
    },
    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    collection: "users"
  }
);
UserSchema.pre("save", function() {
  if (this.role === "farmer" && this.farmerStatus === "not_applied") {
    this.farmerStatus = "approved";
  }
  this.permissions = deriveUserPermissions({
    role: this.role,
    permissions: this.permissions,
    isConsultant: this.isConsultant,
    consultantStatus: this.consultantStatus,
    consultantSuspended: this.consultantSuspended
  });
});
UserSchema.index({ role: 1, isActive: 1 });
UserSchema.index({ role: 1, consultantStatus: 1, isConsultant: 1 });
UserSchema.index({ isConsultant: 1, consultantStatus: 1, consultantSuspended: 1 });
const User = mongoose.model("User", UserSchema);
export {
  User,
  deriveUserPermissions,
  normalizeUserRole
};
