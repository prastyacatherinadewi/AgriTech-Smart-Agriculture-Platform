class ApiError extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
function notFoundHandler(_req, res) {
  res.status(404).json({ message: "API endpoint not found." });
}
function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  if (err && typeof err === "object" && "name" in err) {
    const namedErr = err;
    if (namedErr.name === "ValidationError") {
      res.status(400).json({ message: namedErr.message || "Validation failed." });
      return;
    }
    if (namedErr.code === 11e3) {
      res.status(409).json({ message: "A record with this unique value already exists." });
      return;
    }
  }
  console.error("Unhandled server error:", err);
  res.status(500).json({ message: "An unexpected server error occurred." });
}
export {
  ApiError,
  errorHandler,
  notFoundHandler
};
