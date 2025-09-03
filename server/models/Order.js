// models/Order.js
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true }, // snapshot price at order time
      },
    ],
    total: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0, // calculated from coupon
    },
    finalTotal: {
      type: Number,
      required: true, // total after discount
    },
    couponCode: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "shipped", "completed", "cancelled"],
      default: "pending",
    },
    cancelReason: {
      type: String,
    },
    cancelledAt: {
      type: Date,
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String },
      city: { type: String, required: true },
      postalCode: { type: String },
    },
    paymentMethod: {
      type: String,
      enum: ["mpesa", "card", "cash_on_delivery"],
      default: "cash_on_delivery",
    },
    paid: { type: Boolean, default: false },
    paidAt: { type: Date },
    deliveredAt: { type: Date },
    notified: { type: Boolean, default: false }, // for pending order reminders
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
