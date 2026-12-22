// Navigation, category filtering, and Light / Dark / Monospaced toggles for olaph

(() => {
  document.body.classList.add("js-ready");

  const VIEWS = ["home", "wins", "works", "info", "links"];
  const SCENE_SHIFTS = { home: 0, wins: 1.4, works: 2.7, info: 3.9, links: 5.1 };

  const rootEl = document.documentElement;
  const stageEl = document.getElementById("stage");
  const scrollRailEl = document.getElementById("scroll-rail");
  const scrollThumbEl = document.getElementById("scroll-thumb");
  const navLinks = Array.from(document.querySelectorAll("[data-view-link]"));
  const viewSections = Array.from(document.querySelectorAll("[data-view]"));
  const btnLight = document.getElementById("toggle-light");
  const btnDark = document.getElementById("toggle-dark");
  const btnMono = document.getElementById("toggle-mono");

  // Theme & font toggles
  function applyTheme(theme, instant) {
    const isLight = theme === "light";
    rootEl.setAttribute("data-theme", isLight ? "light" : "dark");
    btnLight.setAttribute("aria-pressed", String(isLight));
    btnDark.setAttribute("aria-pressed", String(!isLight));
    try { localStorage.setItem("olaph-theme", isLight ? "light" : "dark"); } catch {}
    if (window.OLAPH_STIPPLE) window.OLAPH_STIPPLE.setLight(isLight, instant);
  }

  function applyMono(isMono) {
    rootEl.setAttribute("data-mono", isMono ? "true" : "false");
    btnMono.setAttribute("aria-pressed", String(isMono));
    try { localStorage.setItem("olaph-mono", isMono ? "true" : "false"); } catch {}
  }

  let savedTheme = "dark";
  let savedMono = false;
  try {
    savedTheme = localStorage.getItem("olaph-theme") || "dark";
    savedMono = localStorage.getItem("olaph-mono") === "true";
  } catch {}

  const urlParams = new URLSearchParams(location.search);
  if (urlParams.get("theme") === "light") savedTheme = "light";
  if (urlParams.get("theme") === "dark") savedTheme = "dark";
  if (urlParams.get("mono") === "1") savedMono = true;
  if (urlParams.get("mono") === "0") savedMono = false;

  applyTheme(savedTheme, true);
  applyMono(savedMono);

  btnLight.addEventListener("click", () => applyTheme("light", false));
  btnDark.addEventListener("click", () => applyTheme("dark", false));
  btnMono.addEventListener("click", () => applyMono(rootEl.getAttribute("data-mono") !== "true"));

  // View router (#home, #wins, #works, #info, #links)
  function resolveView(raw) {
    const clean = (raw || "").replace(/^#/, "").toLowerCase();
    return VIEWS.includes(clean) ? clean : "home";
  }

  function showView(viewId, pushHash) {
    const target = resolveView(viewId);
    viewSections.forEach((sec) => {
      const match = sec.dataset.view === target;
      sec.hidden = !match;
      if (match) {
        sec.classList.add("entering");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => sec.classList.remove("entering"));
        });
      }
    });

    navLinks.forEach((link) => {
      const match = link.dataset.viewLink === target;
      if (match) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (stageEl) stageEl.scrollTop = 0;
    requestAnimationFrame(updateScrollHairline);
    if (window.OLAPH_STIPPLE) {
      window.OLAPH_STIPPLE.setSceneShift(SCENE_SHIFTS[target] || 0, target !== "home", !pushHash);
    }

    if (pushHash) {
      const nextHash = target === "home" ? "" : `#${target}`;
      if (history.replaceState) {
        history.replaceState(null, "", nextHash || location.pathname + location.search);
      } else {
        location.hash = nextHash;
      }
    }
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-view-link]");
    if (!trigger) return;
    e.preventDefault();
    showView(trigger.dataset.viewLink, true);
  });

  window.addEventListener("hashchange", () => {
    showView(location.hash, false);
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
      if (worksCountEl) worksCountEl.textContent = `${visible} public works`;
      requestAnimationFrame(updateScrollHairline);
    });
  });

  // Minimal 1px scroll hairline synced with the inner stage scroll
  function updateScrollHairline() {
    if (!stageEl || !scrollRailEl || !scrollThumbEl) return;
    const maxScroll = stageEl.scrollHeight - stageEl.clientHeight;
    if (maxScroll <= 8 || window.innerWidth <= 860) {
      scrollRailEl.classList.remove("is-visible");
      return;
    }
    const railH = scrollRailEl.clientHeight || 1;
    const ratio = stageEl.clientHeight / stageEl.scrollHeight;
    const thumbH = Math.max(28, Math.round(railH * ratio));
    const travel = Math.max(0, railH - thumbH);
    const offset = Math.round((stageEl.scrollTop / maxScroll) * travel);
    scrollThumbEl.style.height = `${thumbH}px`;
    scrollThumbEl.style.transform = `translateY(${offset}px)`;
    scrollRailEl.classList.add("is-visible");
  }

  if (stageEl) {
    stageEl.addEventListener("scroll", updateScrollHairline, { passive: true });
    stageEl.addEventListener("toggle", () => requestAnimationFrame(updateScrollHairline), true);
  }
  window.addEventListener("resize", () => requestAnimationFrame(updateScrollHairline), { passive: true });

  showView(location.hash || urlParams.get("view") || "home", false);
  requestAnimationFrame(updateScrollHairline);
})();
