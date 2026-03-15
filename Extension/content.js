console.log("Impulse Guard is active. Scanning for checkout buttons...");

const API_BASE = "http://localhost:2600";

// --- CONFIGURATION ---
const TEST_MODE = true;
const DANGER_START = 22;
const DANGER_END = 4;

function checkCartStatus() {
  const currentHour = new Date().getHours();
  const isDangerTime = currentHour >= DANGER_START || currentHour < DANGER_END;

  if (!TEST_MODE && !isDangerTime) {
    console.log("Safe hours. Shopping allowed.");
    return;
  }

  chrome.storage.local.get(["cartUnlockedUntil"], (result) => {
    const now = new Date().getTime();
    const unlockedUntil = result.cartUnlockedUntil || 0;

    if (now < unlockedUntil) {
      console.log("Valid unlock state found. Proceed to checkout.");
    } else {
      console.log("No valid unlock state. Initiating lockdown.");
      setInterval(lockTheCart, 1000);
    }
  });
}

function lockTheCart() {
  const selectors = [
    '[name="proceedToRetailCheckout"]',
    '#buy-now-button',
    'input[aria-labelledby="submit.buy-now-announce"]'
  ];

  selectors.forEach(selector => {
    const buttons = document.querySelectorAll(selector);

    buttons.forEach(button => {
      if (button.getAttribute("data-locked") === "true") return;

      button.disabled = true;
      button.style.cursor = "not-allowed";
      button.setAttribute("data-locked", "true");

      button.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        alert("Impulse Guard: Pass the sobriety test first.");
      }, true);

      const parentInner = button.closest(".a-button-inner");

      if (parentInner) {
        parentInner.style.setProperty("background-color", "#7a2e2e", "important");
        parentInner.style.setProperty("background-image", "none", "important");
        parentInner.style.setProperty("box-shadow", "none", "important");

        const textSpan = parentInner.querySelector(".a-button-text");

        if (textSpan) {
          textSpan.innerText = "Locked";
          textSpan.style.setProperty("color", "#ffffff", "important");
          textSpan.style.setProperty("font-weight", "normal", "important");
          textSpan.style.setProperty("letter-spacing", "0.3px", "important");
        }
      } else {
        button.style.setProperty("background-color", "#7a2e2e", "important");
        button.style.setProperty("color", "#ffffff", "important");

        if (button.tagName === "INPUT") {
          button.value = "LOCKED";
        }
      }

      console.log("Button successfully locked and styled.");
    });
  });
}

checkCartStatus();