"use strict";

/* =====================================
   SMART BOT AI - ADMIN PANEL
===================================== */

const loginForm = document.getElementById("adminLoginForm");
const tokenInput = document.getElementById("adminToken");
const loginButton = document.getElementById("adminLoginBtn");
const statusElement = document.getElementById("adminStatus");

const dashboard = document.getElementById("adminDashboard");
const refreshButton = document.getElementById("refreshAdmin");
const logoutButton = document.getElementById("adminLogout");

const serverStatus = document.getElementById("serverStatus");
const aiStatus = document.getElementById("aiStatus");
const apiStatus = document.getElementById("apiStatus");
const systemInfo = document.getElementById("systemInfo");

let adminToken = "";
let isRequesting = false;

/* =====================================
   CONFIGURATION
===================================== */

const ADMIN_CONFIG = Object.freeze({
  baseUrl: "/api/admin",
  healthUrl: "/health",
  timeout: 15000
});

/* =====================================
   STATUS MESSAGE
===================================== */

function showStatus(message, type = "info") {
  statusElement.textContent = message;
  statusElement.className = `admin-message ${type}`;
}

/* =====================================
   LOADING
===================================== */

function setLoginLoading(loading) {
  isRequesting = loading;
  loginButton.disabled = loading;
  loginButton.textContent = loading
    ? "Шалгаж байна..."
    : "Нэвтрэх";
}

/* =====================================
   API REQUEST
===================================== */

async function adminFetch(url, options = {}) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    ADMIN_CONFIG.timeout
  );

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(adminToken
          ? { Authorization: `Bearer ${adminToken}` }
          : {}),
        ...options.headers
      },
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error ||
        data.message ||
        `HTTP ${response.status}`
      );
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

/* =====================================
   SERVER HEALTH
===================================== */

async function checkServer() {
  try {
    const response = await fetch(
      ADMIN_CONFIG.healthUrl,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Сервер хариу өгсөнгүй.");
    }

    const data = await response.json();

    serverStatus.textContent =
      data.status || "Ажиллаж байна";

    return data;
  } catch (error) {
    serverStatus.textContent = "Холболтгүй";
    throw error;
  }
}

/* =====================================
   ADMIN LOGIN
===================================== */

async function loginAdmin(event) {
  event.preventDefault();

  if (isRequesting) {
    return;
  }

  const token = tokenInput.value.trim();

  if (!token) {
    showStatus("Админ токеноо оруулна уу.", "error");
    return;
  }

  setLoginLoading(true);
  showStatus("Админ эрхийг шалгаж байна...");

  adminToken = token;

  try {
    await loadDashboard();

    dashboard.hidden = false;
    loginForm.hidden = true;

    showStatus("Амжилттай нэвтэрлээ.", "success");
    tokenInput.value = "";
  } catch (error) {
    adminToken = "";

    showStatus(
      `Нэвтрэх боломжгүй: ${error.message}`,
      "error"
    );
  } finally {
    setLoginLoading(false);
  }
}

/* =====================================
   DASHBOARD
===================================== */

async function loadDashboard() {
  await checkServer();

  try {
    const data = await adminFetch(
      `${ADMIN_CONFIG.baseUrl}/info`
    );

    aiStatus.textContent =
      data.aiStatus || data.ai || "Тодорхойгүй";

    apiStatus.textContent = "Холбогдсон";

    renderSystemInfo(data);
  } catch (error) {
    aiStatus.textContent = "Шалгах боломжгүй";
    apiStatus.textContent = "Алдаа";

    throw error;
  }
}

/* =====================================
   SYSTEM INFORMATION
===================================== */

function renderSystemInfo(data) {
  const rows = [
    ["Систем", data.name || "SMART BOT AI"],
    ["Хувилбар", data.version || "Тодорхойгүй"],
    ["Орчин", data.environment || "Тодорхойгүй"],
    ["AI загвар", data.model || "Тодорхойгүй"],
    ["Төлөв", data.status || "Идэвхтэй"]
  ];

  systemInfo.replaceChildren();

  for (const [label, value] of rows) {
    const row = document.createElement("div");
    const name = document.createElement("strong");
    const content = document.createElement("span");

    row.className = "admin-info-row";
    name.textContent = label;
    content.textContent = String(value);

    row.append(name, content);
    systemInfo.appendChild(row);
  }
}

/* =====================================
   REFRESH DASHBOARD
===================================== */

async function refreshDashboard() {
  if (isRequesting) {
    return;
  }

  isRequesting = true;
  refreshButton.disabled = true;
  refreshButton.textContent = "Шинэчилж байна...";

  try {
    await loadDashboard();
    showStatus("Мэдээлэл шинэчлэгдлээ.", "success");
  } catch (error) {
    showStatus(
      `Шинэчлэхэд алдаа гарлаа: ${error.message}`,
      "error"
    );
  } finally {
    isRequesting = false;
    refreshButton.disabled = false;
    refreshButton.textContent = "↻ Шинэчлэх";
  }
}

/* =====================================
   LOGOUT
===================================== */

function logoutAdmin() {
  adminToken = "";

  dashboard.hidden = true;
  loginForm.hidden = false;

  tokenInput.value = "";

  aiStatus.textContent = "Шалгаагүй";
  apiStatus.textContent = "Шалгаагүй";
  serverStatus.textContent = "Шалгаагүй";

  showStatus("Та системээс гарлаа.", "info");
}

/* =====================================
   EVENTS
===================================== */

loginForm.addEventListener(
  "submit",
  loginAdmin
);

refreshButton.addEventListener(
  "click",
  refreshDashboard
);

logoutButton.addEventListener(
  "click",
  logoutAdmin
);

/* =====================================
   INITIAL STATE
===================================== */

dashboard.hidden = true;

checkServer().catch(() => {
  serverStatus.textContent = "Холболтгүй";
});

console.log("SMART BOT AI ADMIN READY");