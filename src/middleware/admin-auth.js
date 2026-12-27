
const config = require("../config/env");

function adminAuth(req, res, next) {
  if (!config.adminToken) {
    return res.status(503).json({
      error: "ADMIN_TOKEN тохируулаагүй байна. .env файлаа шалгана уу."
    });
  }

  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : "";

  if (!token || token.length !== config.adminToken.length) {
    return res.status(401).json({
      error: "Нэвтрэх эрх шаардлагатай."
    });
  }

  const crypto = require("node:crypto");

  const valid = crypto.timingSafeEqual(
    Buffer.from(token),
    Buffer.from(config.adminToken)
  );

  if (!valid) {
    return res.status(403).json({
      error: "Нэвтрэх эрх буруу."
    });
  }

  next();
}

module.exports = adminAuth;
