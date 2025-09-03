import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      default: "percentage", // percentage or fixed amount
    },
    discountValue: {
      type: Number,
      required: true,
    },
    minPurchase: {
      type: Number,
      default: 0, // optional minimum order total to apply coupon
    },
    maxDiscount: {
      type: Number,
      default: null, // optional maximum discount cap
    },
    applicableProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ], // optional: restrict to certain products
    usageLimit: {
      type: Number,
      default: null, // max number of times coupon can be used
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    validFrom: Date,
    validUntil: Date,
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Coupon", couponSchema);
