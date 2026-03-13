const jwt = require("jsonwebtoken");

// Verifies JWT and attaches { id, role } to req.user
module.exports = function auth(req, res, next) {
  try {
    const header = req.header("Authorization");
    if (!header) {
      return res.status(401).json({ message: "No token, authorization denied" });
    }

    const token = header.startsWith("Bearer ") ? header.slice(7) : header;
    if (!token) {
      return res.status(401).json({ message: "No token, authorization denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token is not valid" });
  }
};
