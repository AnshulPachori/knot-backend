import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },

    cart: [
      {
        id: String,
        name: String,
        img: String,
        size: String,
        price: Number,
        qty: Number,
      }
    ],

    total: Number,

    status: {
      type: String,
      default: "Pending",
      enum: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"],
    }
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
