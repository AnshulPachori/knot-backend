import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { Admin } from "../models/Admin.js";

dotenv.config();
await connectDB();

const run = async () => {
  const email = "admin@knot.com";
  const password = "admin123";

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log("Admin already exists");
    process.exit(0);
  }

  const admin = new Admin({ email, password });
  await admin.save();
  console.log("Admin created:", email);
  process.exit(0);
};

run();
