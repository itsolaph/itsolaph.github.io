// Theme switcher, interactive trace jump-to-win, discipline filter, and active nav tracking

(() => {
  const rootEl = document.documentElement;
  const themeBtn = document.getElementById("theme-switch");
  const themeLabel = document.getElementById("theme-label");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    rootEl.setAttribute("data-theme", isDark ? "dark" : "light");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
    try { localStorage.setItem("olaph-theme-v3", isDark ? "dark" : "light"); } catch {}
    if (window.OLAPH_TRACE) window.OLAPH_TRACE.setTheme(isDark);
  }

  let initialTheme = "light";
  try {
    const stored = localStorage.getItem("olaph-theme-v3");
    if (stored === "dark" || stored === "light") initialTheme = stored;
    else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      initialTheme = "dark";
    }
  } catch {}

  const urlParams = new URLSearchParams(location.search);
  if (urlParams.get("theme") === "dark") initialTheme = "dark";
  if (urlParams.get("theme") === "light") initialTheme = "light";

  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  // Clicking any hero trace row jumps cleanly to that win and opens its proof details
  const traceRows = Array.from(document.querySelectorAll("[data-win-target]"));
  traceRows.forEach((row) => {
    row.addEventListener("click", (e) => {
      const targetId = row.dataset.winTarget;
      const detailsEl = document.getElementById(targetId);
      if (!detailsEl) return;
      e.preventDefault();
      detailsEl.open = true;
      detailsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", `#${targetId}`);
    });
  });

  // Works discipline filter
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const workRows = Array.from(document.querySelectorAll("[data-work-cat]"));
  const worksCountEl = document.getElementById("works-visible-count");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let visible = 0;
      workRows.forEach((row) => {
        const show = cat === "all" || row.dataset.workCat === cat;
        row.hidden = !show;
        if (show) visible += 1;
      });
      if (worksCountEl) {
        worksCountEl.textContent = visible === 1 ? "1 public work" : `${visible} public works`;
      }
    });
  });

  // Active nav anchor tracking
  const navItems = Array.from(document.querySelectorAll(".header-nav .nav-item"));
  const sections = ["wins", "works", "about", "links"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (obsEntries) => {
        obsEntries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navItems.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((sec) => io.observe(sec));
  }
})();
