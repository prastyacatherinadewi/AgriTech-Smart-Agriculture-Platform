import mongoose, { Schema } from "mongoose";
const ConsultantApplicationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: 120
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 160
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30
    },
    expertiseArea: {
      type: String,
      required: [true, "Expertise area is required"],
      trim: true,
      maxlength: 120
    },
    education: {
      type: String,
      required: [true, "Education or background is required"],
      trim: true,
      maxlength: 200
    },
    experience: {
      type: String,
      required: [true, "Experience summary is required"],
      trim: true,
      maxlength: 200
    },
    description: {
      type: String,
      required: [true, "Expertise description is required"],
      trim: true,
      maxlength: 1200
    },
    documentUrl: {
      type: String,
      trim: true,
      default: ""
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "revision_requested"],
      default: "pending",
      index: true
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500
    },
    statusHistory: {
      type: [
        {
          status: { type: String, required: true, trim: true },
          note: { type: String, trim: true, default: "" },
          changedAt: { type: Date, default: Date.now },
          changedByName: { type: String, trim: true, default: "" }
        }
      ],
      default: []
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    collection: "consultant_applications"
  }
);
ConsultantApplicationSchema.index({ userId: 1, createdAt: -1 });
ConsultantApplicationSchema.index({ status: 1, createdAt: -1 });
const ConsultantApplication = mongoose.model(
  "ConsultantApplication",
  ConsultantApplicationSchema
);
export {
  ConsultantApplication
};
