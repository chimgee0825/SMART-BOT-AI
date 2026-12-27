
const OpenAI = require("openai");
const config = require("../config/env");
const { validateMessages } = require("../utils/validate-messages");

let client;

function getClient() {
  if (!config.openaiApiKey) {
    throw Object.assign(
      new Error("OPENAI_API_KEY тохируулаагүй байна. .env файлаа шалгана уу."),
      { status: 503 }
    );
  }

  if (!client) {
    client = new OpenAI({ apiKey: config.openaiApiKey });
  }

  return client;
}

const SYSTEM_PROMPT = [
  "Та SMART BOT AI нэртэй Монгол хэлний туслах.",
  "Хэрэглэгч Монгол хэлээр асуувал Монгол хэлээр тодорхой, эелдэг хариул.",
  "Мэдэхгүй мэдээллээ зохиож болохгүй; тодорхойгүй бол тайлбарла.",
  "Тооцоолол хийхдээ алхмуудыг ойлгомжтой харуул.",
  "Автомашины үзүүлэлт он, кузов, зах зээлээс хамаарч өөр байж болохыг сануул.",
  "Эмзэг нууц мэдээлэл, API түлхүүрийг хэзээ ч ил гаргахгүй."
].join("\n");

async function createChatReply(rawMessages) {
  const messages = validateMessages(rawMessages);

  const response = await getClient().chat.completions.create({
    model: config.openaiModel,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages
    ],
    temperature: 0.6
  });

  const reply = response.choices?.[0]?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw Object.assign(
      new Error("AI хариу буцсангүй."),
      { status: 502 }
    );
  }

  return reply.trim();
}

module.exports = { createChatReply };
