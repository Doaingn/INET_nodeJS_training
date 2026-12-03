var express = require("express");
var router = express.Router();
var orderSchema = require("../models/orders.model.js");
var tokenMiddleware = require("../middleware/token.middleware");

router.get("/", tokenMiddleware, async function (req, res, next) {
  try {
    let orders = await orderSchema.find({ merchantId: req.auth.id });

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

module.exports = router;
