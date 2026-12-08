// Dedicated surprise pages viewer backed by surprise-pages.json and second password gate.
const {
  SURPRISE_UNLOCK_KEY,
  isReleased,
  initReleaseTimer,
  getSavedFlag,
  saveFlag,
  loadAppConfig,
} = window.ForAnkuConfig;

const surprisePageGate = document.getElementById("surprisePageGate");
const surpriseGateForm = document.getElementById("surpriseGateForm");
const surprisePagePassword = document.getElementById("surprisePagePassword");
const surpriseGateError = document.getElementById("surpriseGateError");

const surprisePageContent = document.getElementById("surprisePageContent");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const pageIndicator = document.getElementById("pageIndicator");

const DEFAULT_SURPRISE_PAGES = [
  {
    label: "",
    title: "Aje tari badhi wish puri karis",
    photo: "",
    paragraphs: ["kai kai wish che bol"],
    footer: ""
  },
  {
    label: "",
    title: "Aa photo recreate karvo che ?",
    photo: "assets/images/photo-1.jpg",
    paragraphs: ["bol"],
    footer: ""
  },
  {
    label: "",
    title: "K Hug jove che tight valu ?",
    photo: "",
    paragraphs: ["🫂"],
    footer: ""
  },
  {
    label: "",
    title: "K Pippar jove che 😂",
    photo: "",
    paragraphs: [" smaji gai ne pippar ma seni vaat karu chu a"],
    footer: ""
  },
  {
    label: "",
    title: "K bov badhi vato karvi che ?",
    photo: "",
    paragraphs: [""],
    footer: ""
  },
  {
    label: "",
    title: "K long ride pr javu che bike ma ?",
    photo: "",
    paragraphs: ["Apde jem last time gaya hata and rasto bghuli gaya hata"],
    footer: ""
  },
  {
    label: "",
    title: "Bol baka bol su jove che ?",
    photo: "",
    paragraphs: [""],
    footer: ""
  },
  {
    label: "",
    title: "Jove che aa badhu to ha k na k?",
    photo: "",
    paragraphs: ["Bolvu padse mane sambhlay e rite bol bol bol baku bol jove che badhu k nai"],
    footer: "",
    theme: "red"
  },
  {
    label: "",
    title: "Tho mali jase",
    photo: "",
    paragraphs: ["Ha barabar samji tu j vichare che e j surprise che next lage ma khabar padi jase"],
    footer: ""
  },
  {
    label: "",
    title: "Uper jo",
    photo: "",
    paragraphs: [""],
    footer: ""
  }
];

let surprisePages = null;
let currentPage = 0;

async function loadSurprisePages() {
  if (surprisePages) return surprisePages;

  try {
    const response = await fetch(`surprise-pages.json?t=${Date.now()}`, { cache: "no-store" });
    if (response.ok) {
      let data;
      try {
        data = await response.json();
      } catch (_) {
        surprisePages = [
          {
            label: "JSON Error",
            title: "Could not read surprise-pages.json",
            paragraphs: [
              "There is a syntax error in surprise-pages.json (for example, a missing comma between pages). Fix the JSON formatting and refresh this page."
            ],
            footer: ""
          }
        ];
        return surprisePages;
      }

      const list = Array.isArray(data) ? data : (data && Array.isArray(data.pages) ? data.pages : []);
      if (list.length > 0) {
        surprisePages = list;
        return surprisePages;
      }
    }
  } catch (_) {
    // Fall back to default pages when opened via file:// where fetch is blocked.
  }

  surprisePages = DEFAULT_SURPRISE_PAGES;
  return surprisePages;
}

function getPageParagraphs(page) {
  if (Array.isArray(page.paragraphs)) return page.paragraphs;
  if (Array.isArray(page.text)) return page.text;
  if (typeof page.text === "string" && page.text.trim()) return [page.text];
  return [];
}

function renderPage(index) {
  if (!surprisePages || surprisePages.length === 0 || !surprisePageContent) return;
  currentPage = Math.max(0, Math.min(index, surprisePages.length - 1));
  const page = surprisePages[currentPage] || {};
  const labelText = page.label ? String(page.label) : `Page ${String(currentPage + 1).padStart(2, "0")}`;
  const isRedPage = currentPage === 7 || String(page.theme || "").toLowerCase() === "red";

  document.body.classList.toggle("page-red", isRedPage);
  surprisePageContent.replaceChildren();

  const labelEl = document.createElement("p");
  labelEl.className = "note-page-label";
  labelEl.textContent = labelText;
  surprisePageContent.appendChild(labelEl);

  if (page.title) {
    const headingEl = document.createElement("h2");
    headingEl.className = "reader-title";
    headingEl.textContent = String(page.title);
    surprisePageContent.appendChild(headingEl);
  }

  const photoPath = typeof page.photo === "string" && page.photo.trim()
    ? page.photo.trim()
    : (typeof page.image === "string" ? page.image.trim() : "");
  if (photoPath) {
    const figureEl = document.createElement("figure");
    figureEl.className = "reader-photo";
    const imgEl = document.createElement("img");
    imgEl.src = photoPath;
    imgEl.alt = page.photoAlt ? String(page.photoAlt) : (page.title ? String(page.title) : labelText);
    imgEl.loading = "lazy";
    imgEl.addEventListener("error", () => figureEl.remove());
    figureEl.appendChild(imgEl);

    if (page.photoCaption) {
      const captionEl = document.createElement("figcaption");
      captionEl.textContent = String(page.photoCaption);
      figureEl.appendChild(captionEl);
    }
    surprisePageContent.appendChild(figureEl);
  }

  for (const text of getPageParagraphs(page)) {
    const trimmed = String(text).trim();
    if (!trimmed) continue;
    const pEl = document.createElement("p");
    pEl.className = "reader-paragraph";
    pEl.textContent = String(text);
    surprisePageContent.appendChild(pEl);
  }

  if (page.footer) {
    const footerEl = document.createElement("p");
    footerEl.className = "note-end";
    footerEl.textContent = String(page.footer);
    surprisePageContent.appendChild(footerEl);
  }

  if (pageIndicator) {
    pageIndicator.textContent = `Page ${currentPage + 1} of ${surprisePages.length}`;
  }
  if (prevPageBtn) {
    prevPageBtn.disabled = currentPage === 0;
  }
  if (nextPageBtn) {
    nextPageBtn.disabled = currentPage >= surprisePages.length - 1;
  }
}

async function openReader() {
  if (!isReleased()) return;
  document.body.classList.remove("locked");
  if (surprisePageGate) {
    surprisePageGate.hidden = true;
  }
  saveFlag(SURPRISE_UNLOCK_KEY);
  await loadSurprisePages();
  renderPage(currentPage);
}

if (prevPageBtn) {
  prevPageBtn.addEventListener("click", () => {
    renderPage(currentPage - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (nextPageBtn) {
  nextPageBtn.addEventListener("click", () => {
    renderPage(currentPage + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

document.addEventListener("keydown", (event) => {
  if (document.body.classList.contains("locked")) return;
  if (event.key === "ArrowLeft") renderPage(currentPage - 1);
  if (event.key === "ArrowRight") renderPage(currentPage + 1);
});

if (surpriseGateForm) {
  surpriseGateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isReleased()) return;
    const entered = surprisePagePassword ? surprisePagePassword.value.trim() : "";
    const { surprisePassword } = await loadAppConfig();

    if (!surprisePassword) {
      if (surpriseGateError) {
        surpriseGateError.textContent = "Surprise password configuration is missing. Check .env or password-config.js.";
      }
      return;
    }

    if (entered === surprisePassword) {
      if (surpriseGateError) surpriseGateError.textContent = "";
      await openReader();
    } else {
      if (surpriseGateError) surpriseGateError.textContent = "That isn't the surprise word. Try again, my love. ♡";
      if (surprisePagePassword) {
        surprisePagePassword.value = "";
        surprisePagePassword.focus();
      }
    }
  });
}

initReleaseTimer(() => {
  if (getSavedFlag(SURPRISE_UNLOCK_KEY)) {
    openReader();
  } else {
    loadAppConfig();
  }
});
