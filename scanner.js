/*
 * FakeCatch — Member 2: Bhavish Kumar (2640244)
 * Scam detection system using simple arrays, loops, if-else, and textContent.
 */

// 1. High-risk words (codes, passwords, account takeover, money traps)
const HIGH_RISK_WORDS = [
  "otp",
  "one time password",
  "send code",
  "give code",
  "share code",
  "verification code",
  "security code",
  "confirm code",
  "login code",
  "6 digit code",
  "4 digit code",
  "send otp",
  "share otp",
  "password",
  "passcode",
  "pin code",
  "pin",
  "cvv",
  "cnic",
  "atm pin",
  "verify account",
  "update account",
  "account blocked",
  "account suspended",
  "sim block",
  "card blocked",
  "hacked",
  "unauthorized login",
  "transfer money",
  "send money",
  "bank details"
];

// 2. Urgency & pressure words
const URGENCY_WORDS = [
  "urgent",
  "immediately",
  "right now",
  "act now",
  "final warning",
  "last chance",
  "2 hours",
  "24 hours",
  "within 1 hour",
  "limited time",
  "blocked",
  "suspended",
  "account locked",
  "expire",
  "deactivated"
];

// 3. Prize, fake reward & local scam bait words
const BAIT_WORDS = [
  "prize",
  "won",
  "winner",
  "lucky winner",
  "lottery",
  "free cash",
  "free money",
  "free gift",
  "claim reward",
  "claim now",
  "click here",
  "congratulations",
  "bonus",
  "cashback",
  "refund",
  "delivery fee",
  "customs fee",
  "parcel held",
  "easypaisa",
  "jazzcash",
  "sadapay",
  "nayapay",
  "bisp",
  "ehsaas",
  "benazir",
  "nadra",
  "pta"
];

// 4. Suspicious links & domains
const BAD_DOMAINS = [
  ".xyz",
  ".top",
  ".click",
  ".tk",
  ".ml",
  ".vip",
  ".icu",
  ".info",
  "bit.ly",
  "tinyurl",
  "shorturl",
  "rb.gy"
];

// Check any word list using a simple for...of loop
function checkWordList(lowerText, wordList, pointsEach, category, flags) {
  let added = 0;

  for (const word of wordList) {
    if (lowerText.includes(word)) {
      added += pointsEach;
      flags.push(`${category}: "${word}" (+${pointsEach})`);
    }
  }
  return added;
}

// Check links using logical operators (&& and ||)
function checkLinks(lowerText, flags) {
  const hasHttp = lowerText.includes("http://");
  let hasBadDomain = false;

  for (const domain of BAD_DOMAINS) {
    if (lowerText.includes(domain)) {
      hasBadDomain = true;
      flags.push(`Suspicious link domain: "${domain}" (+20)`);
      break;
    }
  }

  if (hasHttp && hasBadDomain) {
    flags.push("Insecure http:// link with suspicious domain (+15)");
    return 35;
  } else if (hasBadDomain) {
    return 20;
  } else if (hasHttp) {
    flags.push("Unencrypted http:// link (+10)");
    return 10;
  }
  return 0;
}

// Reset the result card to default
function resetResultUI() {
  document.querySelector("#scanTime").textContent = "No message scanned yet.";
  document.querySelector("#scoreText").textContent = "0 / 100";

  const bar = document.querySelector("#scoreBar");
  bar.style.width = "0%";
  bar.className = "progress-bar bg-primary";

  const verdictBox = document.querySelector("#verdictBox");
  verdictBox.textContent = "Ready to scan";
  verdictBox.className = "alert alert-secondary fw-bold text-center py-2 mb-3";

  const flagList = document.querySelector("#flagList");
  flagList.textContent = "";
  const li = document.createElement("li");
  li.className = "list-group-item text-muted small px-0";
  li.textContent = "No red flags checked yet.";
  flagList.append(li);

  document.querySelector("#adviceBox").textContent = "";
}

// Main scan function called by input.js
function scanMessage(message) {
  const lowerText = message.toLowerCase();
  const flags = [];
  let score = 0;

  score += checkWordList(lowerText, HIGH_RISK_WORDS, 25, "High-risk word", flags);
  score += checkWordList(lowerText, URGENCY_WORDS, 15, "Urgency word", flags);
  score += checkWordList(lowerText, BAIT_WORDS, 15, "Scam bait word", flags);
  score += checkLinks(lowerText, flags);

  // Keep score between 0 and 100
  if (score > 100) {
    score = 100;
  }

  // Decide verdict
  let verdict = "Safe";
  let barColor = "bg-success";
  let alertClass = "alert-success";
  let advice = "No suspicious words or links found. Still be careful with unknown numbers.";

  if (score >= 60) {
    verdict = "High Risk";
    barColor = "bg-danger";
    alertClass = "alert-danger";
    advice = "Likely scam! Do NOT send any code, OTP, money, or click any link.";
  } else if (score >= 25) {
    verdict = "Suspicious";
    barColor = "bg-warning text-dark";
    alertClass = "alert-warning";
    advice = "Be careful! Verify this sender directly using an official app or phone number.";
  }

  // Update the page safely using textContent
  const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.querySelector("#scanTime").textContent = `Scanned at ${timeNow}`;
  document.querySelector("#scoreText").textContent = `${score} / 100`;

  const bar = document.querySelector("#scoreBar");
  bar.style.width = `${score}%`;
  bar.className = `progress-bar ${barColor}`;

  const verdictBox = document.querySelector("#verdictBox");
  verdictBox.textContent = verdict;
  verdictBox.className = `alert ${alertClass} fw-bold text-center py-2 mb-3`;

  const flagList = document.querySelector("#flagList");
  flagList.textContent = "";

  if (flags.length === 0) {
    const li = document.createElement("li");
    li.className = "list-group-item text-success small px-0";
    li.textContent = "No suspicious words or links detected.";
    flagList.append(li);
  } else {
    for (const item of flags) {
      const li = document.createElement("li");
      li.className = "list-group-item small px-0";
      li.textContent = item;
      flagList.append(li);
    }
  }

  document.querySelector("#adviceBox").textContent = advice;
  return { score, verdict };
}
