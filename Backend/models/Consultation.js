import mongoose, { Schema } from "mongoose";
const ConsultationResponseSchema = new Schema(
  {
    responderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    responderName: { type: String, required: true, trim: true },
    responderRole: { type: String, enum: ["admin", "farmer", "user"], required: true },
    responderIsConsultant: { type: Boolean, default: false },
    message: { type: String, required: true, trim: true, maxlength: 2e3 },
    recommendations: { type: String, trim: true, default: "", maxlength: 1e3 },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);
const ConsultationSchema = new Schema(
  {
    requestCode: {
      type: String,
      trim: true,
      default: () => `CON-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e3 + Math.random() * 9e3)}`,
      index: true
    },
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    requesterName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    requesterRole: {
      type: String,
      enum: ["admin", "farmer", "user"],
      required: true
    },
    requesterAvatarUrl: {
      type: String,
      trim: true,
      default: ""
    },
    consultantId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    consultantName: {
      type: String,
      trim: true,
      default: "Any Verified Consultant",
      maxlength: 120
    },
    topic: {
      type: String,
      required: [true, "Consultation topic is required"],
      trim: true,
      minlength: 3,
      maxlength: 160
    },
    category: {
      type: String,
      enum: ["Crop Cultivation", "Soil Health", "Pest & Disease", "Irrigation", "Agribusiness"],
      default: "Crop Cultivation"
    },
    cropOrFarmContext: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200
    },
    question: {
      type: String,
      required: [true, "Consultation question is required"],
      trim: true,
      minlength: 5,
      maxlength: 2e3
    },
    attachmentImageUrl: {
      type: String,
      trim: true,
      default: ""
    },
    requestedSchedule: {
      type: Date,
      default: null
    },
    scheduledAt: {
      type: Date,
      default: null
    },
    durationMinutes: {
      type: Number,
      default: 45,
      min: 15,
      max: 240
    },
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "rejected",
        "scheduled",
        "in_progress",
        "completed",
        "cancelled",
        "open",
        "answered",
        "closed"
      ],
      default: "pending",
      index: true
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500
    },
    hasReport: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: null,
      min: 1,
      max: 5
    },
    review: {
      type: String,
      trim: true,
      default: "",
      maxlength: 800
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    responses: {
      type: [ConsultationResponseSchema],
      default: []
    }
  },
  {
    timestamps: true,
    collection: "consultations"
  }
);
ConsultationSchema.index({ requesterId: 1, createdAt: -1 });
ConsultationSchema.index({ consultantId: 1, status: 1, createdAt: -1 });
const Consultation = mongoose.model("Consultation", ConsultationSchema);
export {
  Consultation
};
