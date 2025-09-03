import express from "express";
import {
  createCoupon,
  getCouponByCode,
  updateCoupon,
  deleteCoupon,
  getAllCoupons,
} from "../controller/couponController.js";
import { isAuthenticated, isAuthorized } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create", isAuthenticated, isAuthorized("Admin"), createCoupon);
router.get("/get", isAuthenticated, isAuthorized("Admin"), getAllCoupons);
router.get("/get-code/:code", getCouponByCode); // public for validation at checkout
router.put("/update/:id", isAuthenticated, isAuthorized("Admin"), updateCoupon);
router.delete("/delete/:id", isAuthenticated, isAuthorized("Admin"), deleteCoupon);

export default router;
