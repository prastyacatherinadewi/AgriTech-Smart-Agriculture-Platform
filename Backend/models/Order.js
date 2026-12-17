import mongoose, { Schema } from "mongoose";
const OrderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    productName: { type: String, required: true, trim: true },
    unitPrice: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "unit" },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);
const ShippingAddressSchema = new Schema(
  {
    country: { type: String, trim: true, default: "Indonesia" },
    recipientName: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    region: { type: String, required: true, trim: true },
    provinceCode: { type: String, trim: true, default: "" },
    provinceName: { type: String, trim: true, default: "" },
    regencyCode: { type: String, trim: true, default: "" },
    regencyName: { type: String, trim: true, default: "" },
    districtCode: { type: String, trim: true, default: "" },
    districtName: { type: String, trim: true, default: "" },
    villageCode: { type: String, trim: true, default: "" },
    villageName: { type: String, trim: true, default: "" },
    postalCode: { type: String, trim: true, default: "" },
    phone: { type: String, required: true, trim: true }
  },
  { _id: false }
);
const OrderSchema = new Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    buyerName: {
      type: String,
      required: true,
      trim: true
    },
    items: {
      type: [OrderItemSchema],
      validate: [(val) => val.length > 0, "Order must include at least one item"]
    },
    subtotalAmount: {
      type: Number,
      min: 0,
      default: 0
    },
    shippingFee: {
      type: Number,
      min: 0,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    shippingMethod: {
      type: String,
      trim: true,
      default: "agritech_local"
    },
    shippingServiceLabel: {
      type: String,
      trim: true,
      default: "Kurir Pertanian Lokal AgriTech (Estimasi 1-2 hari)"
    },
    shippingEta: {
      type: String,
      trim: true,
      default: "1-2 hari kerja"
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "bank_bca_va"
    },
    paymentMethodLabel: {
      type: String,
      trim: true,
      default: "Transfer Bank / Virtual Account BCA (Konfirmasi Manual)"
    },
    paymentStatus: {
      type: String,
      enum: ["Awaiting Confirmation", "Confirmed (Simulated)", "Cash on Delivery"],
      default: "Awaiting Confirmation"
    },
    paymentReferenceNote: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"],
      default: "Pending",
      index: true
    },
    shippingAddress: {
      type: ShippingAddressSchema,
      required: true
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 400
    }
  },
  {
    timestamps: true,
    collection: "orders"
  }
);
OrderSchema.index({ buyerId: 1, createdAt: -1 });
OrderSchema.index({ "items.sellerId": 1, createdAt: -1 });
const Order = mongoose.model("Order", OrderSchema);
export {
  Order
};
