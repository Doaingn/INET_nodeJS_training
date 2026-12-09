var express = require("express");
var router = express.Router();
var userSchema = require("../models/users.model.js");
const multer = require("multer");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

router.post("/register", async function (req, res, next) {
  try {
    let { username, password, merchantname } = req.body;

    const existUser = await userSchema.findOne({ username: username });
    if (existUser) {
      return res.status(400).json({
        status: 400,
        message: "Username already exist!",
        data: [],
      });
    }

    let user = new userSchema({
      username: username,
      password: await bcrypt.hash(password, 10),
      merchantname: merchantname,
    });

    await user.save();
    return res.status(201).json({
      status: 201,
      message: "Registration Successfully!",
      data: user,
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

router.post("/login", async function (req, res, next) {
  try {
    let { username, password } = req.body;

    const user = await userSchema.findOne({ username: username });
    if (!user) {
      return res.status(400).json({
        status: 400,
        message: "Username does not exist please Sign Up",
        data: [],
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 401,
        message: "Invalid password",
        data: [],
      });
    }

    const userApprove = user.isApprove;

    if (userApprove !== true) {
      return res.status(401).json({
        status: 401,
        message: "ํYou have not been approved yet!",
        data: [],
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        role: user.role,
        isApprove: user.isApprove,
      },
      process.env.JWT_SECRET || "1234",
      { expiresIn: "1h" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: 200,
      message: "Login Successfully!",
      data: { token: token },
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
