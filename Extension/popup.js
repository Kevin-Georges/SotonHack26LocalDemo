const API_BASE = "http://localhost:2600";

const apiKeyInput = document.getElementById("apiKeyInput");
const statusDiv = document.getElementById("status");
const fetchBtn = document.getElementById("fetchBtn");
const unlockBtn = document.getElementById("unlockBtn");
const lockBtn = document.getElementById("lockBtn");

function setStatus(text, color = "#9aa0a6") {
  statusDiv.style.color = color;
  statusDiv.innerText = text;
}

async function fetchLatestTestKey() {
  try {
    const response = await fetch(`${API_BASE}/test-key`);
    const data = await response.json();

    if (response.ok && data.ok && data.key) {
      apiKeyInput.value = data.key;
      setStatus("Latest passed-test key loaded.", "#4ade80");
      return data.key;
    }

    setStatus("No passed-test key available yet.", "#9aa0a6");
    return "";
  } catch (error) {
    setStatus("Could not reach local server.", "#ff6b6b");
    return "";
  }
}

async function validateAndUnlock(key) {
  const response = await fetch(`${API_BASE}/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ key: key })
  });

  const data = await response.json();

  if (data.valid) {
    const unlockUntil = new Date().getTime() + (15 * 60 * 1000);

    chrome.storage.local.set({ cartUnlockedUntil: unlockUntil }, () => {
      setStatus("Success! Unlocking cart...", "#4ade80");

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
          chrome.tabs.reload(tabs[0].id);
          window.close();
        }
      });
    });
  } else {
    setStatus("Invalid or expired key.", "#ff6b6b");
  }
}

fetchBtn.addEventListener("click", async () => {
  setStatus("Checking for latest key...");
  await fetchLatestTestKey();
});

unlockBtn.addEventListener("click", async () => {
  let key = apiKeyInput.value.trim();

  if (!key) {
    setStatus("No key entered. Trying latest test key...");
    key = await fetchLatestTestKey();
  } else {
    setStatus("Checking your sobriety...");
  }

  if (!key) {
    return;
  }

  try {
    await validateAndUnlock(key);
  } catch (error) {
    console.error("Unlock error:", error);
    setStatus("Server error. Make sure app.py is running.", "#ff6b6b");
  }
});

lockBtn.addEventListener("click", () => {
  chrome.storage.local.remove("cartUnlockedUntil", () => {
    setStatus("Cart LOCKED. Refreshing page...", "#ff6b6b");

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.reload(tabs[0].id);
        window.close();
      }
    });
  });
});

// Auto-fetch latest key when popup opens
fetchLatestTestKey();