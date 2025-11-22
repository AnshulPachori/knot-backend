import express from "express";
import multer from "multer";
import path from "path";
import { Product } from "../models/Product.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, process.env.UPLOAD_DIR || "uploads");
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// GET /products
router.get("/", protect, async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });     
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /products
router.post("/", protect, upload.array("images", 5), async (req, res) => {
  try {
    const {
      name,
      categoryId,
      price,
      sizes,
      colors,
      description,
      stock
    } = req.body;

    const sizeArr = sizes ? sizes.split(",").map((s) => s.trim()) : [];
    const colorArr = colors ? colors.split(",").map((c) => c.trim()) : [];

    const imageUrls = req.files?.map(
      (file) => `/uploads/${file.filename}`
    ) || [];

    const product = await Product.create({
      name,
      category: categoryId || null,
      price: Number(price),
      sizes: sizeArr,
      colors: colorArr,
      description,
      images: imageUrls,
      stock: Number(stock) || 0
    });

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /products/:id
router.put("/:id", protect, upload.array("images", 5), async (req, res) => {
  try {
    const {
      name,
      categoryId,
      price,
      sizes,
      colors,
      description,
      stock,
      keepImages
    } = req.body;

    const sizeArr = sizes ? sizes.split(",").map((s) => s.trim()) : [];
    const colorArr = colors ? colors.split(",").map((c) => c.trim()) : [];

    let images = [];
    if (keepImages) {
      images = keepImages.split(",").map((i) => i.trim());
    }

    const uploadedImages =
      req.files?.map((file) => `/uploads/${file.filename}`) || [];
    images = images.concat(uploadedImages);

    const updated = await Product.findByIdAndUpdate(
     req.params.id,
      {
        name,
        category: categoryId || null,
        price: Number(price),
        sizes: sizeArr,
        colors: colorArr,
        description,
        images,
        stock: Number(stock) || 0
      },
      { new: true }
    ).populate("category", "name slug");

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /products/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// PUBLIC products for website
router.get("/public", async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
