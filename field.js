// Original 10-track monochrome verification-signal trace for olaph
// Encodes each of the 10 verified wins as a distinct architectural timing/signal pattern
// across the middle lane of .trace-board, with a quiet sweeping verification cursor.

(() => {
  const board = document.getElementById("trace-board");
  const canvas = document.getElementById("trace-canvas");
  if (!board || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rows = Array.from(board.querySelectorAll(".trace-row"));
  const lanes = rows.map((r) => r.querySelector(".trace-lane"));

  const state = {
    dark: document.documentElement.getAttribute("data-theme") === "dark",
    hoverRow: -1,
    pointerRatio: -1,
    running: true
  };

  window.OLAPH_TRACE = {
    setTheme(isDark) {
      state.dark = isDark;
      if (prefersReduced) draw(0.42);
    }
  };

  let cssW = 500;
  let cssH = 360;
  let laneRects = [];

  function measure() {
    const br = board.getBoundingClientRect();
    cssW = Math.max(1, Math.round(br.width));
    cssH = Math.max(1, Math.round(br.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(cssH * dpr);
    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    laneRects = lanes.map((el) => {
      if (!el) return { x: 0, y: 0, w: 0, h: 0 };
      const r = el.getBoundingClientRect();
      return { x: r.left - br.left, y: r.top - br.top, w: r.width, h: r.height };
    });
  }

  // Distinct deterministic signal glyph per verified win (0..8)
  function drawTrack(idx, rect, scanX, active, rgb) {
    const { x, y, w, h } = rect;
    if (w < 16) return;
    const midY = y + h * 0.5;
    const baseA = active ? 0.88 : 0.56;
    const faintA = active ? 0.34 : 0.18;

    // Quiet baseline rail
    ctx.beginPath();
    ctx.moveTo(x, midY);
    ctx.lineTo(x + w, midY);
    ctx.strokeStyle = `rgba(${rgb}, ${faintA})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = `rgba(${rgb}, ${baseA})`;
    ctx.fillStyle = `rgba(${rgb}, ${baseA})`;
    ctx.lineWidth = active ? 1.5 : 1.15;

    if (idx === 0) {
      // Second Thoughts ($7k, 2nd global): reasoning trace step curve + 2 strong verification peaks
      ctx.beginPath();
      const pts = [0.06, 0.22, 0.31, 0.48, 0.62, 0.78, 0.9];
      const hts = [0.22, 0.68, 0.3, 0.85, 0.42, 0.92, 0.35];
      for (let i = 0; i < pts.length; i++) {
        const px = x + w * pts[i];
        const ph = h * 0.42 * hts[i];
        ctx.moveTo(px, midY - ph);
        ctx.lineTo(px, midY + ph);
      }
      ctx.stroke();
      ctx.fillRect(x + w * 0.76, midY - h * 0.38, Math.max(3, w * 0.03), h * 0.76);
    } else if (idx === 1) {
      // x429 (1st place): 429 congestion ticks overtaken by clean priority jump
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const px = x + w * (0.08 + i * 0.09);
        ctx.moveTo(px, midY - 3);
        ctx.lineTo(px, midY + 3);
      }
      ctx.moveTo(x + w * 0.58, midY);
      ctx.lineTo(x + w * 0.66, midY - h * 0.36);
      ctx.lineTo(x + w * 0.92, midY - h * 0.36);
      ctx.stroke();
      ctx.fillRect(x + w * 0.9, midY - h * 0.36 - 2, 4, 4);
    } else if (idx === 2) {
      // Cardinal S2 (#1 / 6,996, +495%): stepped compounding climb peaking at right
      ctx.beginPath();
      const steps = [0.04, 0.18, 0.32, 0.46, 0.6, 0.74, 0.88, 0.96];
      const vals = [0.35, 0.24, 0.14, 0.04, -0.08, -0.2, -0.32, -0.38];
      ctx.moveTo(x + w * steps[0], midY + h * vals[0]);
      for (let i = 1; i < steps.length; i++) {
        ctx.lineTo(x + w * steps[i], midY + h * vals[i - 1]);
        ctx.lineTo(x + w * steps[i], midY + h * vals[i]);
      }
      ctx.stroke();
    } else if (idx === 3) {
      // Base Everest & Plether (8/8 confirmed): exact 8 solid verification ticks
      const count = 8;
      for (let i = 0; i < count; i++) {
        const px = x + w * (0.12 + (i / (count - 1)) * 0.76);
        const tall = i === 0 || i === 1 || i === 7 ? h * 0.38 : h * 0.24;
        ctx.fillRect(px - 1, midY - tall, 2, tall * 2);
      }
    } else if (idx === 4) {
      // Tari Ootle Consensus Halt (GHSA): steady consensus rhythm halted by one Byzantine gap
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        if (i >= 6 && i <= 8) continue; // halt window
        const px = x + w * (0.06 + i * 0.08);
        ctx.moveTo(px, midY - h * 0.28);
        ctx.lineTo(px, midY + h * 0.28);
      }
      ctx.stroke();
      // Bracket the halt window
      ctx.beginPath();
      ctx.moveTo(x + w * 0.51, midY - h * 0.34);
      ctx.lineTo(x + w * 0.73, midY - h * 0.34);
      ctx.stroke();
    } else if (idx === 5) {
      // Fieldnote (#5 / 2,139): sparse high-precision catalyst spikes
      const spikes = [0.16, 0.44, 0.71, 0.89];
      ctx.beginPath();
      for (const s of spikes) {
        const px = x + w * s;
        ctx.moveTo(px, midY + 2);
        ctx.lineTo(px, midY - h * 0.38);
      }
      ctx.stroke();
      for (const s of spikes) {
        ctx.fillRect(x + w * s - 1.5, midY - h * 0.38 - 1.5, 3, 3);
      }
    } else if (idx === 6) {
      // safe-swap (7th / ~1,000): destructive spike intercepted and mirrored cleanly into a reversible safe twin
      ctx.beginPath();
      ctx.moveTo(x + w * 0.14, midY);
      ctx.lineTo(x + w * 0.34, midY - h * 0.36);
      ctx.lineTo(x + w * 0.44, midY);
      ctx.moveTo(x + w * 0.52, midY);
      ctx.lineTo(x + w * 0.64, midY + h * 0.28);
      ctx.lineTo(x + w * 0.86, midY + h * 0.28);
      ctx.stroke();
      ctx.fillRect(x + w * 0.47, midY - h * 0.3, 2, h * 0.6);
      ctx.fillRect(x + w * 0.85, midY + h * 0.28 - 2, 4, 4);
    } else if (idx === 7) {
      // Taskmarket & make.fun: discrete settled blocks across timeline
      const bars = [[0.08, 0.14], [0.3, 0.18], [0.58, 0.12], [0.78, 0.14]];
      for (const [start, len] of bars) {
        ctx.fillRect(x + w * start, midY - 3, Math.max(4, w * len), 6);
      }
    } else if (idx === 8) {
      // Open-Source Merge & Finalists: clean branch fork joining main + two honor ticks
      ctx.beginPath();
      ctx.moveTo(x + w * 0.12, midY - h * 0.3);
      ctx.lineTo(x + w * 0.36, midY - h * 0.3);
      ctx.lineTo(x + w * 0.46, midY);
      ctx.moveTo(x + w * 0.66, midY - h * 0.26);
      ctx.lineTo(x + w * 0.66, midY + h * 0.26);
      ctx.moveTo(x + w * 0.84, midY - h * 0.26);
      ctx.lineTo(x + w * 0.84, midY + h * 0.26);
      ctx.stroke();
      ctx.fillRect(x + w * 0.46 - 2, midY - 2, 4, 4);
    } else {
      // RedSentinel (Walrus S9): round-by-round periodic metronome ticks
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const px = x + w * (0.1 + i * 0.1);
        const ph = i % 3 === 0 ? h * 0.32 : h * 0.16;
        ctx.moveTo(px, midY - ph);
        ctx.lineTo(px, midY + ph);
      }
      ctx.stroke();
    }

    // Highlight intersection pip when verification cursor crosses this lane
    if (scanX >= 0 && scanX <= 1) {
      const cx = x + w * scanX;
      ctx.fillStyle = `rgba(${rgb}, ${active ? 0.95 : 0.6})`;
      ctx.fillRect(cx - 1.5, midY - 1.5, 3, 3);
    }
  }

  function draw(scanRatio) {
    ctx.clearRect(0, 0, cssW, cssH);
    const rgb = state.dark ? "242, 240, 232" : "20, 20, 18";

    const activeScan = state.pointerRatio >= 0 ? state.pointerRatio : scanRatio;

    // Quiet single vertical verification plumb-line across the center lane column
    if (laneRects.length && laneRects[0].w > 16) {
      const lx = laneRects[0].x + laneRects[0].w * activeScan;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, cssH);
      ctx.strokeStyle = `rgba(${rgb}, ${state.pointerRatio >= 0 ? 0.28 : 0.14})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    for (let i = 0; i < laneRects.length; i++) {
      drawTrack(i, laneRects[i], activeScan, state.hoverRow === i, rgb);
    }
  }

  rows.forEach((row, idx) => {
    row.addEventListener("pointerenter", () => {
      state.hoverRow = idx;
      if (prefersReduced) draw(0.42);
    });
  });

  board.addEventListener("pointermove", (e) => {
    if (!laneRects.length || laneRects[0].w < 16) return;
    const br = board.getBoundingClientRect();
    const localX = e.clientX - br.left - laneRects[0].x;
    state.pointerRatio = Math.max(0, Math.min(1, localX / laneRects[0].w));
    if (prefersReduced) draw(state.pointerRatio);
  }, { passive: true });

  board.addEventListener("pointerleave", () => {
    state.hoverRow = -1;
    state.pointerRatio = -1;
    if (prefersReduced) draw(0.42);
  });

  window.addEventListener("resize", () => {
    measure();
    if (prefersReduced) draw(0.42);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    state.running = !document.hidden;
    if (state.running && !prefersReduced) requestAnimationFrame(loop);
  });

  let startMs = performance.now();
  function loop(now) {
    if (!state.running) return;
    const elapsed = (now - startMs) * 0.001;
    // Calm continuous left-to-right verification sweep every 10 seconds
    const scan = (elapsed / 10) % 1;
    draw(scan);
    requestAnimationFrame(loop);
  }

  measure();
  if (prefersReduced) {
    draw(0.42);
  } else {
    requestAnimationFrame(loop);
  }
})();
