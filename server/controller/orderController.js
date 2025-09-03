import Order from "../models/Order.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import Coupon from "../models/Coupon.js";

// =======================
// Create new order
// =======================
export const createOrder = catchAsyncErrors(async (req, res, next) => {
  const { items, total, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!items || items.length === 0) {
    return next({ statusCode: 400, message: "No items in order" });
  }

  let discount = 0;
  let appliedCoupon = null;

  // =======================
  // Coupon validation
  // =======================
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });

    if (!coupon) return next({ statusCode: 400, message: "Invalid coupon code" });

    const now = new Date();
    if ((coupon.validFrom && coupon.validFrom > now) || (coupon.validUntil && coupon.validUntil < now)) {
      return next({ statusCode: 400, message: "Coupon is not valid at this time" });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return next({ statusCode: 400, message: "Coupon usage limit reached" });
    }

    if (total < coupon.minPurchase) {
      return next({ statusCode: 400, message: `Minimum purchase of ${coupon.minPurchase} required for this coupon` });
    }

    // Calculate discount
    if (coupon.discountType === "percentage") {
      discount = (coupon.discountValue / 100) * total;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else if (coupon.discountType === "fixed") {
      discount = coupon.discountValue;
    }

    appliedCoupon = coupon;
  }

  const finalTotal = total - discount;

  // =======================
  // Create order
  // =======================
  const order = new Order({
    user: req.user._id,
    items,
    total,
    discount,
    finalTotal,
    couponCode: appliedCoupon ? appliedCoupon.code : null,
    shippingAddress,
    paymentMethod,
    notified: false,
  });

  const savedOrder = await order.save();

  // Increment coupon usedCount if applied
  if (appliedCoupon) {
    appliedCoupon.usedCount += 1;
    await appliedCoupon.save();
  }

  res.status(201).json(savedOrder);
});

// =======================
// Get all orders of logged-in user
// =======================
export const getMyOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("items.product", "name price image")
    .sort({ createdAt: -1 });

  res.json(orders);
});

// =======================
// Get single order by ID
// =======================
export const getOrderById = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate("items.product", "name price image")
    .populate("user", "name email");

  if (!order) return next({ statusCode: 404, message: "Order not found" });

  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "Admin"
  ) {
    return next({
      statusCode: 403,
      message: "Not authorized to view this order",
    });
  }

  res.json(order);
});

// =======================
// Cancel order (Customer only)
// =======================
export const cancelMyOrder = catchAsyncErrors(async (req, res, next) => {
  const { reason } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) return next({ statusCode: 404, message: "Order not found" });

  if (order.user.toString() !== req.user._id.toString()) {
    return next({
      statusCode: 403,
      message: "Not authorized to cancel this order",
    });
  }

  if (order.status !== "pending") {
    return next({
      statusCode: 400,
      message: "Only pending orders can be cancelled",
    });
  }

  order.status = "cancelled";
  order.cancelReason = reason || "No reason provided";
  order.cancelledAt = Date.now();

  await order.save();

  res.json({ message: "Order cancelled successfully", order });
});

// =======================
// Update order status (Admin only)
// =======================
export const updateOrderStatus = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next({ statusCode: 404, message: "Order not found" });

  if (req.body.status) order.status = req.body.status;
  if (order.status === "completed") order.deliveredAt = Date.now();

  if (req.body.paid) {
    order.paid = true;
    order.paidAt = Date.now();
  }

  if (req.body.status && req.body.status !== "pending") {
    order.notified = false;
  }

  const updated = await order.save();
  res.json(updated);
});

// =======================
// Get all orders (Admin)
// =======================
export const getAllOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("items.product", "name price image")
    .sort({ createdAt: -1 });

  res.json(orders);
});
