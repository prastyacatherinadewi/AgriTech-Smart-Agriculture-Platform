import mongoose, { Schema } from "mongoose";
import { IndonesiaRegionSchema } from "./commonAddress.js";
const FarmerApplicationSchema = new Schema(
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
    farmName: {
      type: String,
      required: [true, "Farm or business name is required"],
      trim: true,
      maxlength: 140
    },
    farmLocation: {
      type: String,
      required: [true, "Farm location is required"],
      trim: true,
      maxlength: 220
    },
    regionLocation: {
      type: IndonesiaRegionSchema,
      default: void 0
    },
    agriculturalBusinessType: {
      type: String,
      required: [true, "Agricultural business type is required"],
      trim: true,
      maxlength: 120
    },
    landArea: {
      type: String,
      required: [true, "Land area is required"],
      trim: true,
      maxlength: 80
    },
    businessDescription: {
      type: String,
      required: [true, "Agricultural business description is required"],
      trim: true,
      maxlength: 1500
    },
    supportingDocuments: {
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
    collection: "farmer_applications"
  }
);
FarmerApplicationSchema.index({ userId: 1, createdAt: -1 });
FarmerApplicationSchema.index({ status: 1, createdAt: -1 });
const FarmerApplication = mongoose.model(
  "FarmerApplication",
  FarmerApplicationSchema
);
export {
  FarmerApplication
};
