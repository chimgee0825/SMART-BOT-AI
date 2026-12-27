
function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Хүссэн зам олдсонгүй."
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number(error.statusCode || error.status) || 500;
  const safeStatus = status >= 400 && status < 600 ? status : 500;

  if (req.app.get("env") !== "test") {
    console.error("[server-error]", error.message);
  }

  res.status(safeStatus).json({
    error: safeStatus === 500
      ? "Серверт алдаа гарлаа. Дараа дахин оролдоно уу."
      : error.message
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
