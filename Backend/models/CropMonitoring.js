import mongoose, { Schema } from "mongoose";
const CropMonitoringSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    farmId: {
      type: Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
      index: true
    },
    cropId: {
      type: Schema.Types.ObjectId,
      ref: "Crop",
      required: true,
      index: true
    },
    growthStatus: {
      type: String,
      enum: ["Seedling", "Vegetative", "Flowering", "Maturing", "Harvested"],
      required: true
    },
    healthCondition: {
      type: String,
      enum: ["Healthy", "Attention", "Critical"],
      required: true
    },
    leafColorIndex: {
      type: Number,
      min: 1,
      max: 100,
      default: 82
    },
    pestPressure: {
      type: String,
      enum: ["None", "Low", "Moderate", "High"],
      default: "None"
    },
    observations: {
      type: String,
      required: [true, "Growth observations are required"],
      trim: true,
      maxlength: 600
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 600
    },
    recommendations: {
      type: String,
      trim: true,
      default: "",
      maxlength: 600
    },
    monitoringDate: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  {
    timestamps: true,
    collection: "crop_monitoring"
  }
);
CropMonitoringSchema.index({ cropId: 1, monitoringDate: -1 });
CropMonitoringSchema.index({ ownerId: 1, monitoringDate: -1 });
const CropMonitoring = mongoose.model(
  "CropMonitoring",
  CropMonitoringSchema
);
export {
  CropMonitoring
};
