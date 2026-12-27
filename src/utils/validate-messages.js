
const config = require("../config/env");

const ALLOWED_ROLES = new Set(["user", "assistant"]);

function validateMessages(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw Object.assign(
      new Error("messages массив шаардлагатай."),
      { status: 400 }
    );
  }

  if (input.length > config.maxMessages) {
    throw Object.assign(
      new Error("Хэт олон мессеж илгээлээ."),
      { status: 400 }
    );
  }

  return input.map((message, index) => {
    if (!message || typeof message !== "object") {
      throw Object.assign(
        new Error(`${index + 1}-р мессеж буруу.`),
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.has(message.role)) {
      throw Object.assign(
        new Error(`${index + 1}-р мессежийн role буруу.`),
        { status: 400 }
      );
    }

    if (typeof message.content !== "string") {
      throw Object.assign(
        new Error(`${index + 1}-р мессежийн content буруу.`),
        { status: 400 }
      );
    }

    const content = message.content.trim();

    if (!content || content.length > config.maxMessageChars) {
      throw Object.assign(
        new Error(`${index + 1}-р мессежийн урт буруу.`),
        { status: 400 }
      );
    }

    return { role: message.role, content };
  });
}

module.exports = { validateMessages };
