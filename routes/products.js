var express = require("express");
var router = express.Router();
var productSchema = require("../models/products.model.js");
var orderSchema = require("../models/orders.model.js");

router.get("/", async function (req, res, next) {
  try {
    let products = await productSchema.find({ merchantId: req.auth.id });

    return res.status(200).json({
      status: 200,
      message: "success",
      data: products,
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

router.get("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;
    let product = await productSchema.findById(id);

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "success",
      data: product,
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

router.post("/", async function (req, res, next) {
  try {
    let { name, stock, merchantname } = req.body;

    let product = new productSchema({
      name: name,
      stock: stock,
      merchantname: merchantname || req.auth.username,
      merchantId: req.auth.id,
    });

    await product.save();
    return res.status(201).json({
      status: 201,
      message: "Product created Successfully!",
      data: product,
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

router.put("/:id", async function (req, res, next) {
  try {
    let { name, stock } = req.body;

    let { id } = req.params;
    let product = await productSchema.findByIdAndUpdate(
      id,
      { name, stock },
      { new: true },
    );

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Updated Successfully!",
      data: product,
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

router.delete("/:id", async function (req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findByIdAndDelete(id);

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Product deleted successfully",
      data: product,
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

router.get("/:id/orders", async function (req, res, next) {
  try {
    const { id } = req.params;
    const orders = await orderSchema.find({
      productId: id,
      merchantId: req.auth.id,
    });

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
      data: null,
    });
  }
});

router.post("/:id/orders", async function (req, res, next) {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const user = req.auth?.username || req.body.user;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        status: 400,
        message: "Quantity must be at least 1",
        data: null,
      });
    }

    const product = await productSchema.findById(id);
    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: null,
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        status: 400,
        message: `Insufficient for ${product.name} (${product.stock} in stock). You order ${quantity}`,
        data: null,
      });
    }

    product.stock = product.stock - quantity;
    await product.save();

    const order = new orderSchema({
      productId: product._id,
      productName: product.name,
      merchantId: product.merchantId,
      merchantname: product.merchantname,
      user: user,
      quantity: quantity,
    });
    await order.save();

    return res.status(201).json({
      status: 201,
      message: "Order created Successfully!",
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
