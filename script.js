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
      musicLabel.textContent = "Audio isn't supported here";
      return;
    }
    audioContext = new AudioContextClass();
  }
  if (isPlaying) {
    isPlaying = false;
    clearInterval(melodyTimer);
    await audioContext.suspend();
    musicLabel.textContent = "Play our melody";
    musicToggle.setAttribute("aria-pressed", "false");
  } else {
    await audioContext.resume();
    isPlaying = true;
    melodyTick();
    melodyTimer = setInterval(melodyTick, 850);
    musicLabel.textContent = "Pause our melody";
    musicToggle.setAttribute("aria-pressed", "true");
  }
}
musicToggle.addEventListener("click", toggleMusic);

// Wedding countdown: 26 January 2027, local device time.
function updateCountdown() {
  const target = new Date(2027, 0, 26, 0, 0, 0);
  const now = new Date();
  let diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    document.getElementById("countdownNote").textContent = "Our next chapter is here. ♡";
    ["days", "hours", "minutes", "seconds"].forEach(id => document.getElementById(id).textContent = "0");
    return;
  }
  const day = 86400000, hour = 3600000, minute = 60000;
  const days = Math.floor(diff / day); diff %= day;
  const hours = Math.floor(diff / hour); diff %= hour;
  const minutes = Math.floor(diff / minute);
  const seconds = Math.floor((diff % minute) / 1000);
  document.getElementById("days").textContent = days;
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Reveal sections as they enter the screen.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("visible"));
}

// The surprise is revealed only after she presses the button.
const surpriseButton = document.getElementById("surpriseButton");
const hiddenNote = document.getElementById("hiddenNote");
surpriseButton.addEventListener("click", () => {
  const opening = hiddenNote.hidden;
  hiddenNote.hidden = !opening;
  surpriseButton.setAttribute("aria-expanded", String(opening));
  surpriseButton.innerHTML = opening ? "Close your surprise <span>♡</span>" : "Open your surprise <span>♡</span>";
  if (opening) hiddenNote.scrollIntoView({ behavior: "smooth", block: "center" });
});