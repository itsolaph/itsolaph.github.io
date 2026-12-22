// Custom monochrome WebGL stipple-grain atmospheric field for olaph
// Renders a calm diagonal stipple-dust veil inside the 1px hairline frame,
// reacting subtly to pointer drift, active section, and Light/Dark polarity.

(() => {
  const canvas = document.getElementById("stipple-canvas");
  if (!canvas) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initLight = document.documentElement.getAttribute("data-theme") === "light" ? 1 : 0;
  const state = {
    light: initLight,
    targetLight: initLight,
    readDim: 0,
    targetReadDim: 0,
    shift: 0,
    targetShift: 0,
    mouseX: 0.52,
    mouseY: 0.48,
    targetMouseX: 0.52,
    targetMouseY: 0.48,
    running: true
  };

  window.OLAPH_STIPPLE = {
    setLight(isLight, instant) {
      state.targetLight = isLight ? 1 : 0;
      if (instant || prefersReduced) {
        state.light = state.targetLight;
        renderOnce();
      }
    },
    setSceneShift(val, isReadingView, instant) {
      state.targetShift = val;
      state.targetReadDim = isReadingView ? 1 : 0;
      if (instant || prefersReduced) {
        state.shift = state.targetShift;
        state.readDim = state.targetReadDim;
        renderOnce();
      }
    }
  };

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });

  if (!gl) {
    const ctx2d = canvas.getContext("2d");
    function drawFallback() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const w = canvas.width;
      const h = canvas.height;
      const isLight = state.targetLight > 0.5;
      ctx2d.fillStyle = isLight ? "#f1f0eb" : "#0b0b0b";
      ctx2d.fillRect(0, 0, w, h);
      const img = ctx2d.getImageData(0, 0, w, h);
      const data = img.data;
      const dim = state.targetReadDim > 0.5 ? 0.55 : 1.0;
      for (let y = 0; y < h; y += 2) {
        const ny = y / h;
        for (let x = 0; x < w; x += 2) {
          const nx = x / w;
          const diag = Math.sin(nx * 2.6 + ny * 2.1 + 0.7) * 0.5 + 0.5;
          const arc = Math.exp(-Math.pow((nx * 0.85 + ny * 0.65 - 0.85), 2) * 5.6);
          const density = Math.max(0, diag * arc * 0.42 * dim);
          if (Math.random() < density) {
            const c = isLight ? 72 : 210;
            const i = (y * w + x) * 4;
            data[i] = c;
            data[i + 1] = c;
            data[i + 2] = c - 4;
            data[i + 3] = 255;
          }
        }
      }
      ctx2d.putImageData(img, 0, 0);
    }
    window.addEventListener("resize", drawFallback);
    window.OLAPH_STIPPLE.setLight = (isLight) => { state.targetLight = isLight ? 1 : 0; drawFallback(); };
    window.OLAPH_STIPPLE.setSceneShift = (v, r) => { state.targetReadDim = r ? 1 : 0; drawFallback(); };
    drawFallback();
    return;
  }

  const vsSrc = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const fsSrc = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uLight;
    uniform float uReadDim;
    uniform float uShift;
    uniform vec2 uMouse;

    float hash21(vec2 p) {
      p = fract(p * vec2(234.34, 435.345));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.52;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p = rot * p * 2.02 + vec2(1.7, 9.2);
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
      vec2 p = (uv - 0.5) * aspect;

      vec2 mOff = (uMouse - 0.5) * 0.12;
      float t = uTime * 0.05;
      vec2 flow = p * 1.42 + vec2(t * 0.3 + uShift * 0.22, -t * 0.18) - mOff;

      float warp = fbm(flow + vec2(fbm(flow * 1.15 + t * 0.18), fbm(flow * 1.08 - t * 0.14)));
      // Sculpt a calm diagonal stipple ribbon across the open center-right while keeping copy zones quiet
      float arc = exp(-pow(length(p - vec2(-0.18 + mOff.x * 0.65, -0.26 + mOff.y * 0.65)) - 0.72, 2.0) * 9.5);
      float ribbon = exp(-pow((p.y + p.x * 0.48 - 0.04) + (warp - 0.5) * 0.42, 2.0) * 14.0);
      float leftQuiet = smoothstep(-0.88, -0.14, p.x);
      float noteQuiet = mix(1.0, smoothstep(0.16, 0.56, length(p - vec2(0.54, -0.34))), 0.62);
      float topRightVoid = smoothstep(0.12, 0.92, length(p - vec2(0.64, 0.46)));

      float density = clamp((arc * 0.46 + ribbon * 0.52) * (0.28 + 0.72 * leftQuiet) * noteQuiet * topRightVoid, 0.0, 1.0);
      density *= mix(1.0, 0.30, uReadDim);

      vec2 px = floor(gl_FragCoord.xy);
      float grainStatic = hash21(px + fract(uTime * 0.02) * 11.0);
      float grainFine = hash21(px * 0.5 + vec2(floor(uTime * 3.0) * 0.07, 1.3));
      float grain = mix(grainStatic, grainFine, 0.16);

      float stipple = step(grain, density * 0.52) * 0.54 + density * 0.12;

      vec3 darkBg = vec3(0.043, 0.043, 0.043);
      vec3 darkInk = vec3(0.86, 0.855, 0.835);
      vec3 colDark = mix(darkBg, darkInk, stipple * 0.28);

      vec3 lightBg = vec3(0.945, 0.941, 0.922);
      vec3 lightInk = vec3(0.16, 0.155, 0.145);
      vec3 colLight = mix(lightBg, lightInk, stipple * 0.16);

      vec3 col = mix(colDark, colLight, uLight);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uLight = gl.getUniformLocation(prog, "uLight");
  const uReadDim = gl.getUniformLocation(prog, "uReadDim");
  const uShift = gl.getUniformLocation(prog, "uShift");
  const uMouse = gl.getUniformLocation(prog, "uMouse");

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  let startMs = performance.now();
  function drawFrame(now) {
    resize();
    const elapsed = prefersReduced ? 4.2 : (now - startMs) * 0.001;
    state.light += (state.targetLight - state.light) * (prefersReduced ? 1 : 0.12);
    state.readDim += (state.targetReadDim - state.readDim) * (prefersReduced ? 1 : 0.09);
    state.shift += (state.targetShift - state.shift) * (prefersReduced ? 1 : 0.06);
    state.mouseX += (state.targetMouseX - state.mouseX) * 0.05;
    state.mouseY += (state.targetMouseY - state.mouseY) * 0.05;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, elapsed);
    gl.uniform1f(uLight, state.light);
    gl.uniform1f(uReadDim, state.readDim);
    gl.uniform1f(uShift, state.shift);
    gl.uniform2f(uMouse, state.mouseX, 1.0 - state.mouseY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function renderOnce() {
    drawFrame(performance.now());
  }

  window.addEventListener("pointermove", (e) => {
    state.targetMouseX = e.clientX / Math.max(window.innerWidth, 1);
    state.targetMouseY = e.clientY / Math.max(window.innerHeight, 1);
  }, { passive: true });

  window.addEventListener("resize", () => {
    resize();
    if (prefersReduced) renderOnce();
  });

  document.addEventListener("visibilitychange", () => {
    state.running = !document.hidden;
    if (state.running && !prefersReduced) requestAnimationFrame(loop);
  });

  function loop(now) {
    if (!state.running) return;
    drawFrame(now);
    requestAnimationFrame(loop);
  }

  resize();
  if (prefersReduced) {
    renderOnce();
  } else {
    requestAnimationFrame(loop);
  }
})();
