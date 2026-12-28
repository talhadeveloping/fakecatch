/*
 * FakeCatch Scam Detection Engine
 * Author: Bhavish Kumar (2640244) | Air University, Karachi Campus
 * Checks messages locally using simple, easy-to-explain keyword & URL rules.
 */

const RULES = [
  {
    id: "urgency",
    label: "Urgency Tactics",
    points: 25,
    severity: "high",
    reason: "Creates artificial panic or tight deadline to stop you from thinking.",
    words: ["urgent", "immediately", "2 hours", "24 hours", "blocked", "suspended", "act now", "final warning"]
  },
  {
    id: "otp",
    label: "Requests OTP / PIN",
    points: 30,
    severity: "high",
    reason: "Asks for private verification codes, passwords, or ID/card numbers.",
    words: ["otp", "pin", "password", "cnic", "cvv", "verify code", "security code", "passcode"]
  },
  {
    id: "domain",
    label: "Suspicious Domain",
    points: 21,
    severity: "high",
    reason: "Uses a cheap throwaway domain ending or shortened link to hide the destination.",
    words: [".xyz", ".top", ".click", ".tk", ".ml", "bit.ly", "tinyurl", "shorturl"]
  },
  {
    id: "http",
    label: "Insecure HTTP Link",
    points: 10,
    severity: "warn",
    reason: "Uses unencrypted HTTP instead of HTTPS when requesting an action.",
    words: ["http://"]
  },
  {
    id: "prize",
    label: "Prize / Lottery Bait",
    points: 20,
    severity: "warn",
    reason: "Promises free cash, rewards, or prizes you never entered to win.",
    words: ["won prize", "lucky winner", "free cash", "lottery", "claim reward", "congratulations you won"]
  }
];

// Escape special HTML characters so pasted text can never break the page
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Escape regex characters inside a keyword before highlighting
function escapeRegex(word) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Core scanning function
function analyzeMessage(text) {
  const lower = text.toLowerCase();
  let score = 0;
  const triggered = [];
  const matchedWords = [];

  for (const rule of RULES) {
    const hits = rule.words.filter((word) => lower.includes(word));
    if (hits.length > 0) {
      score += rule.points;
      triggered.push({
        label: rule.label,
        points: rule.points,
        severity: rule.severity,
        reason: rule.reason,
        hits: hits
      });
      hits.forEach((h) => matchedWords.push({ word: h, severity: rule.severity }));
    }
  }

  // Cap score strictly at 100
  score = Math.min(score, 100);

  let status = "Safe";
  let cssClass = "safe";
  let verdictText = "SAFE — No Major Red Flags";
  let advice = "No common scam keywords were found. Still stay cautious if the sender is unknown.";

  if (score >= 60) {
    status = "High Risk";
    cssClass = "high";
    verdictText = "HIGH RISK — Likely Scam";
    advice = "Verdict: Strong phishing signs detected. Do NOT click any link, reply, or share your OTP.";
  } else if (score >= 30) {
    status = "Suspicious";
    cssClass = "warn";
    verdictText = "SUSPICIOUS — Verify Sender";
    advice = "Verdict: Caution advised. Contact the company directly using their official app or number.";
  }

  return { score, status, cssClass, verdictText, advice, triggered, matchedWords };
}

// Highlight matched scam words inside a safe escaped preview box
function buildHighlightedPreview(text, matchedWords) {
  let html = escapeHtml(text);
  // Sort longest words first so longer phrases highlight cleanly
  const sorted = [...matchedWords].sort((a, b) => b.word.length - a.word.length);
  const seen = new Set();

  for (const item of sorted) {
    if (seen.has(item.word)) continue;
    seen.add(item.word);
    const cls = item.severity === "high" ? "flag-high" : "flag-warn";
    const regex = new RegExp("(" + escapeRegex(escapeHtml(item.word)) + ")", "gi");
    html = html.replace(regex, `<mark class="${cls}">$1</mark>`);
  }
  return html;
}

// Update the circular SVG gauge (circumference = 2 * pi * 50 ≈ 314.16)
function updateGauge(score, cssClass) {
  const circle = document.getElementById("gaugeProgress");
  const circumference = 314.16;
  const offset = circumference - (score / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  const colors = { safe: "#16a34a", warn: "#d97706", high: "#dc2626" };
  circle.style.stroke = colors[cssClass] || "#2563eb";
  document.getElementById("scoreValue").textContent = score;
}

// Render scan results to the screen
function renderScanResult(text, result) {
  updateGauge(result.score, result.cssClass);

  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.getElementById("scanTimeText").textContent = "Scanned at " + now;

  const badge = document.getElementById("verdictBadge");
  badge.textContent = result.verdictText;
  badge.className = "verdict " + result.cssClass;

  const container = document.getElementById("flagsContainer");
  if (result.triggered.length === 0) {
    container.innerHTML =
      '<div class="empty-flags">No scam patterns triggered. Looks clean based on local rules.</div>';
  } else {
    container.innerHTML = result.triggered
      .map(
        (flag) => `
        <div class="flag-card">
          <div class="flag-top">
            <span>${flag.label}</span>
            <span class="flag-pts ${flag.severity}">+${flag.points}</span>
          </div>
          <div class="flag-desc">${flag.reason}</div>
        </div>`
      )
      .join("");
  }

  const adviceBox = document.getElementById("adviceBox");
  adviceBox.textContent = result.advice;
  adviceBox.classList.remove("hidden");

  const previewWrap = document.getElementById("previewWrap");
  document.getElementById("highlightedText").innerHTML = buildHighlightedPreview(
    text,
    result.matchedWords
  );
  previewWrap.classList.remove("hidden");
}

// Wire Scan button click
document.getElementById("scanBtn").addEventListener("click", () => {
  const input = document.getElementById("msgInput");
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  const result = analyzeMessage(text);
  renderScanResult(text, result);

  // Connect to Suneel's history saver if features.js is loaded
  if (typeof saveScanToHistory === "function") {
    saveScanToHistory(text, result.score, result.status, result.cssClass);
  }
});
