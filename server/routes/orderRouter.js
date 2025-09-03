// routes/orderRoutes.js
import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  cancelMyOrder,
} from "../controller/orderController.js";
import { isAuthenticated, isAuthorized } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create", isAuthenticated, createOrder);
router.get("/my-orders", isAuthenticated, getMyOrders);
router.get("/get-order:id", isAuthenticated, getOrderById);
router.put("/update:id", isAuthenticated, isAuthorized("Admin"), updateOrderStatus);
router.get("/all", isAuthenticated, isAuthorized("Admin"), getAllOrders);
router.get("/orders/:id/cancel", isAuthenticated, cancelMyOrder)

export default router;
