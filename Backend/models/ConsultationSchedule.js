import mongoose, { Schema } from "mongoose";
const ConsultationScheduleSchema = new Schema(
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
    requesterId: {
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
    requesterName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    title: {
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
    startTime: {
      type: Date,
      required: true,
      index: true
    },
    endTime: {
      type: Date,
      required: true
    },
    timezone: {
      type: String,
      trim: true,
      default: "Asia/Jakarta",
      maxlength: 60
    },
    status: {
      type: String,
      enum: ["scheduled", "reschedule_requested", "completed", "cancelled"],
      default: "scheduled",
      index: true
    },
    rescheduleRequestedAt: {
      type: Date,
      default: null
    },
    rescheduleNote: {
      type: String,
      trim: true,
      default: "",
      maxlength: 400
    }
  },
  {
    timestamps: true,
    collection: "consultation_schedules"
  }
);
ConsultationScheduleSchema.index({ consultantId: 1, startTime: 1 });
ConsultationScheduleSchema.index({ requesterId: 1, startTime: 1 });
const ConsultationSchedule = mongoose.model(
  "ConsultationSchedule",
  ConsultationScheduleSchema
);
export {
  ConsultationSchedule
};
