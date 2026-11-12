const CONTACT_EMAIL = "lparavisini2@unl.edu";
const RECENT_PAPER_COUNT = 4;

// Contact buttons
async function copyEmail(button) {
  const originalLabel = button.textContent;
  button.disabled = true;

  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    button.textContent = "Email copied!";
    window.setTimeout(() => {
      button.textContent = originalLabel;
      button.disabled = false;
    }, 2500);
  } catch {
    button.textContent = CONTACT_EMAIL;
    button.disabled = false;
  }
}

// Research pipeline: keep one stage open at a time.
function togglePanel(panelElement) {
  const wasFlipped = panelElement.classList.contains("flipped");

  document.querySelectorAll("[data-toggle-panel]").forEach((panel) => {
    const flipped = panel === panelElement && !wasFlipped;
    panel.classList.toggle("flipped", flipped);
    panel.setAttribute("aria-pressed", String(flipped));
  });
}

// Publications: expand the remaining papers without leaving the page.
function togglePublications(button) {
  const expanded = button.getAttribute("aria-expanded") === "true";
  const list = document.getElementById(button.getAttribute("aria-controls"));

  list.querySelectorAll(".pub-entry").forEach((entry, index) => {
    entry.hidden = expanded && index >= RECENT_PAPER_COUNT;
  });
  button.setAttribute("aria-expanded", String(!expanded));
  button.textContent = expanded ? "Show more" : "Show less";
}

// Home news carousel
function initializeNewsCarousel() {
  const track = document.querySelector(".news-track");
  const items = document.querySelectorAll(".news-item");
  const previous = document.querySelector(".news-arrow-prev");
  const next = document.querySelector(".news-arrow-next");
  if (!track || !items.length || !previous || !next) return;

  let index = 0;
  function move(direction) {
    index = (index + direction + items.length) % items.length;
    track.style.transform = `translateX(-${index * 100}%)`;
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
}

// Every page loads this script after its content.
document.querySelectorAll("[data-copy-email]").forEach((button) => {
  button.setAttribute("aria-live", "polite");
  button.addEventListener("click", () => copyEmail(button));
});

document.querySelectorAll("[data-toggle-panel]").forEach((panel) => {
  panel.addEventListener("click", () => togglePanel(panel));
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      togglePanel(panel);
    }
  });
});

document.querySelectorAll("[data-toggle-publications]").forEach((button) => {
  button.addEventListener("click", () => togglePublications(button));
});

document.querySelectorAll("[data-close-contact]").forEach((button) => {
  button.addEventListener("click", () => {
    button.closest(".float-contact").hidden = true;
  });
});

initializeNewsCarousel();
