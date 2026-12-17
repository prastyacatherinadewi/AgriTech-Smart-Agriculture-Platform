import mongoose, { Schema } from "mongoose";
const FarmLocationSchema = new Schema(
  {
    country: { type: String, trim: true, default: "Indonesia" },
    region: { type: String, required: true, trim: true, maxlength: 160 },
    provinceCode: { type: String, trim: true, default: "" },
    provinceName: { type: String, trim: true, default: "" },
    regencyCode: { type: String, trim: true, default: "" },
    regencyName: { type: String, trim: true, default: "" },
    districtCode: { type: String, trim: true, default: "" },
    districtName: { type: String, trim: true, default: "" },
    villageCode: { type: String, trim: true, default: "" },
    villageName: { type: String, trim: true, default: "" },
    postalCode: { type: String, trim: true, default: "", maxlength: 10 },
    address: { type: String, required: true, trim: true, maxlength: 250 },
    coordinates: {
      latitude: { type: Number, default: -6.9175, min: -90, max: 90 },
      longitude: { type: Number, default: 107.6191, min: -180, max: 180 }
    }
  },
  { _id: false }
);
const FarmSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, "Farm name is required"],
      trim: true,
      minlength: 2,
      maxlength: 120
    },
    location: {
      type: FarmLocationSchema,
      required: true
    },
    areaHectares: {
      type: Number,
      required: [true, "Farm area is required"],
      min: [0.1, "Area must be at least 0.1 hectares"],
      max: [1e5, "Area exceeds supported limit"]
    },
    soilType: {
      type: String,
      enum: ["Loamy", "Clay", "Sandy", "Silty", "Peaty", "Chalky"],
      required: true
    },
    irrigationMethod: {
      type: String,
      enum: ["Drip", "Sprinkler", "Surface", "Rainfed"],
      default: "Drip"
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: "farms"
  }
);
FarmSchema.index({ ownerId: 1, createdAt: -1 });
FarmSchema.index({ "location.region": 1, soilType: 1 });
const Farm = mongoose.model("Farm", FarmSchema);
export {
  Farm
};
