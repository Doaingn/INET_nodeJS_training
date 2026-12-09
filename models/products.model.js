const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    merchantId: { type: String, ref: "users" },
    name: { type: String },
    price: { type: Number },
    stock: { type: Number },
    image: { type: String, default: null },
    merchantname: { type: String },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("products", productSchema);
