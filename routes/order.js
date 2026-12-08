var express = require("express");
var router = express.Router();
var orderSchema = require("../models/orders.model.js");
var productSchema = require("../models/products.model.js");
var tokenMiddleware = require("../middleware/token.middleware");
var { requireApproved } = require("../middleware/token.middleware.js");

router.get("/", tokenMiddleware, async function (req, res, next) {
  try {
    let orders = await orderSchema
      .find({ merchantId: req.auth.id })
      .select("-productId -merchantId");

    return res.status(200).json({
      status: 200,
      message: "success",
      data: orders,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: [],
    });
  }
});

router.delete("/:id/cancel", requireApproved, async function (req, res, next) {
  try {
    const { id } = req.params;

    const order = await orderSchema.findOneAndDelete({
      _id: id,
      merchantId: req.auth.id,
    });

    if (!order) {
      return res.status(400).json({
        status: 400,
        message: "Order not found",
        data: null,
      });
    }

    await productSchema.findByIdAndUpdate(order.productId, {
      $inc: { stock: order.quantity },
    });

    return res.status(200).json({
      status: 200,
      message: "Order deleted and stock restored",
      data: order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: 500,
      message: error.message,
      data: null,
    });
  }
});

module.exports = router;
