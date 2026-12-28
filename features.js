/*
 * FakeCatch Extra Features: History, Examples, Dark Mode, Tabs & Quiz
 * Author: Suneel Kumar (2640263) | Air University, Karachi Campus
 * Uses browser localStorage so history stays saved even after refreshing.
 */

const STORAGE_KEY = "fakecatch_scan_history_v1";

const EXAMPLE_MESSAGES = [
  "Hi Mom, I reached home safely from university. See you at dinner tonight!",
  "Your parcel delivery is pending a small customs fee. Track at http://track-parcel.click",
  "URGENT! Your bank account will be blocked in 2 hours. Verify your OTP at http://secure-bank-verify.xyz immediately to avoid suspension."
];

const QUIZ_QUESTIONS = [
  {
    text: "CONGRATULATIONS! You are our lucky winner of Rs. 50,000 free cash. Send your CNIC and OTP now to claim reward!",
    isScam: true,
    explanation: "Scam! Real organizations never ask for your OTP or CNIC via SMS to claim unexpected prizes."
  },
  {
    text: "Reminder: Our AICT lab starts at 10:00 AM tomorrow in Lab 2. Please bring your project files on a USB.",
    isScam: false,
    explanation: "Safe! It is a normal reminder with no suspicious links, threats, or requests for sensitive data."
  },
  {
    text: "FINAL WARNING: Your card is suspended. Login immediately at http://verify-card-now.xyz to keep your account active.",
    isScam: true,
    explanation: "Scam! It combines urgency ('FINAL WARNING'), an insecure http:// link, and a suspicious .xyz domain."
  },
  {
    text: "Hey bro, can we meet at 4 PM to rehearse our presentation slides before the viva?",
    isScam: false,
    explanation: "Safe! Just a regular message from a classmate with zero phishing signals."
  }
];

let exampleIdx = 0;
let quizIdx = 0;
let quizCorrect = 0;
let quizAnswered = 0;

// 1. Live Character Counter
const msgInput = document.getElementById("msgInput");
const charCount = document.getElementById("charCount");
msgInput.addEventListener("input", () => {
  charCount.textContent = msgInput.value.length + " / 2,000 characters";
});

// 2. Try Example Button (cycles through Safe -> Suspicious -> High Risk)
document.getElementById("exampleBtn").addEventListener("click", () => {
  msgInput.value = EXAMPLE_MESSAGES[exampleIdx];
  exampleIdx = (exampleIdx + 1) % EXAMPLE_MESSAGES.length;
  charCount.textContent = msgInput.value.length + " / 2,000 characters";
});

// 3. Clear Input Button
document.getElementById("clearBtn").addEventListener("click", () => {
  msgInput.value = "";
  charCount.textContent = "0 / 2,000 characters";
  document.getElementById("previewWrap").classList.add("hidden");
  document.getElementById("adviceBox").classList.add("hidden");
  document.getElementById("flagsContainer").innerHTML =
    '<div class="empty-flags">No red flags checked yet. Paste a message and click <strong>Scan Message</strong>.</div>';
  const badge = document.getElementById("verdictBadge");
  badge.textContent = "READY TO SCAN";
  badge.className = "verdict neutral";
  document.getElementById("scanTimeText").textContent = "Waiting for a message to scan.";
  if (typeof updateGauge === "function") updateGauge(0, "safe");
  document.getElementById("gaugeProgress").style.stroke = "#2563eb";
});

// 4. Dark Mode Toggle (saved in localStorage too)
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

// 5. Sidebar Tab Switching
const navButtons = document.querySelectorAll(".nav-btn");
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const target = btn.getAttribute("data-tab");
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("tab-" + target).classList.add("active");
    document.getElementById("pageTitle").textContent =
      target === "scanner" ? "Dashboard" : "Practice Quiz";
  });
});

// 6. LocalStorage Scan History (keeps last 5 scans)
function saveScanToHistory(text, score, status, cssClass) {
  const history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  const preview = text.length > 44 ? text.slice(0, 44) + "..." : text;
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  history.unshift({ preview, time, score, status, cssClass });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 5)));
  renderHistory();
}

function renderHistory() {
  const tbody = document.getElementById("historyBody");
  const history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  if (history.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-row">No scans saved yet.</td></tr>';
    return;
  }

  tbody.innerHTML = history
    .map((row) => {
      const safePreview =
        typeof escapeHtml === "function" ? escapeHtml(row.preview) : row.preview;
      return `
        <tr>
          <td>${safePreview}</td>
          <td>${row.time}</td>
          <td><strong>${row.score} / 100</strong></td>
          <td><span class="status-pill ${row.cssClass}">${row.status}</span></td>
        </tr>`;
    })
    .join("");
}

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
});

// 7. Interactive Practice Quiz
function loadQuizQuestion() {
  const q = QUIZ_QUESTIONS[quizIdx];
  document.getElementById("quizMessageBox").textContent = `"${q.text}"`;
  document.getElementById("quizFeedback").classList.add("hidden");
  document.getElementById("quizNextBtn").classList.add("hidden");
  document.getElementById("quizSafeBtn").disabled = false;
  document.getElementById("quizScamBtn").disabled = false;
}

function answerQuiz(userSaidScam) {
  const q = QUIZ_QUESTIONS[quizIdx];
  const isRight = userSaidScam === q.isScam;
  quizAnswered += 1;
  if (isRight) quizCorrect += 1;

  document.getElementById("quizScoreBadge").textContent =
    `Score: ${quizCorrect} / ${quizAnswered}`;

  const fb = document.getElementById("quizFeedback");
  fb.textContent = (isRight ? "Correct! " : "Not quite! ") + q.explanation;
  fb.style.borderLeftColor = isRight ? "#16a34a" : "#dc2626";
  fb.classList.remove("hidden");

  document.getElementById("quizSafeBtn").disabled = true;
  document.getElementById("quizScamBtn").disabled = true;
  document.getElementById("quizNextBtn").classList.remove("hidden");
}

document.getElementById("quizSafeBtn").addEventListener("click", () => answerQuiz(false));
document.getElementById("quizScamBtn").addEventListener("click", () => answerQuiz(true));
document.getElementById("quizNextBtn").addEventListener("click", () => {
  quizIdx = (quizIdx + 1) % QUIZ_QUESTIONS.length;
  loadQuizQuestion();
});

// Initialize on page load
renderHistory();
loadQuizQuestion();
