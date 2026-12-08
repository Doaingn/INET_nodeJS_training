const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "products", required: true },
    merchantId: { type: Schema.Types.ObjectId, ref: "users" },
    productName: { type: String },
    merchantname: { type: String },
    user: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number },
    total: { type: Number },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("orders", orderSchema);
