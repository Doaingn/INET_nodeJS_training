var express = require("express");
var router = express.Router();
var productSchema = require("../models/products.model.js");
var orderSchema = require("../models/orders.model.js");
var { requireApproved } = require("../middleware/token.middleware.js");
var userSchema = require("../models/users.model.js");

router.get("/", requireApproved, async function (req, res, next) {
  try {
    let products = await productSchema.find({
      merchantId: req.auth.id,
      isDeleted: false,
    });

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
      data: [],
    });
  }
});

router.get("/trash", requireApproved, async function (req, res) {
  try {
    let products = await productSchema.find({
      merchantId: req.auth.id,
      isDeleted: true,
    });

    if (!products) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
      });
    }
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
      data: [],
    });
  }
});

router.get("/:id", requireApproved, async function (req, res, next) {
  try {
    const { id } = req.params;
    let product = await productSchema.findOne({
      _id: id,
      merchantId: req.auth.id,
    });

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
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
      data: [],
    });
  }
});

router.post("/", requireApproved, async function (req, res, next) {
  try {
    let { name, stock, price } = req.body;

    const user = await userSchema.findById(req.auth.id);
    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "User not found",
        data: [],
      });
    }

    let merchantname = user.merchantname;

    let product = new productSchema({
      name: name,
      price: price,
      stock: stock,
      merchantname: merchantname,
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
      data: [],
    });
  }
});

router.put("/:id", requireApproved, async function (req, res, next) {
  try {
    let { name, price, stock } = req.body;

    let { id } = req.params;
    let product = await productSchema.findOneAndUpdate(
      { _id: id, merchantId: req.auth.id },
      { name, price, stock },
      { new: true },
    );

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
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
      data: [],
    });
  }
});

router.delete("/:id", requireApproved, async function (req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedAt: new Date() },
      { new: true },
    );

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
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
      data: [],
    });
  }
});

router.delete("/:id/delete", requireApproved, async function (req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findOneAndDelete({
      _id: id,
      merchantId: req.auth.id,
    });

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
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
      data: [],
    });
  }
});

router.put("/:id/restore", requireApproved, async function (req, res, next) {
  try {
    let { id } = req.params;
    let product = await productSchema.findOneAndUpdate(
      {
        _id: id,
        merchantId: req.auth.id,
      },
      { isDeleted: false, deletedAt: null },
      { new: true },
    );

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Product restored successfully",
      data: product,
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

router.get("/:id/orders", requireApproved, async function (req, res, next) {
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
      data: [],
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
        data: [],
      });
    }

    const product = await productSchema.findOne({ _id: id });

    if (!product) {
      return res.status(400).json({
        status: 400,
        message: "Product not found",
        data: [],
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        status: 400,
        message: `Insufficient for ${product.name} (${product.stock} in stock). You order ${quantity}`,
        data: [],
      });
    }

    const total = quantity * product.price;

    product.stock = product.stock - quantity;
    await product.save();

    const order = new orderSchema({
      productId: product._id,
      merchantId: product.merchantId,
      productName: product.name,
      merchantname: product.merchantname,
      user: user,
      price: product.price,
      quantity: quantity,
      total: total,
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
      data: [],
    });
  }
});

module.exports = router;
