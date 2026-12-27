
"use strict";

const express = require("express");
const path = require("node:path");
const config = require("./src/config/env");

const chatRoutes = require("./src/routes/chat");
const adminRoutes = require("./src/routes/admin");

const {
  notFoundHandler,
  errorHandler
} = require("./src/middleware/error-handler");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

// Request parsing
app.use(express.json({
  limit: config.maxBodyBytes
}));

app.use(express.urlencoded({
  extended: false,
  limit: config.maxBodyBytes
}));

// Request logging
app.use((req, res, next) => {
  const startTime = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startTime;

    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });

  next();
});

// Public files
const publicFolder = path.join(__dirname, "public");

app.use(express.static(publicFolder, {
  index: "index.html",
  extensions: ["html"]
}));

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(publicFolder, "index.html"));
});

// Health check
function healthHandler(req, res) {
  res.json({
    status: "ok",
    name: "SMART BOT AI",
    version: "1.0.0",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
}

app.get("/health", healthHandler);
app.get("/api/health", healthHandler);

// API information
app.get("/api", (req, res) => {
  res.json({
    name: "SMART BOT AI API",
    status: "running",
    endpoints: {
      health: "/health",
      apiHealth: "/api/health",
      chat: "/api/chat",
      admin: "/api/admin",
      adminInfo: "/api/admin/info",
      adminStats: "/api/admin/stats",
      adminSettings: "/api/admin/settings"
    }
  });
});

// Chat API
app.use("/api/chat", chatRoutes);

// Admin API
app.use("/api/admin", adminRoutes);

// Unknown API route
app.use("/api/*path", (req, res) => {
  res.status(404).json({
    error: "API зам олдсонгүй."
  });
});

// Unknown page
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
if (require.main === module) {
  const server = app.listen(config.port, () => {
    console.log("--------------------------------");
    console.log("SMART BOT AI SERVER");
    console.log("--------------------------------");
    console.log(`Address: http://localhost:${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
    console.log("Status: RUNNING");
    console.log("--------------------------------");
  });

  server.on("error", (error) => {
    console.error("Server error:", error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
