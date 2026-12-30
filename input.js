/*
 * FakeCatch — Member 1: Talha Kayani (2640248)
 * Role: Menu Navigation, User Input & Validation
 * Concepts: variables, if-else, loops, DOM events, calling module functions.
 */

const EXAMPLE_MESSAGES = [
  "Hi Mom, I reached home safely from university. See you at dinner!",
  "You won a lucky winner prize! Claim at http://claim-now.click",
  "URGENT! Verify account and share OTP & password at http://bank-verify.xyz"
];

let exampleIdx = 0;

// Validate user input before sending it to Member 2's scanner
function validateMessage(rawText) {
  const cleaned = rawText.trim();
  const errorEl = document.getElementById("inputError");

  if (cleaned.length === 0) {
    errorEl.textContent = "Please paste a message first.";
    return null;
  }
  if (cleaned.length < 5) {
    errorEl.textContent = "Message is too short (min 5 characters).";
    return null;
  }

  errorEl.textContent = "";
  return cleaned;
}

// Handle main menu tab switching (Scan Message / Scan History / Practice Quiz)
function setupMenu() {
  const navButtons = document.querySelectorAll(".nav-btn");
  const titles = {
    scanner: "Scan Message",
    history: "Scan History",
    quiz: "Practice Quiz"
  };

  for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].addEventListener("click", function () {
      for (let j = 0; j < navButtons.length; j++) {
        navButtons[j].classList.remove("active");
      }
      this.classList.add("active");

      const tabName = this.getAttribute("data-tab");
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.remove("active");
      });
      document.getElementById("tab-" + tabName).classList.add("active");
      document.getElementById("pageTitle").textContent = titles[tabName];

      if (tabName === "history" && typeof renderHistory === "function") {
        renderHistory();
      }
    });
  }
}

// Wire input box, character counter, Scan button, Example button, Clear & Theme
function setupInputControls() {
  const msgInput = document.getElementById("msgInput");
  const charCount = document.getElementById("charCount");

  msgInput.addEventListener("input", () => {
    charCount.textContent = msgInput.value.length + " / 2,000 characters";
    document.getElementById("inputError").textContent = "";
  });

  document.getElementById("exampleBtn").addEventListener("click", () => {
    msgInput.value = EXAMPLE_MESSAGES[exampleIdx];
    exampleIdx = (exampleIdx + 1) % EXAMPLE_MESSAGES.length;
    charCount.textContent = msgInput.value.length + " / 2,000 characters";
    document.getElementById("inputError").textContent = "";
  });

  document.getElementById("clearBtn").addEventListener("click", () => {
    msgInput.value = "";
    charCount.textContent = "0 / 2,000 characters";
    document.getElementById("inputError").textContent = "";
    document.getElementById("previewWrap").classList.add("hidden");
    document.getElementById("adviceBox").classList.add("hidden");
    document.getElementById("flagsContainer").innerHTML =
      '<div class="empty-flags">Paste a message and click <strong>Scan Message</strong>.</div>';
    const badge = document.getElementById("verdictBadge");
    badge.textContent = "READY TO SCAN";
    badge.className = "verdict neutral";
    document.getElementById("scanTimeText").textContent = "Waiting for a message to scan.";
    if (typeof updateGauge === "function") updateGauge(0, "safe");
    document.getElementById("gaugeProgress").style.stroke = "#2563eb";
  });

  // Main Scan button: validates input, calls Member 2, then calls Member 3
  document.getElementById("scanBtn").addEventListener("click", () => {
    const validText = validateMessage(msgInput.value);
    if (!validText) {
      msgInput.focus();
      return;
    }

    // Call Member 2's scam detection engine
    const result = runScamScan(validText);

    // Call Member 3's history saver
    if (typeof saveScanRecord === "function") {
      saveScanRecord(validText, result.score, result.status, result.cssClass);
    }
  });

  // Light / Dark Mode toggle
  const themeBtn = document.getElementById("themeBtn");
  if (localStorage.getItem("fakecatch_theme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "Light Mode";
  }
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
    localStorage.setItem("fakecatch_theme", isDark ? "dark" : "light");
  });
}

// Start Member 1 controls when page loads
setupMenu();
setupInputControls();
