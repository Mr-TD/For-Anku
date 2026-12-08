// Simple password gate for the For Anku story.
const passwordGate = document.getElementById("passwordGate");
const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("sitePassword");
const gateError = document.getElementById("gateError");
const expectedPassword = "kuku";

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
  if (passwordInput.value.trim() === expectedPassword) {
    gateError.textContent = "";
    unlockStory();
  } else {
    gateError.textContent = "That isn't quite right. Try again, my love. ♡";
    passwordInput.value = "";
    passwordInput.focus();
  }
});
