"use strict";

/* =========================================
   SMART BOT AI - ENHANCEMENTS
========================================= */

(function () {
  const chat = document.getElementById("chat");
  const input = document.getElementById("message");

  if (!chat || !input) {
    return;
  }

  /* =====================================
     CONFIGURATION
  ===================================== */

  const SETTINGS = Object.freeze({
    appName: "SMART BOT AI",
    version: "1.0.0",
    maxExportLength: 1000000
  });

  /* =====================================
     DATE AND TIME
  ===================================== */

  function getCurrentDate() {
    return new Date().toLocaleDateString("mn-MN", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function getCurrentTime() {
    return new Date().toLocaleTimeString("mn-MN", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  /* =====================================
     MESSAGE COUNTER
  ===================================== */

  function getMessageCount() {
    return chat.querySelectorAll(".message").length;
  }

  function updateMessageCounter() {
    const count = getMessageCount();

    document.title =
      count > 0
        ? `(${count}) ${SETTINGS.appName}`
        : SETTINGS.appName;
  }

  const observer = new MutationObserver(() => {
    updateMessageCounter();
  });

  observer.observe(chat, {
    childList: true,
    subtree: true
  });

  /* =====================================
     EXPORT CHAT
  ===================================== */

  function exportChat() {
    const messageElements =
      chat.querySelectorAll(".message");

    if (!messageElements.length) {
      alert("Татах чат байхгүй байна.");
      return;
    }

    const lines = [
      SETTINGS.appName,
      `Хувилбар: ${SETTINGS.version}`,
      `Огноо: ${getCurrentDate()}`,
      `Цаг: ${getCurrentTime()}`,
      "",
      "-----------------------------",
      ""
    ];

    messageElements.forEach((element) => {
      const role = element.classList.contains("user")
        ? "Хэрэглэгч"
        : "SMART BOT AI";

      lines.push(`${role}:`);
      lines.push(element.textContent.trim());
      lines.push("");
    });

    const content = lines.join("\n");

    if (content.length > SETTINGS.maxExportLength) {
      alert("Чат хэт урт байна.");
      return;
    }

    const blob = new Blob(
      [content],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `smart-bot-chat-${Date.now()}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  /* =====================================
     COPY MESSAGE
  ===================================== */

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");

      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";

      document.body.appendChild(area);
      area.select();

      const success = document.execCommand("copy");
      area.remove();

      return success;
    }
  }

  /* =====================================
     MESSAGE ACTION BUTTONS
  ===================================== */

  function addCopyButtons() {
    const messages = chat.querySelectorAll(
      ".message:not([data-enhanced])"
    );

    messages.forEach((message) => {
      message.dataset.enhanced = "true";

      const button = document.createElement("button");

      button.type = "button";
      button.className = "message-copy";
      button.textContent = "Хуулах";
      button.title = "Хариултыг хуулах";

      button.addEventListener("click", async () => {
        const success = await copyText(
          message.textContent.replace("Хуулах", "").trim()
        );

        button.textContent = success
          ? "Хуулагдлаа"
          : "Алдаа";

        setTimeout(() => {
          button.textContent = "Хуулах";
        }, 1500);
      });

      message.appendChild(button);
    });
  }

  const copyObserver = new MutationObserver(() => {
    addCopyButtons();
  });

  copyObserver.observe(chat, {
    childList: true,
    subtree: true
  });

  /* =====================================
     EXPORT BUTTON
  ===================================== */

  function createExportButton() {
    const footer = document.querySelector(
      ".composer-footer"
    );

    if (!footer || document.getElementById("exportChat")) {
      return;
    }

    const button = document.createElement("button");

    button.id = "exportChat";
    button.type = "button";
    button.textContent = "⬇ Татах";
    button.title = "Чатыг текст файл болгох";

    button.addEventListener("click", exportChat);

    footer.appendChild(button);
  }

  /* =====================================
     CHARACTER COUNTER
  ===================================== */

  function createCharacterCounter() {
    const composer = document.querySelector(".composer");

    if (!composer || document.getElementById("charCounter")) {
      return;
    }

    const counter = document.createElement("small");

    counter.id = "charCounter";
    counter.textContent = "0 тэмдэгт";
    counter.style.display = "block";
    counter.style.textAlign = "right";
    counter.style.color = "#71809f";
    counter.style.padding = "4px 10px";
    counter.style.fontSize = "10px";

    composer.appendChild(counter);

    input.addEventListener("input", () => {
      counter.textContent =
        `${input.value.length} тэмдэгт`;
    });
  }

  /* =====================================
     AUTO FOCUS
  ===================================== */

  function enableAutoFocus() {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        input.focus();
      }
    });
  }

  /* =====================================
     KEYBOARD SHORTCUTS
  ===================================== */

  function registerShortcuts() {
    document.addEventListener("keydown", (event) => {
      if (event.ctrlKey && event.shiftKey) {
        if (event.key.toLowerCase() === "e") {
          event.preventDefault();
          exportChat();
        }
      }
    });
  }

  /* =====================================
     CONNECTION STATUS
  ===================================== */

  function createConnectionIndicator() {
    const status = document.querySelector(".status");

    if (!status) {
      return;
    }

    function updateConnection() {
      status.innerHTML = navigator.onLine
        ? '<span class="status-dot"></span> Онлайн'
        : '<span style="color:#ff8b8b">●</span> Интернэтгүй';
    }

    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);

    updateConnection();
  }

  /* =====================================
     WELCOME INFORMATION
  ===================================== */

  function getAppInformation() {
    return {
      name: SETTINGS.appName,
      version: SETTINGS.version,
      date: getCurrentDate(),
      time: getCurrentTime(),
      messages: getMessageCount(),
      online: navigator.onLine
    };
  }

  /* =====================================
     INITIALIZE
  ===================================== */

  function initializeEnhancements() {
    updateMessageCounter();
    addCopyButtons();
    createExportButton();
    createCharacterCounter();
    enableAutoFocus();
    registerShortcuts();
    createConnectionIndicator();

    console.log(
      "SMART BOT AI enhancements enabled",
      getAppInformation()
    );
  }

  initializeEnhancements();

  /* =====================================
     PUBLIC API
  ===================================== */

  window.SMART_BOT_ENHANCEMENTS = Object.freeze({
    exportChat,
    copyText,
    getMessageCount,
    getAppInformation
  });

})();