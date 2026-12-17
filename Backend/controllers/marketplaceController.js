import { Notification } from "../models/Notification.js";
import { Order } from "../models/Order.js";
import {
  Product
} from "../models/Product.js";
import { resolveIndonesiaRegion } from "../services/indonesiaRegions.js";
import {
  cleanNumber,
  cleanString,
  escapeRegex,
  isValidObjectId,
  sanitizeImageUrl
} from "../utils/sanitize.js";
function formatIdrServer(amount) {
  const hasDecimals = Math.abs(amount % 1) > 1e-3;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0
  }).format(amount).replace(/^Rp\s*/i, "Rp");
}
const VALID_CATEGORIES = [
  "Fresh Produce",
  "Grains & Seeds",
  "Fertilizers & Soil",
  "Irrigation & Tools",
  "Organic Inputs"
];
const VALID_ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Cancelled"
];
const VALID_MODERATION_STATUSES = ["active", "flagged", "removed"];
const SHIPPING_CATALOG = {
  agritech_local: {
    code: "agritech_local",
    label: "Kurir Pertanian Lokal AgriTech (Estimasi)",
    eta: "1-2 hari kerja",
    fee: 12e3
  },
  jne_reg: {
    code: "jne_reg",
    label: "JNE Reguler (Tarif Estimasi)",
    eta: "2-4 hari kerja",
    fee: 18e3
  },
  sicepat_reg: {
    code: "sicepat_reg",
    label: "SiCepat REG (Tarif Estimasi)",
    eta: "2-4 hari kerja",
    fee: 16e3
  },
  jnt_ez: {
    code: "jnt_ez",
    label: "J&T Express EZ (Tarif Estimasi)",
    eta: "2-3 hari kerja",
    fee: 2e4
  },
  pos_kilat: {
    code: "pos_kilat",
    label: "Pos Indonesia Kilat Khusus (Tarif Estimasi)",
    eta: "3-5 hari kerja",
    fee: 15e3
  }
};
const PAYMENT_CATALOG = {
  bank_bca_va: {
    code: "bank_bca_va",
    label: "Transfer Bank / Virtual Account BCA (Konfirmasi Manual)",
    paymentStatus: "Awaiting Confirmation"
  },
  bank_bri_va: {
    code: "bank_bri_va",
    label: "Transfer Bank / Virtual Account BRI (Konfirmasi Manual)",
    paymentStatus: "Awaiting Confirmation"
  },
  bank_mandiri_va: {
    code: "bank_mandiri_va",
    label: "Transfer Bank / Virtual Account Mandiri (Konfirmasi Manual)",
    paymentStatus: "Awaiting Confirmation"
  },
  ewallet_qris: {
    code: "ewallet_qris",
    label: "E-Wallet / QRIS Indonesia (Simulasi Konfirmasi)",
    paymentStatus: "Awaiting Confirmation"
  },
  cod_manual: {
    code: "cod_manual",
    label: "Bayar di Tempat / COD (Tunai saat Terima)",
    paymentStatus: "Cash on Delivery"
  }
};
async function listProducts(req, res) {
  const filter = {};
  const category = cleanString(req.query.category, 60);
  if (category && VALID_CATEGORIES.includes(category)) {
    filter.category = category;
  }
  const search = cleanString(req.query.search, 100);
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: safeRegex },
      { nameEn: safeRegex },
      { nameId: safeRegex },
      { description: safeRegex },
      { descriptionEn: safeRegex },
      { descriptionId: safeRegex },
      { "sellerInfo.sellerName": safeRegex },
      { "sellerInfo.farmLocation": safeRegex }
    ];
  }
  const mine = req.query.mine === "true";
  if (mine) {
    filter.sellerId = req.user.id;
  } else if (req.user.role !== "admin") {
    filter.moderationStatus = { $ne: "removed" };
  }
  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ products });
}
async function getProduct(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }
  const product = await Product.findById(id).lean();
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  if (product.moderationStatus === "removed" && req.user.role !== "admin" && product.sellerId.toString() !== req.user.id) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  res.json({ product });
}
async function createProduct(req, res) {
  const name = cleanString(req.body.name, 140);
  const nameEn = cleanString(req.body.nameEn, 140);
  const nameId = cleanString(req.body.nameId, 140);
  const category = cleanString(req.body.category, 60);
  const description = cleanString(req.body.description, 1e3);
  const descriptionEn = cleanString(req.body.descriptionEn, 1e3);
  const descriptionId = cleanString(req.body.descriptionId, 1e3);
  const price = cleanNumber(req.body.price, 1, 1e9);
  const unit = cleanString(req.body.unit, 40) || "kg";
  const stockQuantity = cleanNumber(req.body.stockQuantity, 0, 1e6);
  const imageUrl = sanitizeImageUrl(req.body.imageUrl);
  if (!name || !description) {
    res.status(400).json({ message: "Product name and description are required." });
    return;
  }
  if (!VALID_CATEGORIES.includes(category)) {
    res.status(400).json({ message: "Please choose a valid product category." });
    return;
  }
  if (price === null || stockQuantity === null) {
    res.status(400).json({ message: "Valid positive price and stock quantity are required." });
    return;
  }
  const product = await Product.create({
    sellerId: req.user.id,
    name,
    nameEn,
    nameId,
    category,
    description,
    descriptionEn,
    descriptionId,
    price,
    unit,
    stockQuantity: Math.floor(stockQuantity),
    imageUrl,
    sellerInfo: {
      sellerName: `${req.user.name} · ${req.user.organization}`,
      farmLocation: req.user.region,
      contactEmail: req.user.email
    },
    isAvailable: Math.floor(stockQuantity) > 0,
    moderationStatus: "active"
  });
  res.status(201).json({ product });
}
async function updateProduct(req, res) {
  const { id } = req.params;
  const updateSet = {};
  const name = cleanString(req.body.name, 140);
  if (name) updateSet.name = name;
  if (req.body.nameEn !== void 0) {
    updateSet.nameEn = cleanString(req.body.nameEn, 140);
  }
  if (req.body.nameId !== void 0) {
    updateSet.nameId = cleanString(req.body.nameId, 140);
  }
  if (req.body.category !== void 0) {
    const category = cleanString(req.body.category, 60);
    if (!VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ message: "Invalid product category." });
      return;
    }
    updateSet.category = category;
  }
  const description = cleanString(req.body.description, 1e3);
  if (description) updateSet.description = description;
  if (req.body.descriptionEn !== void 0) {
    updateSet.descriptionEn = cleanString(req.body.descriptionEn, 1e3);
  }
  if (req.body.descriptionId !== void 0) {
    updateSet.descriptionId = cleanString(req.body.descriptionId, 1e3);
  }
  if (req.body.price !== void 0) {
    const price = cleanNumber(req.body.price, 1, 1e9);
    if (price === null) {
      res.status(400).json({ message: "Invalid price." });
      return;
    }
    updateSet.price = price;
  }
  if (req.body.unit !== void 0) {
    const unit = cleanString(req.body.unit, 40);
    if (unit) updateSet.unit = unit;
  }
  if (req.body.stockQuantity !== void 0) {
    const stock = cleanNumber(req.body.stockQuantity, 0, 1e6);
    if (stock === null) {
      res.status(400).json({ message: "Invalid stock quantity." });
      return;
    }
    const floored = Math.floor(stock);
    updateSet.stockQuantity = floored;
    updateSet.isAvailable = floored > 0;
  }
  if (req.body.imageUrl !== void 0) {
    updateSet.imageUrl = sanitizeImageUrl(req.body.imageUrl);
  }
  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: updateSet },
    { new: true, runValidators: true }
  ).lean();
  res.json({ product: updated });
}
async function moderateProductByAdmin(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }
  const status = cleanString(req.body.moderationStatus, 20);
  const reason = cleanString(req.body.moderationReason, 400);
  if (!VALID_MODERATION_STATUSES.includes(status)) {
    res.status(400).json({ message: "Moderation status must be active, flagged, or removed." });
    return;
  }
  const product = await Product.findByIdAndUpdate(
    id,
    {
      $set: {
        moderationStatus: status,
        moderationReason: status === "active" ? "" : reason,
        moderatedBy: req.user.id
      }
    },
    { new: true }
  ).lean();
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  if (status !== "active") {
    await Notification.create({
      userId: product.sellerId,
      category: "System",
      title: `Marketplace listing ${status}: ${product.name}`,
      message: reason || `An administrator marked your product "${product.name}" as ${status}.`
    });
  }
  res.json({ product });
}
async function deleteProduct(req, res) {
  const { id } = req.params;
  await Product.deleteOne({ _id: id });
  res.json({ message: "Product deleted from marketplace." });
}
async function listOrders(req, res) {
  const scope = cleanString(req.query.scope, 20);
  let filter = {};
  if (req.user.role === "admin") {
    filter = {};
  } else if (scope === "incoming" || scope === "sales") {
    filter = { "items.sellerId": req.user.id };
  } else if (scope === "purchases") {
    filter = { buyerId: req.user.id };
  } else {
    filter = {
      $or: [{ buyerId: req.user.id }, { "items.sellerId": req.user.id }]
    };
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ orders });
}
async function createOrder(req, res) {
  const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
  if (rawItems.length === 0) {
    res.status(400).json({ message: "Select at least one product before placing an order." });
    return;
  }
  const mergedItemMap = /* @__PURE__ */ new Map();
  for (const rawItem of rawItems) {
    const productId = cleanString(rawItem?.productId, 40);
    const qty = cleanNumber(rawItem?.quantity, 1, 1e4);
    if (!isValidObjectId(productId) || qty === null) {
      res.status(400).json({ message: "Invalid item in order request." });
      return;
    }
    const quantity = Math.floor(qty);
    mergedItemMap.set(productId, (mergedItemMap.get(productId) || 0) + quantity);
  }
  const requestedShippingCode = cleanString(req.body.shippingMethod, 40) || "agritech_local";
  const shippingSpec = SHIPPING_CATALOG[requestedShippingCode];
  if (!shippingSpec) {
    res.status(400).json({ message: "Selected shipping method is invalid." });
    return;
  }
  const requestedPaymentCode = cleanString(req.body.paymentMethod, 40) || "bank_bca_va";
  const paymentSpec = PAYMENT_CATALOG[requestedPaymentCode];
  if (!paymentSpec) {
    res.status(400).json({ message: "Selected payment method is invalid." });
    return;
  }
  const paymentReferenceNote = cleanString(req.body.paymentReferenceNote, 300);
  const rawAddr = req.body.shippingAddress && typeof req.body.shippingAddress === "object" ? req.body.shippingAddress : {};
  const recipientName = cleanString(rawAddr.recipientName || req.user.name, 100);
  const street = cleanString(rawAddr.street || rawAddr.detailAddress, 250);
  const provinceCode = cleanString(rawAddr.provinceCode, 10);
  const regencyCode = cleanString(rawAddr.regencyCode, 15);
  const districtCode = cleanString(rawAddr.districtCode, 20);
  const villageCode = cleanString(rawAddr.villageCode, 25);
  const postalCode = cleanString(rawAddr.postalCode, 10);
  const resolvedAddr = provinceCode ? await resolveIndonesiaRegion({ provinceCode, regencyCode, districtCode, villageCode }) : null;
  const city = resolvedAddr?.regencyName || cleanString(rawAddr.city || rawAddr.regencyName, 120);
  const region = resolvedAddr?.provinceName || cleanString(rawAddr.region || rawAddr.provinceName || req.user.region, 140);
  const phone = cleanString(rawAddr.phone, 40);
  const notes = cleanString(req.body.notes, 400);
  if (!recipientName || !street || !city || !region || !phone) {
    res.status(400).json({ message: "Complete Indonesian shipping address details are required." });
    return;
  }
  const decremented = [];
  const orderItems = [];
  const sellerIds = /* @__PURE__ */ new Set();
  let subtotalAmount = 0;
  try {
    for (const [productId, quantity] of mergedItemMap.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          moderationStatus: { $ne: "removed" },
          stockQuantity: { $gte: quantity }
        },
        { $inc: { stockQuantity: -quantity } },
        { new: true }
      );
      if (!updatedProduct) {
        throw new Error("INSUFFICIENT_STOCK");
      }
      if (updatedProduct.stockQuantity === 0) {
        await Product.updateOne({ _id: updatedProduct._id }, { $set: { isAvailable: false } });
      }
      decremented.push({ productId, quantity });
      sellerIds.add(updatedProduct.sellerId.toString());
      const itemSubtotal = Number((updatedProduct.price * quantity).toFixed(2));
      subtotalAmount = Number((subtotalAmount + itemSubtotal).toFixed(2));
      orderItems.push({
        productId: updatedProduct._id,
        sellerId: updatedProduct.sellerId,
        productName: updatedProduct.name,
        unitPrice: updatedProduct.price,
        unit: updatedProduct.unit,
        quantity,
        subtotal: itemSubtotal
      });
    }
    const shippingFee = shippingSpec.fee;
    const totalAmount = Number((subtotalAmount + shippingFee).toFixed(2));
    const orderNumber = `ORD-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e3 + Math.random() * 9e3)}-${Date.now().toString().slice(-3)}`;
    const order = await Order.create({
      orderNumber,
      buyerId: req.user.id,
      buyerName: req.user.name,
      items: orderItems,
      subtotalAmount,
      shippingFee,
      totalAmount,
      shippingMethod: shippingSpec.code,
      shippingServiceLabel: shippingSpec.label,
      shippingEta: shippingSpec.eta,
      paymentMethod: paymentSpec.code,
      paymentMethodLabel: paymentSpec.label,
      paymentStatus: paymentSpec.paymentStatus,
      paymentReferenceNote,
      status: "Pending",
      shippingAddress: {
        country: "Indonesia",
        recipientName,
        street,
        city,
        region,
        provinceCode: resolvedAddr?.provinceCode || provinceCode,
        provinceName: resolvedAddr?.provinceName || region,
        regencyCode: resolvedAddr?.regencyCode || regencyCode,
        regencyName: resolvedAddr?.regencyName || city,
        districtCode: resolvedAddr?.districtCode || districtCode,
        districtName: resolvedAddr?.districtName || cleanString(rawAddr.districtName, 120),
        villageCode: resolvedAddr?.villageCode || villageCode,
        villageName: resolvedAddr?.villageName || cleanString(rawAddr.villageName, 120),
        postalCode,
        phone
      },
      notes
    });
    await Notification.create({
      userId: req.user.id,
      category: "Order",
      title: `Order ${orderNumber} placed`,
      message: `Your order totaling ${formatIdrServer(totalAmount)} (${shippingSpec.label}) has been submitted.`
    });
    for (const sellerId of sellerIds) {
      if (sellerId !== req.user.id) {
        await Notification.create({
          userId: sellerId,
          category: "Order",
          title: `New incoming order ${orderNumber}`,
          message: `${req.user.name} placed an order including your marketplace listing.`
        });
      }
    }
    res.status(201).json({ order });
  } catch (err) {
    for (const rollback of decremented) {
      await Product.updateOne(
        { _id: rollback.productId },
        { $inc: { stockQuantity: rollback.quantity }, $set: { isAvailable: true } }
      );
    }
    if (err instanceof Error && err.message === "INSUFFICIENT_STOCK") {
      res.status(409).json({
        message: "One or more items do not have enough stock available for this quantity."
      });
      return;
    }
    throw err;
  }
}
async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const nextStatus = cleanString(req.body.status, 30);
  if (!isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid order ID." });
    return;
  }
  if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
    res.status(400).json({ message: "Invalid order status." });
    return;
  }
  const order = await Order.findById(id);
  if (!order) {
    res.status(404).json({ message: "Order not found." });
    return;
  }
  const isBuyer = order.buyerId.toString() === req.user.id;
  const isSeller = order.items.some((item) => item.sellerId.toString() === req.user.id);
  const isAdmin = req.user.role === "admin";
  if (!isAdmin && !isSeller && !(isBuyer && nextStatus === "Cancelled" && order.status === "Pending")) {
    res.status(403).json({ message: "You are not authorized to update this order status." });
    return;
  }
  const previousStatus = order.status;
  if (previousStatus === "Cancelled" && nextStatus !== "Cancelled") {
    res.status(400).json({ message: "Cancelled orders cannot be reopened." });
    return;
  }
  if (previousStatus === "Delivered" && nextStatus !== "Delivered") {
    res.status(400).json({ message: "Delivered orders cannot be modified or cancelled." });
    return;
  }
  order.status = nextStatus;
  if (nextStatus === "Delivered" && order.paymentStatus === "Cash on Delivery") {
    order.paymentStatus = "Confirmed (Simulated)";
  }
  await order.save();
  if (nextStatus === "Cancelled" && previousStatus !== "Cancelled") {
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { stockQuantity: item.quantity }, $set: { isAvailable: true } }
      );
    }
  }
  await Notification.create({
    userId: order.buyerId,
    category: "Order",
    title: `Order ${order.orderNumber} updated to ${nextStatus}`,
    message: `Status changed from ${previousStatus} to ${nextStatus}.`
  });
  res.json({ order });
}
export {
  createOrder,
  createProduct,
  deleteProduct,
  getProduct,
  listOrders,
  listProducts,
  moderateProductByAdmin,
  updateOrderStatus,
  updateProduct
};
