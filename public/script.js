"use strict";

/* =========================================
   SMART BOT AI
   Main frontend application
========================================= */

const chat = document.getElementById("chat");
const form = document.getElementById("chatForm");
const input = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChat");
const clearChatBtn = document.getElementById("clearChat");

let messages = [];
let isLoading = false;

/* =========================================
   CONFIGURATION
========================================= */

const CONFIG = Object.freeze({
  apiUrl: "/api/chat",
  maxMessages: 30,
  maxInputLength: 12000,
  requestTimeout: 60000,
  welcomeClass: "welcome"
});

/* =========================================
   TEXT UTILITIES
========================================= */

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[!?.,;:]+/g, " ")
    .replace(/\s+/g, " ");
}

function includesAny(text, words) {
  return words.some(word => text.includes(word));
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function limitMessages() {
  if (messages.length > CONFIG.maxMessages) {
    messages = messages.slice(-CONFIG.maxMessages);
  }
}

/* =========================================
   MESSAGE DISPLAY
========================================= */

function addMessage(text, type = "bot") {
  const message = document.createElement("div");

  message.className = `message ${type}`;
  message.textContent = String(text);

  chat.appendChild(message);
  scrollToBottom();

  return message;
}

function scrollToBottom() {
  chat.scrollTop = chat.scrollHeight;
}

function removeWelcome() {
  const welcome = chat.querySelector(".welcome");

  if (welcome) {
    welcome.remove();
  }
}

function showWelcome() {
  chat.innerHTML = `
    <div class="welcome">
      <div class="welcome-icon">
        <div class="robot-glow"></div>
        <span>🤖</span>
      </div>

      <div class="welcome-label">ТАВТАЙ МОРИЛ</div>

      <h1>Сайн байна уу!</h1>

      <p>
        Би SMART BOT AI. Таны ухаалаг туслах.
        Надаас юу ч асууж болно.
      </p>

      <div class="suggestions">
        <button class="suggestion"
          data-question="Toyota Crown ямар мотортой вэ?">
          <span class="suggestion-icon">👑</span>
          <span class="suggestion-text">
            <strong>Toyota Crown</strong>
            <small>Машины мэдээлэл</small>
          </span>
        </button>

        <button class="suggestion"
          data-question="Toyota Prius ямар мотортой вэ?">
          <span class="suggestion-icon">🚗</span>
          <span class="suggestion-text">
            <strong>Toyota Prius</strong>
            <small>Хөдөлгүүрийн мэдээлэл</small>
          </span>
        </button>

        <button class="suggestion"
          data-question="CU Mongolia мэдээлэл">
          <span class="suggestion-icon">🏪</span>
          <span class="suggestion-text">
            <strong>CU Mongolia</strong>
            <small>Байгууллагын мэдээлэл</small>
          </span>
        </button>

        <button class="suggestion"
          data-question="Монгол улсын түүх">
          <span class="suggestion-icon">🇲🇳</span>
          <span class="suggestion-text">
            <strong>Монголын түүх</strong>
            <small>Түүхэн мэдээлэл</small>
          </span>
        </button>

        <button class="suggestion"
          data-question="25 * 25">
          <span class="suggestion-icon">🧮</span>
          <span class="suggestion-text">
            <strong>Математик</strong>
            <small>Тооцоолол бодох</small>
          </span>
        </button>

        <button class="suggestion"
          data-question="Сайн байна уу?">
          <span class="suggestion-icon">💬</span>
          <span class="suggestion-text">
            <strong>Мэндчилгээ</strong>
            <small>AI-тай ярилцах</small>
          </span>
        </button>
      </div>
    </div>
  `;
}

/* =========================================
   GREETING KNOWLEDGE
========================================= */

function getGreeting(text) {
  const value = normalizeText(text);

  const greetings = [
    "сайн байна уу",
    "сайн уу",
    "сайн",
    "hello",
    "hi",
    "hey",
    "байна уу"
  ];

  if (!includesAny(value, greetings)) {
    return null;
  }

  return "Сайн байна уу! 👋\n\n" +
    "Би SMART BOT AI байна. " +
    "Танд юугаар туслах вэ?\n\n" +
    "Та надаас Toyota Crown, Toyota Prius, " +
    "CU Mongolia, математик болон Монголын түүхийн " +
    "талаар асууж болно.";
}

/* =========================================
   TOYOTA CROWN KNOWLEDGE
========================================= */

function getCrownAnswer(text) {
  const value = normalizeText(text);

  if (!value.includes("crown")) {
    return null;
  }

  return `🚗 TOYOTA CROWN

Toyota Crown бол Toyota компанийн үйлдвэрлэдэг
тансаг зэрэглэлийн суудлын автомашин юм.

Ерөнхий мэдээлэл:

• Үйлдвэрлэгч: Toyota
• Ангилал: Дээд зэрэглэлийн суудлын автомашин
• Хөтлөгч: Загвараас хамаарна
• Хөдөлгүүр: Үе, хувилбараас хамаарна
• Hybrid хувилбарууд бий.

Toyota Crown-ийн хөдөлгүүр нь үйлдвэрлэсэн он,
загвар болон зах зээлээс шалтгаалан өөр байдаг.

Та хэдэн оны Toyota Crown сонирхож байна вэ?`;
}

/* =========================================
   TOYOTA PRIUS KNOWLEDGE
========================================= */

function getPriusAnswer(text) {
  const value = normalizeText(text);

  if (!value.includes("prius")) {
    return null;
  }

  return `🚙 TOYOTA PRIUS

Toyota Prius бол түлшний хэмнэлтэд чиглэсэн
Hybrid технологитой автомашин юм.

Ерөнхий мэдээлэл:

• Үйлдвэрлэгч: Toyota
• Төрөл: Hybrid болон зарим зах зээлд Plug-in Hybrid
• Хөдөлгүүр: Үе болон хувилбараас хамаарна
• Цахилгаан мотор: Hybrid системийн нэг хэсэг
• Давуу тал: Түлшний хэмнэлт

Prius-ийн хөдөлгүүр, хүчин чадал нь үе бүрд
өөр өөр байдаг.

Та Prius 20, 30, 41, 50 эсвэл 51 загварын
аль мэдээллийг авах вэ?`;
}

/* =========================================
   CU MONGOLIA KNOWLEDGE
========================================= */

function getCUAnswer(text) {
  const value = normalizeText(text);

  if (!value.includes("cu")) {
    return null;
  }

  return `🏪 CU MONGOLIA

CU Mongolia нь Монгол Улсад үйл ажиллагаа
явуулдаг convenience store буюу ойрхон
үйлчилгээний дэлгүүрийн сүлжээ юм.

Үйлчилгээний ерөнхий төрөл:

• Хүнсний бүтээгдэхүүн
• Ундаа болон ус
• Бэлэн хоол
• Кофе болон халуун ундаа
• Өдөр тутмын хэрэглээний бараа

Салбар, бүтээгдэхүүн болон ажиллах цаг нь
байршлаас хамаарч өөр байж болно.

Та CU-ийн салбар, бүтээгдэхүүн эсвэл
компанийн талаар юу мэдэхийг хүсэж байна вэ?`;
}

/* =========================================
   MONGOLIAN HISTORY KNOWLEDGE
========================================= */

function getHistoryAnswer(text) {
  const value = normalizeText(text);

  const keywords = [
    "монгол улсын түүх",
    "монголын түүх",
    "чингис хаан",
    "монгол түүх",
    "монгол улс"
  ];

  if (!includesAny(value, keywords)) {
    return null;
  }

  return `🇲🇳 МОНГОЛ УЛСЫН ТҮҮХ

Монголын түүх нь олон мянган жилийн
урт хугацааг хамардаг.

Гол түүхэн үеүүд:

1. Эртний нүүдэлчдийн үе
Монголын нутагт олон нүүдэлчин аймаг,
улсууд оршин тогтнож байв.

2. Их Монгол Улс
1206 онд Тэмүжин Их Монгол Улсыг байгуулж,
Чингис хаан цол хүртсэн.

3. Монголын эзэнт гүрэн
Монголын эзэнт гүрэн Евразийн түүхэнд
томоохон нөлөө үзүүлсэн.

4. Манжийн эрхшээлийн үе
Монгол орон Манж Чин улсын эрхшээлд
олон жил оршсон.

5. 1911 оны тусгаар тогтнол
Монголчууд тусгаар тогтнолоо сэргээх
хөдөлгөөн өрнүүлсэн.

6. 1921 оны хувьсгал
Монголын улс төр, нийгмийн шинэ үе эхэлсэн.

7. Орчин үеийн Монгол Улс
1990 оноос ардчилсан өөрчлөлт эхэлж,
1992 онд шинэ Үндсэн хууль батлагдсан.

Та Монголын түүхийн аль үеийг дэлгэрэнгүй
мэдэхийг хүсэж байна вэ?`;
}

/* =========================================
   MATH TOKENIZER
========================================= */

function tokenizeMath(expression) {
  const tokens = [];
  const regex = /\s*(\d+(?:\.\d+)?|pi|sqrt|sin|cos|tan|log|ln|abs|fact|[()+\-*/%^!])\s*/gi;

  let position = 0;
  let match;

  while ((match = regex.exec(expression)) !== null) {
    if (match.index !== position) {
      throw new Error("Буруу математик илэрхийлэл.");
    }

    tokens.push(match[1].toLowerCase());
    position = regex.lastIndex;
  }

  if (position !== expression.length) {
    throw new Error("Танигдаагүй тэмдэгт байна.");
  }

  return tokens;
}

/* =========================================
   MATH PARSER
========================================= */

function evaluateMath(expression) {
  const tokens = tokenizeMath(expression);
  let index = 0;

  function peek() {
    return tokens[index];
  }

  function consume() {
    return tokens[index++];
  }

  function parseExpression() {
    let value = parseTerm();

    while (peek() === "+" || peek() === "-") {
      const operator = consume();
      const right = parseTerm();

      value = operator === "+"
        ? value + right
        : value - right;
    }

    return value;
  }

  function parseTerm() {
    let value = parsePower();

    while (
      peek() === "*" ||
      peek() === "/" ||
      peek() === "%"
    ) {
      const operator = consume();
      const right = parsePower();

      if (
        (operator === "/" || operator === "%") &&
        right === 0
      ) {
        throw new Error("Тэгээр хувааж болохгүй.");
      }

      if (operator === "*") value *= right;
      if (operator === "/") value /= right;
      if (operator === "%") value %= right;
    }

    return value;
  }

  function parsePower() {
    let value = parseUnary();

    if (peek() === "^") {
      consume();
      value = Math.pow(value, parsePower());
    }

    return value;
  }

  function parseUnary() {
    if (peek() === "+") {
      consume();
      return parseUnary();
    }

    if (peek() === "-") {
      consume();
      return -parseUnary();
    }

    return parsePostfix();
  }

  function parsePostfix() {
    let value = parsePrimary();

    while (peek() === "!") {
      consume();
      value = factorial(value);
    }

    return value;
  }

  function parsePrimary() {
    const token = consume();

    if (token === undefined) {
      throw new Error("Тоо эсвэл илэрхийлэл дутуу байна.");
    }

    if (token === "(") {
      const value = parseExpression();

      if (consume() !== ")") {
        throw new Error("Хаалт буруу байна.");
      }

      return value;
    }

    if (token === "pi") {
      return Math.PI;
    }

    if (/^\d/.test(token)) {
      return Number(token);
    }

    const functions = {
      sqrt: Math.sqrt,
      sin: value => Math.sin(value * Math.PI / 180),
      cos: value => Math.cos(value * Math.PI / 180),
      tan: value => Math.tan(value * Math.PI / 180),
      log: Math.log10,
      ln: Math.log,
      abs: Math.abs,
      fact: factorial
    };

    if (functions[token]) {
      if (consume() !== "(") {
        throw new Error("Функцийн хаалт дутуу байна.");
      }

      const argument = parseExpression();

      if (consume() !== ")") {
        throw new Error("Функцийн хаалт буруу байна.");
      }

      return functions[token](argument);
    }

    throw new Error("Математикийн тэмдэг танигдсангүй.");
  }

  const result = parseExpression();

  if (index < tokens.length) {
    throw new Error("Илүүдэл тэмдэг байна.");
  }

  if (!Number.isFinite(result)) {
    throw new Error("Бодлогын үр дүн тодорхойгүй байна.");
  }

  return result;
}

/* =========================================
   FACTORIAL
========================================= */

function factorial(number) {
  if (
    !Number.isInteger(number) ||
    number < 0 ||
    number > 170
  ) {
    throw new Error(
      "Факториал нь 0-170 хүртэлх бүхэл тоо байна."
    );
  }

  let result = 1;

  for (let i = 2; i <= number; i++) {
    result *= i;
  }

  return result;
}

/* =========================================
   MATH ANSWER
========================================= */

function getMathAnswer(text) {
  const value = normalizeText(text);

  const expression = value
    .replace(/^бод\s*/, "")
    .replace(/^тооцоол\s*/, "")
    .replace(/^хэд\s*болох\s*/, "")
    .replace(/хэд\s*вэ\s*$/, "")
    .trim();

  const hasMathSymbols = /[0-9][0-9\s.+*/%^!()-]*[0-9)]/.test(expression);
  const hasMathWords = includesAny(expression, [
    "sqrt(",
    "sin(",
    "cos(",
    "tan(",
    "log(",
    "ln(",
    "fact("
  ]);

  if (!hasMathSymbols && !hasMathWords) {
    return null;
  }

  try {
    const result = evaluateMath(expression);

    return `🧮 МАТЕМАТИКИЙН ХАРИУ

Бодлого: ${expression}

Хариу: ${Number(result.toFixed(10))}`;
  } catch (error) {
    if (
      expression.includes("+") ||
      expression.includes("-") ||
      expression.includes("*") ||
      expression.includes("/")
    ) {
      return `Математикийн алдаа: ${error.message}`;
    }

    return null;
  }
}

/* =========================================
   LOCAL KNOWLEDGE ROUTER
========================================= */

function getLocalAnswer(text) {
  const handlers = [
    getGreeting,
    getMathAnswer,
    getHistoryAnswer,
    getCUAnswer,
    getPriusAnswer,
    getCrownAnswer
  ];

  for (const handler of handlers) {
    const answer = handler(text);

    if (answer !== null) {
      return answer;
    }
  }

  return null;
}

/* =========================================
   LOADING STATE
========================================= */

function setLoading(state) {
  isLoading = state;
  sendBtn.disabled = state;
  input.disabled = state;

  sendBtn.textContent = state ? "..." : "➤";
}

/* =========================================
   API REQUEST
========================================= */

async function requestAI(messageList) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    CONFIG.requestTimeout
  );

  try {
    const response = await fetch(CONFIG.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: messageList
      }),
      signal: controller.signal
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || data.message ||
        `Серверийн алдаа: ${response.status}`
      );
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================
   API RESPONSE PARSER
========================================= */

function extractAIText(data) {
  if (typeof data === "string") {
    return data;
  }

  if (typeof data.reply === "string") {
    return data.reply;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  if (typeof data.response === "string") {
    return data.response;
  }

  if (data.choices?.[0]?.message?.content) {
    return data.choices[0].message.content;
  }

  return "AI хариу буцаасангүй. Дахин оролдоно уу.";
}

/* =========================================
   SEND MESSAGE
========================================= */

async function sendMessage(event) {
  if (event) {
    event.preventDefault();
  }

  if (isLoading) {
    return;
  }

  const text = input.value.trim();

  if (!text) {
    return;
  }

  if (text.length > CONFIG.maxInputLength) {
    addMessage(
      "Таны мессеж хэт урт байна.",
      "error"
    );
    return;
  }

  removeWelcome();

  addMessage(text, "user");

  messages.push({
    role: "user",
    content: text
  });

  limitMessages();

  input.value = "";
  input.style.height = "auto";

  const localAnswer = getLocalAnswer(text);

  if (localAnswer !== null) {
    addMessage(localAnswer, "bot");

    messages.push({
      role: "assistant",
      content: localAnswer
    });

    limitMessages();
    return;
  }

  setLoading(true);

  const typing = document.createElement("div");
  typing.className = "typing";
  typing.innerHTML = "<span></span><span></span><span></span>";

  chat.appendChild(typing);
  scrollToBottom();

  try {
    const data = await requestAI(messages);
    const answer = extractAIText(data);

    typing.remove();

    addMessage(answer, "bot");

    messages.push({
      role: "assistant",
      content: answer
    });

    limitMessages();
  } catch (error) {
    typing.remove();

    const message = error.name === "AbortError"
      ? "Хүсэлт хугацаа хэтэрлээ. Дахин оролдоно уу."
      : `Алдаа гарлаа: ${error.message}`;

    addMessage(message, "error");
  } finally {
    setLoading(false);
    input.focus();
  }
}

/* =========================================
   RESET CHAT
========================================= */

function resetChat() {
  if (isLoading) {
    return;
  }

  messages = [];
  input.value = "";
  input.style.height = "auto";

  showWelcome();
  input.focus();
}

/* =========================================
   CLEAR CHAT
========================================= */

function clearChat() {
  if (isLoading) {
    return;
  }

  resetChat();
}

/* =========================================
   SUGGESTION BUTTONS
========================================= */

function handleSuggestionClick(event) {
  const button = event.target.closest(".suggestion");

  if (!button) {
    return;
  }

  const question = button.dataset.question;

  if (!question || isLoading) {
    return;
  }

  input.value = question;
  form.requestSubmit();
}

/* =========================================
   TEXTAREA AUTO RESIZE
========================================= */

function resizeInput() {
  input.style.height = "auto";

  input.style.height =
    Math.min(input.scrollHeight, 150) + "px";
}

/* =========================================
   KEYBOARD SHORTCUTS
========================================= */

function handleKeyboard(event) {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    !event.isComposing
  ) {
    event.preventDefault();
    form.requestSubmit();
  }

  if (
    event.ctrlKey &&
    event.key.toLowerCase() === "k"
  ) {
    event.preventDefault();
    input.focus();
  }
}

/* =========================================
   EVENT LISTENERS
========================================= */

form.addEventListener("submit", sendMessage);

newChatBtn.addEventListener("click", resetChat);

clearChatBtn.addEventListener("click", clearChat);

chat.addEventListener(
  "click",
  handleSuggestionClick
);

input.addEventListener(
  "input",
  resizeInput
);

input.addEventListener(
  "keydown",
  handleKeyboard
);

/* =========================================
   INITIALIZATION
========================================= */

function initializeApp() {
  showWelcome();
  input.focus();

  console.log(
    "%cSMART BOT AI READY",
    "color:#8b7cff;font-size:18px;font-weight:bold"
  );
}

initializeApp();