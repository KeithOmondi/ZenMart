import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },
    name: { 
        type: String, 
        required: true 
    },
    rating: { 
        type: Number, 
        required: true,
         min: 1, 
         max: 5 
        },
    comment: { type: String },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    category: { type: String, required: true },
    images: [{ type: String }], // array for multiple product images
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 }, // average rating
    numReviews: { type: Number, default: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // Admin/vendor
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;
