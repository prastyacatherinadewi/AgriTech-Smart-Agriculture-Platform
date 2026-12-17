import mongoose, { Schema } from "mongoose";
const SellerSummarySchema = new Schema(
  {
    sellerName: { type: String, required: true, trim: true },
    farmLocation: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, trim: true }
  },
  { _id: false }
);
const ProductSchema = new Schema(
  {
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 140
    },
    nameEn: {
      type: String,
      trim: true,
      default: "",
      maxlength: 140
    },
    nameId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 140
    },
    category: {
      type: String,
      enum: [
        "Fresh Produce",
        "Grains & Seeds",
        "Fertilizers & Soil",
        "Irrigation & Tools",
        "Organic Inputs"
      ],
      required: true,
      index: true
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: 1e3
    },
    descriptionEn: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1e3
    },
    descriptionId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1e3
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0.01, "Price must be positive"]
    },
    unit: {
      type: String,
      trim: true,
      default: "kg",
      maxlength: 40
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: [0, "Stock quantity cannot be negative"],
      default: 0
    },
    imageUrl: {
      type: String,
      trim: true,
      default: ""
    },
    sellerInfo: {
      type: SellerSummarySchema,
      required: true
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    moderationStatus: {
      type: String,
      enum: ["active", "flagged", "removed"],
      default: "active",
      index: true
    },
    moderationReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 400
    },
    moderatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true,
    collection: "products"
  }
);
ProductSchema.index({
  name: "text",
  nameEn: "text",
  nameId: "text",
  description: "text",
  descriptionEn: "text",
  descriptionId: "text",
  category: "text"
});
ProductSchema.index({ category: 1, price: 1 });
const Product = mongoose.model("Product", ProductSchema);
export {
  Product
};
