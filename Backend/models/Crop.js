import mongoose, { Schema } from "mongoose";
const CropSchema = new Schema(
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
    name: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
      maxlength: 100
    },
    variety: {
      type: String,
      required: [true, "Crop variety is required"],
      trim: true,
      maxlength: 100
    },
    plantingDate: {
      type: Date,
      required: [true, "Planting date is required"]
    },
    expectedHarvestDate: {
      type: Date,
      required: [true, "Expected harvest date is required"]
    },
    areaAllocatedHectares: {
      type: Number,
      default: 1,
      min: 0.05
    },
    growthStatus: {
      type: String,
      enum: ["Planned", "Seedling", "Vegetative", "Flowering", "Maturing", "Harvested"],
      default: "Seedling",
      required: true
    },
    latestHealthState: {
      type: String,
      enum: ["Healthy", "Attention", "Critical"],
      default: "Healthy"
    },
    expectedYieldKg: {
      type: Number,
      default: 1200,
      min: 0
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500
    }
  },
  {
    timestamps: true,
    collection: "crops"
  }
);
CropSchema.index({ ownerId: 1, growthStatus: 1 });
CropSchema.index({ farmId: 1, plantingDate: -1 });
const Crop = mongoose.model("Crop", CropSchema);
export {
  Crop
};
