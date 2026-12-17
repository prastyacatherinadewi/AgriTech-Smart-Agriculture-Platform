import mongoose, { Schema } from "mongoose";
const ConsultationReportSchema = new Schema(
  {
    consultationId: {
      type: Schema.Types.ObjectId,
      ref: "Consultation",
      required: true,
      unique: true
    },
    consultantId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    consultantName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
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
      maxlength: 120
    },
    issueTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180
    },
    category: {
      type: String,
      trim: true,
      default: "Crop Cultivation",
      maxlength: 80
    },
    consultationSummary: {
      type: String,
      required: [true, "Consultation summary is required"],
      trim: true,
      maxlength: 2e3
    },
    identifiedProblem: {
      type: String,
      required: [true, "Identified problem is required"],
      trim: true,
      maxlength: 1500
    },
    analysis: {
      type: String,
      required: [true, "Agronomic analysis is required"],
      trim: true,
      maxlength: 2e3
    },
    recommendations: {
      type: String,
      required: [true, "Recommendations are required"],
      trim: true,
      maxlength: 2e3
    },
    suggestedTreatment: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1500
    },
    followUpAdvice: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1500
    }
  },
  {
    timestamps: true,
    collection: "consultation_reports"
  }
);
ConsultationReportSchema.index({ consultantId: 1, createdAt: -1 });
ConsultationReportSchema.index({ requesterId: 1, createdAt: -1 });
const ConsultationReport = mongoose.model(
  "ConsultationReport",
  ConsultationReportSchema
);
export {
  ConsultationReport
};
