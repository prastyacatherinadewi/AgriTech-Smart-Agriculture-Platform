import mongoose, { Schema } from "mongoose";
const SoilMonitoringSchema = new Schema(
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
    soilPh: {
      type: Number,
      required: [true, "Soil pH is required"],
      min: [0, "Soil pH cannot be below 0"],
      max: [14, "Soil pH cannot exceed 14"]
    },
    soilMoisture: {
      type: Number,
      required: [true, "Soil moisture percentage is required"],
      min: [0, "Soil moisture cannot be below 0%"],
      max: [100, "Soil moisture cannot exceed 100%"]
    },
    soilTemperature: {
      type: Number,
      required: [true, "Soil temperature is required"],
      min: [-20, "Soil temperature below supported range"],
      max: [65, "Soil temperature above supported range"]
    },
    fertilityCondition: {
      type: String,
      enum: ["Optimal", "Moderate", "Low", "Depleted"],
      required: true
    },
    nitrogenPpm: {
      type: Number,
      min: 0,
      default: 45
    },
    phosphorusPpm: {
      type: Number,
      min: 0,
      default: 32
    },
    potassiumPpm: {
      type: Number,
      min: 0,
      default: 165
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500
    },
    monitoringDate: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  {
    timestamps: true,
    collection: "soil_monitoring"
  }
);
SoilMonitoringSchema.index({ farmId: 1, monitoringDate: -1 });
SoilMonitoringSchema.index({ ownerId: 1, monitoringDate: -1 });
const SoilMonitoring = mongoose.model(
  "SoilMonitoring",
  SoilMonitoringSchema
);
export {
  SoilMonitoring
};
