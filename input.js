/*
 * FakeCatch — Member 1: Talha Kayani (2640248)
 * Menu switching, user input, and simple validation.
 */

const tabScanBtn = document.querySelector("#tabScanBtn");
const tabHistoryBtn = document.querySelector("#tabHistoryBtn");
const scanSection = document.querySelector("#scanSection");
const historySection = document.querySelector("#historySection");

const msgInput = document.querySelector("#msgInput");
const charCount = document.querySelector("#charCount");
const errorMsg = document.querySelector("#errorMsg");
const scanBtn = document.querySelector("#scanBtn");
const exampleBtn = document.querySelector("#exampleBtn");
const clearBtn = document.querySelector("#clearBtn");

const EXAMPLES = [
  "Hi Mom, I reached home safely from university. See you at dinner!",
  "Congratulations! You won a prize. Click here at http://claim-now.click",
  "URGENT! Your bank account is blocked. Send code or OTP to verify account at http://bank-verify.xyz"
];
let exampleIndex = 0;

// Menu button: show Scan Message
tabScanBtn.addEventListener("click", () => {
  scanSection.classList.remove("d-none");
  historySection.classList.add("d-none");
  tabScanBtn.className = "btn btn-light btn-sm fw-semibold";
  tabHistoryBtn.className = "btn btn-outline-light btn-sm fw-semibold";
});

// Menu button: show Scan History
tabHistoryBtn.addEventListener("click", () => {
  scanSection.classList.add("d-none");
  historySection.classList.remove("d-none");
  tabHistoryBtn.className = "btn btn-light btn-sm fw-semibold";
  tabScanBtn.className = "btn btn-outline-light btn-sm fw-semibold";
  showHistory();
});

// Update character count while typing
msgInput.addEventListener("input", () => {
  charCount.textContent = `${msgInput.value.length} / 2000 characters`;
  errorMsg.textContent = "";
});

// Load a sample message
exampleBtn.addEventListener("click", () => {
  msgInput.value = EXAMPLES[exampleIndex];
  exampleIndex = (exampleIndex + 1) % EXAMPLES.length;
  charCount.textContent = `${msgInput.value.length} / 2000 characters`;
  errorMsg.textContent = "";
});

// Clear the input box and result area
clearBtn.addEventListener("click", () => {
  msgInput.value = "";
  charCount.textContent = "0 / 2000 characters";
  errorMsg.textContent = "";
  resetResultUI();
});

// Check input, run scan, and save result
scanBtn.addEventListener("click", () => {
  const message = msgInput.value.trim();

  if (message === "") {
    errorMsg.textContent = "Please type or paste a message first.";
    return;
  }
  if (message.length < 4) {
    errorMsg.textContent = "Message is too short.";
    return;
  }

  errorMsg.textContent = "";
  const result = scanMessage(message);
  saveScan(message, result.score, result.verdict);
});
