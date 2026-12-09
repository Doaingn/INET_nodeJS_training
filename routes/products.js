var express = require("express");
var router = express.Router();
var productSchema = require("../models/products.model.js");
var orderSchema = require("../models/orders.model.js");
var { requireApproved } = require("../middleware/token.middleware.js");
var userSchema = require("../models/users.model.js");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/images");
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(16, function (err, raw) {
      if (err) return cb(err);
      cb(null, new Date().getTime() + "_" + file.originalname);
    });
  },
});

const upload = multer({ storage: storage });

const deleteImageFile = (imagePath) => {
  if (!imagePath) return;
  const fullPath = path.join(__dirname, "../public", imagePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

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

router.post(
  "/",
  requireApproved,
  upload.single("image"),
  async function (req, res, next) {
    try {
      let { name, stock, price } = req.body;

      const user = await userSchema.findById(req.auth.id);
      if (!user) {
        if (req.file) {
          deleteImageFile("/images/" + req.file.filename);
        }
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
        image: req.file ? "/images/" + req.file.filename : null,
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
  },
);

router.put(
  "/:id",
  requireApproved,
  upload.single("image"),
  async function (req, res, next) {
    try {
      let { name, price, stock } = req.body;
      let { id } = req.params;

      const existingProduct = await productSchema.findOne({
        _id: id,
        merchantId: req.auth.id,
      });

      if (!existingProduct) {
        if (req.file) {
          deleteImageFile("/images/" + req.file.filename);
        }
        return res.status(400).json({
          status: 400,
          message: "Product not found",
          data: [],
        });
      }

      let updateData = { name, price, stock };
      if (req.file) {
        deleteImageFile(existingProduct.image);
        updateData.image = "/images/" + req.file.filename;
      }

      let product = await productSchema.findOneAndUpdate(
        { _id: id, merchantId: req.auth.id },
        updateData,
        { new: true },
      );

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
  },
);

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

    deleteImageFile(product.image);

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

    deleteImageFile(product.image);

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
