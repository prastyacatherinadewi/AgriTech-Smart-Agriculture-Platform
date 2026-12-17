import mongoose, { Schema } from "mongoose";
const ConsultationMessageSchema = new Schema(
  {
    consultationId: {
      type: Schema.Types.ObjectId,
      ref: "Consultation",
      required: true,
      index: true
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    senderRole: {
      type: String,
      enum: ["admin", "farmer", "user"],
      required: true
    },
    senderIsConsultant: {
      type: Boolean,
      default: false
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2e3
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ""
    },
    recommendations: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1e3
    }
  },
  {
    timestamps: true,
    collection: "consultation_messages"
  }
);
ConsultationMessageSchema.index({ consultationId: 1, createdAt: 1 });
const ConsultationMessage = mongoose.model(
  "ConsultationMessage",
  ConsultationMessageSchema
);
export {
  ConsultationMessage
};
