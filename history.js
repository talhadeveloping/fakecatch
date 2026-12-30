/*
 * FakeCatch — Member 3: Suneel Kumar (2640263)
 * Save scan history in localStorage, display table, and export scan_history.txt.
 */

const STORAGE_KEY = "fakecatch_history";
const historyBody = document.querySelector("#historyBody");
const historyAlert = document.querySelector("#historyAlert");
const downloadBtn = document.querySelector("#downloadBtn");
const clearHistoryBtn = document.querySelector("#clearHistoryBtn");

// Show a small status note on the history page
function showNote(text) {
  historyAlert.textContent = text;
  historyAlert.classList.remove("d-none");
}

// Read saved scans safely using JSON.parse and try/catch
function readHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    showNote("Could not read saved history.");
    return [];
  }
}

// Save one new scan record
function saveScan(message, score, verdict) {
  try {
    const list = readHistory();
    const shortMsg = message.length > 50 ? message.slice(0, 50) + "..." : message;
    const dateTime = new Date().toLocaleString([], {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });

    list.unshift({ message, shortMsg, dateTime, score, verdict });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    showNote("Could not save scan record.");
  }
}

// Show all saved records in the table using createElement and textContent
function showHistory() {
  const list = readHistory();
  historyBody.textContent = "";

  if (list.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.className = "text-center text-muted py-3";
    td.textContent = "No scan records saved yet.";
    tr.append(td);
    historyBody.append(tr);
    return;
  }

  for (const item of list) {
    const tr = document.createElement("tr");

    const tdMsg = document.createElement("td");
    tdMsg.textContent = item.shortMsg;

    const tdTime = document.createElement("td");
    tdTime.textContent = item.dateTime;

    const tdScore = document.createElement("td");
    tdScore.className = "fw-bold";
    tdScore.textContent = `${item.score} / 100`;

    const tdVerdict = document.createElement("td");
    const badge = document.createElement("span");
    if (item.verdict === "High Risk") {
      badge.className = "badge bg-danger";
    } else if (item.verdict === "Suspicious") {
      badge.className = "badge bg-warning text-dark";
    } else {
      badge.className = "badge bg-success";
    }
    badge.textContent = item.verdict;
    tdVerdict.append(badge);

    tr.append(tdMsg, tdTime, tdScore, tdVerdict);
    historyBody.append(tr);
  }
}

// Download saved history as scan_history.txt
downloadBtn.addEventListener("click", () => {
  const list = readHistory();
  if (list.length === 0) {
    showNote("Scan at least one message before downloading.");
    return;
  }

  let text = "=== FakeCatch Scan History ===\n";
  for (const item of list) {
    text += "-----------------------------\n";
    text += `Date/Time  : ${item.dateTime}\n`;
    text += `Message    : ${item.message}\n`;
    text += `Risk Score : ${item.score} / 100\n`;
    text += `Verdict    : ${item.verdict}\n`;
  }

  const file = new Blob([text], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "scan_history.txt";
  link.click();
  showNote(`Downloaded scan_history.txt (${list.length} record(s)).`);
});

// Clear all saved history
clearHistoryBtn.addEventListener("click", () => {
  if (!confirm("Delete all saved scan history?")) {
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
  showHistory();
  showNote("Scan history cleared.");
});

// Load history when page starts
showHistory();
