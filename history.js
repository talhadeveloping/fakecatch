/*
 * FakeCatch — Member 3: Suneel Kumar (2640263)
 * Role: History Storage, scan_history.txt Export & Practice Quiz
 * Concepts: localStorage, JSON, try-catch error handling, loops,
 *           file download (Blob API -> scan_history.txt).
 */

const HISTORY_KEY = "fakecatch_web_history_v1";

// Safely read records from browser storage with error handling
function loadScanRecords() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    showHistoryStatus("Could not read saved history from browser storage.");
    return [];
  }
}

// Save scanned message, risk score, and verdict
function saveScanRecord(message, score, status, cssClass) {
  try {
    const records = loadScanRecords();
    const preview = message.length > 50 ? message.slice(0, 50) + "..." : message;
    const timestamp = new Date().toLocaleString([], {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
    });

    records.unshift({ message, preview, timestamp, score, status, cssClass });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 20)));
    renderHistory();
  } catch (err) {
    showHistoryStatus("Error saving scan record. Browser storage may be full.");
  }
}

function showHistoryStatus(text) {
  const box = document.getElementById("historyStatus");
  box.textContent = text;
  box.classList.remove("hidden");
}

// Display previous scan records in table using a loop
function renderHistory() {
  const tbody = document.getElementById("historyBody");
  const records = loadScanRecords();

  if (records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-row">No scan records saved yet.</td></tr>';
    return;
  }

  let rowsHtml = "";
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const safeText = typeof escapeHtml === "function" ? escapeHtml(r.preview) : r.preview;
    rowsHtml += `
      <tr>
        <td>${safeText}</td>
        <td>${r.timestamp}</td>
        <td><strong>${r.score} / 100</strong></td>
        <td><span class="status-pill ${r.cssClass}">${r.status}</span></td>
      </tr>`;
  }
  tbody.innerHTML = rowsHtml;
}

// Export all saved records as a real downloadable scan_history.txt file
function downloadScanHistoryTxt() {
  const records = loadScanRecords();
  if (records.length === 0) {
    showHistoryStatus("No records to export yet. Scan at least one message first.");
    return;
  }

  let content = "=== FakeCatch Scan History Log ===\n";
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    content += "----------------------------------------\n";
    content += "Date/Time  : " + r.timestamp + "\n";
    content += "Message    : " + r.message + "\n";
    content += "Risk Score : " + r.score + " / 100\n";
    content += "Verdict    : " + r.status + "\n";
  }

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "scan_history.txt";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showHistoryStatus("Downloaded scan_history.txt (" + records.length + " record(s)).");
}

document.getElementById("downloadTxtBtn").addEventListener("click", downloadScanHistoryTxt);

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
  showHistoryStatus("All scan history cleared.");
});

// Interactive Practice Quiz (bonus feature for demo day)
const QUIZ_ITEMS = [
  {
    text: "CONGRATULATIONS! You are a lucky winner of Rs. 50,000 prize. Send your OTP and CNIC to claim!",
    isScam: true,
    note: "Scam! Legitimate organizations never ask for OTP or CNIC to claim unexpected prizes."
  },
  {
    text: "Hey, our AICT class starts at 10 AM tomorrow. Please bring your project files on a USB.",
    isScam: false,
    note: "Safe! Normal reminder with zero threats, links, or credential requests."
  },
  {
    text: "URGENT: Your card is suspended. Verify account at http://secure-check.xyz immediately!",
    isScam: true,
    note: "Scam! Combines urgency, verify account threat, http://, and a suspicious .xyz domain."
  }
];

let qIdx = 0;
let qRight = 0;
let qTotal = 0;

function renderQuiz() {
  document.getElementById("quizMessageBox").textContent = '"' + QUIZ_ITEMS[qIdx].text + '"';
  document.getElementById("quizFeedback").classList.add("hidden");
  document.getElementById("quizNextBtn").classList.add("hidden");
  document.getElementById("quizSafeBtn").disabled = false;
  document.getElementById("quizScamBtn").disabled = false;
}

function submitQuiz(userPickedScam) {
  const item = QUIZ_ITEMS[qIdx];
  const correct = userPickedScam === item.isScam;
  qTotal++;
  if (correct) qRight++;

  document.getElementById("quizScoreBadge").textContent = "Score: " + qRight + " / " + qTotal;
  const fb = document.getElementById("quizFeedback");
  fb.textContent = (correct ? "Correct! " : "Not quite! ") + item.note;
  fb.style.borderLeftColor = correct ? "#16a34a" : "#dc2626";
  fb.classList.remove("hidden");
  document.getElementById("quizSafeBtn").disabled = true;
  document.getElementById("quizScamBtn").disabled = true;
  document.getElementById("quizNextBtn").classList.remove("hidden");
}

document.getElementById("quizSafeBtn").addEventListener("click", () => submitQuiz(false));
document.getElementById("quizScamBtn").addEventListener("click", () => submitQuiz(true));
document.getElementById("quizNextBtn").addEventListener("click", () => {
  qIdx = (qIdx + 1) % QUIZ_ITEMS.length;
  renderQuiz();
});

// Initialize on load
renderHistory();
renderQuiz();
