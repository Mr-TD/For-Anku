// Password gate: LOVE_KEY is injected at build time from GitHub Actions secrets.
const passwordGate = document.getElementById("passwordGate");
const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("sitePassword");
const gateError = document.getElementById("gateError");
const expectedPassword = window.LOVE_KEY;

function unlockStory() {
  document.body.classList.remove("locked");
  passwordGate.hidden = true;
  sessionStorage.setItem("anku-story-unlocked", "yes");
}
if (sessionStorage.getItem("anku-story-unlocked") === "yes") {
  unlockStory();
}
passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!expectedPassword) {
    gateError.textContent = "The secret word hasn't been configured yet. Please try again later.";
    return;
  }
  if (passwordInput.value === expectedPassword) {
    gateError.textContent = "";
    unlockStory();
  } else {
    gateError.textContent = "That isn't quite right. Try again, my love. ♡";
    passwordInput.value = "";
    passwordInput.focus();
  }
});

[object Object]