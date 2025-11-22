import express from "express";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /dashboard/summary
router.get("/summary", protect, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalOrders = 0; // dummy for now

    const lowStockItems = await Product.find({ stock: { $lte: 5 } })
      .select("name stock")
      .sort({ stock: 1 })
      .limit(10);

    res.json({
      totalProducts,
      totalCategories,
      totalOrders,
      lowStockItems
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
