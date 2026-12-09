const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        status: 401,
        message: "You haven't logged in yet!",
        data: [],
      });
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "1234");
    req.auth = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 401,
      message: "You don't have a permission",
      data: [],
    });
  }
};

const requireApproved = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.auth.isApprove !== true) {
      return res.status(401).json({
        status: 401,
        message: "You don't have a permission",
        data: [],
      });
    }
    next();
  });
};

module.exports = requireApproved;
module.exports.verifyToken = verifyToken;
module.exports.requireApproved = requireApproved;
