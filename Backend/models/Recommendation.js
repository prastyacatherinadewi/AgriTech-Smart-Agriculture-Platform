import mongoose, { Schema } from "mongoose";
const RecommendationSchema = new Schema(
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
      default: null
    },
    cropId: {
      type: Schema.Types.ObjectId,
      ref: "Crop",
      default: null
    },
    category: {
      type: String,
      enum: ["Watering", "Fertilizer", "Soil Improvement", "Crop Maintenance"],
      required: true
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium"
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    guidance: {
      type: String,
      required: true,
      trim: true,
      maxlength: 800
    },
    triggerRule: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250
    },
    isAcknowledged: {
      type: Boolean,
      default: false
    },
    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    collection: "recommendations"
  }
);
RecommendationSchema.index({ ownerId: 1, category: 1, isAcknowledged: 1 });
const Recommendation = mongoose.model(
  "Recommendation",
  RecommendationSchema
);
export {
  Recommendation
};
