
const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(process.cwd(), ".env")
});

function numberFromEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const config = Object.freeze({
  port: numberFromEnv("PORT", 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  maxBodyBytes: numberFromEnv("MAX_BODY_BYTES", 1024 * 1024),
  maxMessages: numberFromEnv("MAX_MESSAGES", 30),
  maxMessageChars: numberFromEnv("MAX_MESSAGE_CHARS", 12000),
  adminToken: process.env.ADMIN_TOKEN || "",
  corsOrigin: process.env.CORS_ORIGIN || ""
});

module.exports = config;
