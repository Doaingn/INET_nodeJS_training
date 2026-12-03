const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "products", required: true },
    productName: { type: String },
    merchantId: { type: Schema.Types.ObjectId, ref: "users" },
    merchantname: { type: String },
    user: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("orders", orderSchema);
