const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    name: { type: String },
    stock: { type: Number },
    merchantname: { type: String },
    merchantId: { type: String, ref: "users" },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("products", productSchema);
