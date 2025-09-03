import Product from "../models/Product.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncErrors.js";
import ErrorHandler from "../middlewares/errorMiddlewares.js";

// =======================
// Create new product (Admin/Vendor)
// =======================
export const createProduct = catchAsyncErrors(async (req, res, next) => {
  const { name, description, price, stock, category, images, couponCodes } =
    req.body;

  const product = new Product({
    name,
    description,
    price,
    stock,
    category,
    images,
    couponCodes: couponCodes || [], // optional array of coupon codes applicable to this product
    createdBy: req.user._id,
  });

  const saved = await product.save();
  res.status(201).json(saved);
});

// =======================
// Get all products (with optional search/filter)
// =======================
export const getProducts = catchAsyncErrors(async (req, res, next) => {
  const { keyword, category, minPrice, maxPrice } = req.query;

  const query = {};

  if (keyword) query.name = { $regex: keyword, $options: "i" };
  if (category) query.category = category;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  const products = await Product.find(query).sort({ createdAt: -1 });
  res.json(products);
});

// =======================
// Get single product by ID
// =======================
export const getProductById = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) return next(new ErrorHandler("Product not found", 404));

  res.json(product);
});

// =======================
// Update product (Admin/Vendor)
// =======================
export const updateProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) return next(new ErrorHandler("Product not found", 404));

  const { name, description, price, stock, category, images, couponCodes } =
    req.body;

  if (name) product.name = name;
  if (description) product.description = description;
  if (price !== undefined) product.price = price;
  if (stock !== undefined) product.stock = stock;
  if (category) product.category = category;
  if (images) product.images = images;
  if (couponCodes) product.couponCodes = couponCodes;

  const updated = await product.save();
  res.json(updated);
});

// =======================
// Delete product (Admin/Vendor)
// =======================
export const deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) return next(new ErrorHandler("Product not found", 404));

  await product.deleteOne();
  res.json({ message: "Product removed" });
});

// =======================
// Add product review (Customer only)
// =======================
export const addReview = catchAsyncErrors(async (req, res, next) => {
  const { rating, comment } = req.body;

  const product = await Product.findById(req.params.id);
  if (!product) return next(new ErrorHandler("Product not found", 404));

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed)
    return next(new ErrorHandler("Product already reviewed", 400));

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((acc, item) => acc + item.rating, 0) /
    product.reviews.length;

  await product.save();
  res.status(201).json({ message: "Review added" });
});
