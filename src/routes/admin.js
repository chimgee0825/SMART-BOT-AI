
"use strict";

const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");
const adminAuth = require("../middleware/admin-auth");

const router = express.Router();

const DATA_FILE = path.join(
  process.cwd(),
  "data",
  "admin-settings.json"
);

const DEFAULT_SETTINGS = {
  assistantName: "SMART BOT AI",
  welcomeText: "Сайн байна уу! Би таны ухаалаг туслах.",
  maintenanceMode: false
};

async function readSettings() {
  try {
    const content = await fs.readFile(DATA_FILE, "utf8");
    return {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(content)
    };
  } catch (error) {
    if (error.code === "ENOENT") {
      return { ...DEFAULT_SETTINGS };
    }

    throw error;
  }
}

async function writeSettings(settings) {
  await fs.mkdir(path.dirname(DATA_FILE), {
    recursive: true
  });

  await fs.writeFile(
    DATA_FILE,
    JSON.stringify(settings, null, 2),
    "utf8"
  );
}

router.use(adminAuth);

// Админы ерөнхий мэдээлэл
router.get("/info", async (req, res, next) => {
  try {
    const settings = await readSettings();

    res.json({
      status: "ok",
      name: settings.assistantName,
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development",
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      aiStatus: process.env.OPENAI_API_KEY
        ? "configured"
        : "not_configured",
      uptimeSeconds: Math.round(process.uptime()),
      nodeVersion: process.version
    });
  } catch (error) {
    next(error);
  }
});

// Системийн статистик
router.get("/stats", async (req, res, next) => {
  try {
    const settings = await readSettings();

    res.json({
      status: "ok",
      uptimeSeconds: Math.round(process.uptime()),
      memory: process.memoryUsage(),
      nodeVersion: process.version,
      settings
    });
  } catch (error) {
    next(error);
  }
});

// Тохиргоо авах
router.get("/settings", async (req, res, next) => {
  try {
    res.json(await readSettings());
  } catch (error) {
    next(error);
  }
});

// Тохиргоо шинэчлэх
router.put("/settings", async (req, res, next) => {
  try {
    const body = req.body || {};
    const current = await readSettings();

    const nextSettings = {
      ...current
    };

    if (typeof body.assistantName === "string") {
      nextSettings.assistantName =
        body.assistantName.trim().slice(0, 80);
    }

    if (typeof body.welcomeText === "string") {
      nextSettings.welcomeText =
        body.welcomeText.trim().slice(0, 500);
    }

    if (typeof body.maintenanceMode === "boolean") {
      nextSettings.maintenanceMode =
        body.maintenanceMode;
    }

    await writeSettings(nextSettings);

    res.json({
      success: true,
      settings: nextSettings
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
