import Coupon from "../models/Coupon.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/errorMiddlewares.js";

// =======================
// Create new coupon (Admin)
// =======================
export const createCoupon = catchAsyncErrors(async (req, res, next) => {
  const {
    code,
    discountType,
    discountValue,
    minPurchase,
    maxDiscount,
    applicableProducts,
    usageLimit,
    validFrom,
    validUntil,
  } = req.body;

  const existing = await Coupon.findOne({ code: code.toUpperCase() });
  if (existing)
    return next(new ErrorHandler("Coupon code already exists", 400));

  const coupon = new Coupon({
    code,
    discountType,
    discountValue,
    minPurchase,
    maxDiscount,
    applicableProducts,
    usageLimit,
    validFrom,
    validUntil,
  });

  await coupon.save();
  res.status(201).json({ message: "Coupon created", coupon });
});

// =======================
// Get all coupons (Admin)
// =======================
export const getAllCoupons = catchAsyncErrors(async (req, res, next) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json(coupons);
});

// =======================
// Get single coupon by code
// =======================
export const getCouponByCode = catchAsyncErrors(async (req, res, next) => {
  const coupon = await Coupon.findOne({ code: req.params.code.toUpperCase() });

  if (!coupon) return next(new ErrorHandler("Coupon not found", 404));
  if (!coupon.active)
    return next(new ErrorHandler("Coupon is not active", 400));

  res.json(coupon);
});

// =======================
// Update coupon (Admin)
// =======================
export const updateCoupon = catchAsyncErrors(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new ErrorHandler("Coupon not found", 404));

  Object.assign(coupon, req.body);
  await coupon.save();
  res.json({ message: "Coupon updated", coupon });
});

// =======================
// Delete coupon (Admin)
// =======================
export const deleteCoupon = catchAsyncErrors(async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return next(new ErrorHandler("Coupon not found", 404));

  await coupon.deleteOne();
  res.json({ message: "Coupon deleted" });
});
