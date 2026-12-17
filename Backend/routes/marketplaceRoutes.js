import { Router } from "express";
import {
  createOrder,
  createProduct,
  deleteProduct,
  getProduct,
  listOrders,
  listProducts,
  moderateProductByAdmin,
  updateOrderStatus,
  updateProduct
} from "../controllers/marketplaceController.js";
import { authenticateToken, authorizeRole, ownershipCheck } from "../middleware/auth.js";
import { Product } from "../models/Product.js";
const router = Router();
router.use(authenticateToken, authorizeRole("farmer", "admin", "user"));
router.get("/products", listProducts);
router.get("/products/:id", getProduct);
router.post("/products", authorizeRole("farmer", "admin"), createProduct);
router.put(
  "/products/:id",
  authorizeRole("farmer", "admin"),
  ownershipCheck(Product, "sellerId"),
  updateProduct
);
router.delete(
  "/products/:id",
  authorizeRole("farmer", "admin"),
  ownershipCheck(Product, "sellerId"),
  deleteProduct
);
router.patch("/products/:id/moderate", authorizeRole("admin"), moderateProductByAdmin);
router.get("/orders", listOrders);
router.post("/orders", createOrder);
router.patch("/orders/:id/status", updateOrderStatus);
var stdin_default = router;
export {
  stdin_default as default
};
