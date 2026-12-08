// Main storybook page script: password gate, melody, countdown, scroll reveal, and surprise redirect.
const {
  STORY_UNLOCK_KEY,
  SURPRISE_UNLOCK_KEY,
  isReleased,
  initReleaseTimer,
  getSavedFlag,
  saveFlag,
  loadAppConfig,
} = window.ForAnkuConfig;

const passwordGate = document.getElementById("passwordGate");
const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("sitePassword");
const gateError = document.getElementById("gateError");

function showVisibleReveals() {
  document.querySelectorAll(".reveal").forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      item.classList.add("visible");
    }
  });
}

function unlockStory() {
  if (!isReleased()) return;
  document.body.classList.remove("locked");
  if (passwordGate) {
    passwordGate.hidden = true;
  }
  saveFlag(STORY_UNLOCK_KEY);
  window.requestAnimationFrame(showVisibleReveals);
}

if (passwordForm) {
  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isReleased()) return;
    const entered = passwordInput ? passwordInput.value.trim() : "";
    const { sitePassword } = await loadAppConfig();

    if (!sitePassword) {
      if (gateError) {
        gateError.textContent = "Password configuration is missing. Check .env or password-config.js.";
      }
      return;
    }

    if (entered === sitePassword) {
      if (gateError) gateError.textContent = "";
      unlockStory();
    } else {
      if (gateError) gateError.textContent = "That isn't quite right. Try again, my love. ♡";
      if (passwordInput) {
        passwordInput.value = "";
        passwordInput.focus();
      }
    }
  });
}

initReleaseTimer(() => {
  if (getSavedFlag(STORY_UNLOCK_KEY)) {
    unlockStory();
  } else {
    loadAppConfig();
  }
});

// A gentle, original Web Audio melody (no external music file or copyright issues).
// Browsers require a tap before audio can start.
let audioContext = null;
let melodyTimer = null;
let melodyStep = 0;
let isPlaying = false;
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const notes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];

function playNote(frequency, startTime, duration) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.045, startTime + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function melodyTick() {
  if (!audioContext || !isPlaying) return;
  const now = audioContext.currentTime;
  playNote(notes[melodyStep % notes.length], now, 0.75);
  if (melodyStep % 4 === 0) playNote(notes[(melodyStep + 2) % notes.length] / 2, now, 1.1);
  melodyStep++;
}

async function toggleMusic() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      if (musicLabel) musicLabel.textContent = "Audio isn't supported here";
      return;
    }
    audioContext = new AudioContextClass();
  }
  if (isPlaying) {
    isPlaying = false;
    clearInterval(melodyTimer);
    await audioContext.suspend();
    if (musicLabel) musicLabel.textContent = "Play our melody";
    musicToggle.setAttribute("aria-pressed", "false");
  } else {
    await audioContext.resume();
    isPlaying = true;
    melodyTick();
    melodyTimer = setInterval(melodyTick, 850);
    if (musicLabel) musicLabel.textContent = "Pause our melody";
    musicToggle.setAttribute("aria-pressed", "true");
  }
}

if (musicToggle) {
  musicToggle.addEventListener("click", toggleMusic);
}

// Wedding countdown: 26 January 2027, local device time.
function updateCountdown() {
  const target = new Date(2027, 0, 26, 0, 0, 0);
  const now = new Date();
  let diff = target.getTime() - now.getTime();
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  if (diff <= 0) {
    const noteEl = document.getElementById("countdownNote");
    if (noteEl) noteEl.textContent = "Our next chapter is here. ♡";
    [daysEl, hoursEl, minutesEl, secondsEl].forEach((el) => {
      el.textContent = "0";
    });
    return;
  }
  const day = 86400000, hour = 3600000, minute = 60000;
  const days = Math.floor(diff / day); diff %= day;
  const hours = Math.floor(diff / hour); diff %= hour;
  const minutes = Math.floor(diff / minute);
  const seconds = Math.floor((diff % minute) / 1000);
  daysEl.textContent = days;
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Reveal sections as they enter the screen.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// Second password gate opens the dedicated surprise.html pages site.
const surpriseButton = document.getElementById("surpriseButton");
const surpriseGate = document.getElementById("surpriseGate");
const surpriseForm = document.getElementById("surpriseForm");
const surprisePasswordInput = document.getElementById("surprisePassword");
const surpriseError = document.getElementById("surpriseError");

if (surpriseButton) {
  surpriseButton.addEventListener("click", () => {
    if (getSavedFlag(SURPRISE_UNLOCK_KEY)) {
      window.location.href = "surprise.html";
      return;
    }

    if (surpriseGate) {
      const openingGate = surpriseGate.hidden;
      surpriseGate.hidden = !openingGate;
      surpriseButton.setAttribute("aria-expanded", String(openingGate));
      if (openingGate && surprisePasswordInput) {
        surprisePasswordInput.focus();
      }
    }
  });
}

if (surpriseForm) {
  surpriseForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const entered = surprisePasswordInput ? surprisePasswordInput.value.trim() : "";
    const { surprisePassword } = await loadAppConfig();

    if (!surprisePassword) {
      if (surpriseError) {
        surpriseError.textContent = "Surprise password configuration is missing. Check .env or password-config.js.";
      }
      return;
    }

    if (entered === surprisePassword) {
      saveFlag(SURPRISE_UNLOCK_KEY);
      if (surpriseError) surpriseError.textContent = "";
      window.location.href = "surprise.html";
    } else {
      if (surpriseError) surpriseError.textContent = "That isn't the surprise word. Try again, my love. ♡";
      if (surprisePasswordInput) {
        surprisePasswordInput.value = "";
        surprisePasswordInput.focus();
      }
    }
  });
}
