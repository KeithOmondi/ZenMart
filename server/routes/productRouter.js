import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  addReview,
} from "../controller/productsController.js";
import {
  isAuthenticated,
  isAuthorized,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/get-products", getProducts); // GET all products
router.get("/get-product/:id", getProductById); // GET single product by ID

// Protected routes
router.post("/create-product", isAuthenticated, isAuthorized, createProduct); // CREATE product (Admin/Vendor)
router.put("/update-product/:id", isAuthenticated, isAuthorized, updateProduct); // UPDATE product (Admin/Vendor)
router.delete("/delete/:id", isAuthenticated, isAuthorized, deleteProduct); // DELETE product (Admin/Vendor)
router.post("/add/:id/reviews", isAuthenticated, addReview); // REVIEW product (Customer)

export default router;
