import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const router = express.Router();

// SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    const exists = await Customer.findOne({ phone });
    if (exists) return res.status(400).json({ error: "Phone already registered" });

    const hashed = await bcrypt.hash(password, 10);

    const customer = await Customer.create({
      name,
      phone,
      password: hashed,
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;

    const customer = await Customer.findOne({ phone });
    if (!customer) return res.status(400).json({ error: "Account not found" });

    const match = await bcrypt.compare(password, customer.password);
    if (!match) return res.status(400).json({ error: "Wrong password" });

    const token = jwt.sign(
      { id: customer._id, phone: customer.phone },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      customer: {
        name: customer.name,
        phone: customer.phone,
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
