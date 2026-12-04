var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var cors = require("cors");
require("dotenv").config();
require("./db.js");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var authenRouter = require("./routes/authen");
var productsRouter = require("./routes/products");
var orderRouter = require("./routes/order");

var app = express();
app.use(cors());

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "jade");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

var api = express.Router();
var v1 = express.Router();
api.use("/v1", v1);
app.use("/api", api);

var { verifyToken, requireApproved } = require("./middleware/token.middleware");

v1.use("/", authenRouter);
v1.use("/users", usersRouter);
v1.use("/products", requireApproved, productsRouter);
v1.use("/orders", requireApproved, orderRouter);

app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
