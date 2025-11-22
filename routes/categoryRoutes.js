import express from "express";
import { Category } from "../models/Category.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /categories
router.get("/", protect, async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /categories
router.post("/", protect, async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    const category = await Category.create({ name, slug, description });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ message: err.message || "Server error" });
  }
});

// PUT /categories/:id
router.put("/:id", protect, async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, slug, description },
      { new: true }
    );
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /categories/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
