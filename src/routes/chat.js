
const express = require("express");
const { createChatReply } = require("../services/ai-service");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const reply = await createChatReply(req.body?.messages);
    res.json({ reply });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
