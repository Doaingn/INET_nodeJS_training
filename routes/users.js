var express = require("express");
var router = express.Router();
var userSchema = require("../models/users.model.js");
const multer = require("multer");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const tokenMiddleware = require("../middleware/token.middleware.js");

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

router.get("/", async function (req, res, next) {
  try {
    let users = await userSchema.find({});
    return res.status(200).json({
      status: 200,
      message: "success",
      data: users,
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

router.post(
  "/",
  tokenMiddleware,
  upload.single("image"),
  async function (req, res, next) {
    try {
      let { name, age, password } = req.body;

      let user = new userSchema({
        name: name,
        age: age,
        password: await bcrypt.hash(password, 10),
      });

      let token = await jwt.sign({ foo: "bar" }, "1234");

      await user.save();
      return res.status(201).json({
        status: 201,
        message: "Created Successfully!",
        data: { user, token },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        status: 500,
        message: error.message,
        data: null,
      });
    }
  },
);

router.put("/:id", async function (req, res, next) {
  try {
    let { name, age } = req.body;

    let { id } = req.params;
    let user = await userSchema.findByIdAndUpdate(
      id,
      { name, age },
      { new: true },
    );
    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Updated Successfully!",
      data: user,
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

router.put("/:id/approve", async function (req, res, next) {
  try {
    let { id } = req.params;
    let user = await userSchema.findByIdAndUpdate(
      id,
      { role: "merchant", status: "Approved" },
      { new: true },
    );
    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "You have been Approved!",
      data: user,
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
    let user = await userSchema.findByIdAndDelete(id);
    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      status: 200,
      message: "Deleted Successfully!",
      data: user,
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
