/*
 * FakeCatch — Member 2: Bhavish Kumar (2640244)
 * Role: Scam Detection System (Core Logic)
 * Concepts: separate functions, if-else, logical operators (&&, ||),
 *           string operations (toLowerCase, includes, replace), loops.
 */

// Safely escape HTML before showing highlighted preview
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeRegex(word) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Detection Function 1: Suspicious keywords (OTP, Urgent, Password, Verify account, Prize)
function checkSuspiciousWords(lowerText, flags, matchedWords) {
  let points = 0;

  if (lowerText.includes("otp") || lowerText.includes("one time password")) {
    points += 30;
    flags.push({ label: "OTP Request", points: 30, severity: "high", reason: "Asks for your private one-time password." });
    matchedWords.push({ word: "otp", severity: "high" });
  }

  if (lowerText.includes("urgent") || lowerText.includes("immediately") || lowerText.includes("2 hours")) {
    points += 25;
    flags.push({ label: "Urgency Tactics", points: 25, severity: "high", reason: "Creates panic to rush your decision." });
    matchedWords.push({ word: "urgent", severity: "high" }, { word: "immediately", severity: "high" }, { word: "2 hours", severity: "high" });
  }

  if (lowerText.includes("password") || lowerText.includes("pin") || lowerText.includes("cnic")) {
    points += 25;
    flags.push({ label: "Password / PIN Ask", points: 25, severity: "high", reason: "Requests sensitive account credentials." });
    matchedWords.push({ word: "password", severity: "high" }, { word: "pin", severity: "high" }, { word: "cnic", severity: "high" });
  }

  if (lowerText.includes("verify account") || lowerText.includes("account blocked") || lowerText.includes("suspended")) {
    points += 20;
    flags.push({ label: "Verify Account Threat", points: 20, severity: "high", reason: "Threatens suspension to trick you into logging in." });
    matchedWords.push({ word: "verify account", severity: "high" }, { word: "suspended", severity: "high" });
  }

  if (lowerText.includes("prize") || lowerText.includes("lucky winner") || lowerText.includes("lottery")) {
    points += 20;
    flags.push({ label: "Prize / Lottery Bait", points: 20, severity: "warn", reason: "Offers unrealistic free money or rewards." });
    matchedWords.push({ word: "prize", severity: "warn" }, { word: "lucky winner", severity: "warn" }, { word: "lottery", severity: "warn" });
  }

  return points;
}

// Detection Function 2: Suspicious & insecure links
function checkSuspiciousLinks(lowerText, flags, matchedWords) {
  const hasHttp = lowerText.includes("http://");
  const hasBadDomain =
    lowerText.includes(".xyz") ||
    lowerText.includes(".top") ||
    lowerText.includes(".click") ||
    lowerText.includes(".tk");
  const hasShortLink = lowerText.includes("bit.ly") || lowerText.includes("tinyurl");

  if (hasHttp && hasBadDomain) {
    flags.push({ label: "HTTP + Suspicious Domain", points: 30, severity: "high", reason: "Unencrypted link using a throwaway domain." });
    matchedWords.push({ word: "http://", severity: "high" }, { word: ".xyz", severity: "high" }, { word: ".click", severity: "high" });
    return 30;
  } else if (hasBadDomain || hasShortLink) {
    flags.push({ label: "Suspicious / Short Link", points: 20, severity: "warn", reason: "Hides the true destination website." });
    matchedWords.push({ word: "bit.ly", severity: "warn" }, { word: "tinyurl", severity: "warn" }, { word: ".xyz", severity: "warn" }, { word: ".click", severity: "warn" });
    return 20;
  } else if (hasHttp) {
    flags.push({ label: "Insecure HTTP Link", points: 10, severity: "warn", reason: "Missing HTTPS encryption." });
    matchedWords.push({ word: "http://", severity: "warn" });
    return 10;
  }

  return 0;
}

// Convert numeric score into Safe / Suspicious / High Risk
function getRiskVerdict(score) {
  if (score >= 60) {
    return { status: "High Risk", cssClass: "high", text: "HIGH RISK — Likely Scam", advice: "Do NOT click any link, reply, or share your OTP." };
  } else if (score >= 30) {
    return { status: "Suspicious", cssClass: "warn", text: "SUSPICIOUS — Verify Sender", advice: "Double-check directly through the official app or helpline." };
  } else {
    return { status: "Safe", cssClass: "safe", text: "SAFE — No Major Red Flags", advice: "No common scam keywords found. Still stay cautious." };
  }
}

function updateGauge(score, cssClass) {
  const circle = document.getElementById("gaugeProgress");
  const circumference = 314.16;
  circle.style.strokeDashoffset = circumference - (score / 100) * circumference;
  const colors = { safe: "#16a34a", warn: "#d97706", high: "#dc2626" };
  circle.style.stroke = colors[cssClass] || "#2563eb";
  document.getElementById("scoreValue").textContent = score;
}

function buildHighlightedHtml(text, matchedWords) {
  let html = escapeHtml(text);
  const seen = new Set();

  for (let i = 0; i < matchedWords.length; i++) {
    const word = matchedWords[i].word;
    if (seen.has(word)) continue;
    seen.add(word);
    const cls = matchedWords[i].severity === "high" ? "flag-high" : "flag-warn";
    const regex = new RegExp("(" + escapeRegex(word) + ")", "gi");
    html = html.replace(regex, `<mark class="${cls}">$1</mark>`);
  }
  return html;
}

// Main detection function called by Member 1 (input.js)
function runScamScan(message) {
  const lowerText = message.toLowerCase();
  const flags = [];
  const matchedWords = [];

  let riskScore = 0;
  riskScore += checkSuspiciousWords(lowerText, flags, matchedWords);
  riskScore += checkSuspiciousLinks(lowerText, flags, matchedWords);
  if (riskScore > 100) riskScore = 100;

  const verdict = getRiskVerdict(riskScore);

  // Update UI
  updateGauge(riskScore, verdict.cssClass);
  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.getElementById("scanTimeText").textContent = "Scanned at " + now;

  const badge = document.getElementById("verdictBadge");
  badge.textContent = verdict.text;
  badge.className = "verdict " + verdict.cssClass;

  const container = document.getElementById("flagsContainer");
  if (flags.length === 0) {
    container.innerHTML = '<div class="empty-flags">No scam patterns triggered. Looks clean.</div>';
  } else {
    container.innerHTML = flags
      .map(
        (f) => `
        <div class="flag-card">
          <div class="flag-top">
            <span>${f.label}</span>
            <span class="flag-pts ${f.severity}">+${f.points}</span>
          </div>
          <div class="flag-desc">${f.reason}</div>
        </div>`
      )
      .join("");
  }

  const adviceBox = document.getElementById("adviceBox");
  adviceBox.textContent = "Verdict: " + verdict.advice;
  adviceBox.classList.remove("hidden");

  document.getElementById("highlightedText").innerHTML = buildHighlightedHtml(message, matchedWords);
  document.getElementById("previewWrap").classList.remove("hidden");

  return { score: riskScore, status: verdict.status, cssClass: verdict.cssClass };
}
