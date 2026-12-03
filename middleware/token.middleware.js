const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        status: 401,
        message: "Invalid Token",
        data: null,
      });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "1234");

    if (decoded.status !== "Approved" && decoded.status !== "Approve") {
      return res.status(401).json({
        status: 401,
        message: "Access denied: Account is not approved",
        data: null,
      });
    }

    req.auth = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 401,
      message: "Invalid or expired token",
      data: null,
    });
  }
};