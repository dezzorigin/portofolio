(function () {
  const section = document.getElementById("FluidShowcaseSection");
  const canvas = document.getElementById("fluidTypeCanvas");
  if (!section || !canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CONFIG = {
    lines: ["BUILD", "SECURE"],
    colors: ["#1e293b", "#f8fafc", "#cc2900", "#ff5e2b"],
    outline: [1.0, 1.0, 1.0, 0.24],
    bg: [10 / 255, 10 / 255, 12 / 255],
    spill: 0.16,
    linger: 1.0,
    swirl: 1.0,
    aberration: 50.0,
    fontFamily: '"Host Grotesk", "Inter", system-ui, sans-serif'
  };

  function hexToRgb01(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    depth: false,
    stencil: false,
    powerPreference: "high-performance"
  });

  if (!gl) {
    section.classList.add("is-fallback");
    return;
  }

  /* ========================================================================
     WebGL2 Shaders (#version 300 es): VERT, COPY, BLUR, PAINT, DISPLAY
     ======================================================================== */

  const VERT = `#version 300 es
    precision highp float;
    const vec2 POS[3] = vec2[3](
      vec2(-1.0, -1.0),
      vec2( 3.0, -1.0),
      vec2(-1.0,  3.0)
    );
    out vec2 vUv;
    void main() {
      vec2 p = POS[gl_VertexID];
      vUv = p * 0.5 + 0.5;
      gl_Position = vec4(p, 0.0, 1.0);
    }
  `;

  const COPY = `#version 300 es
    precision highp float;
    in vec2 vUv;
    uniform sampler2D uTex;
    uniform float uDecay;
    out vec4 fragColor;
    void main() {
      vec4 s = texture(uTex, vUv);
      vec2 vel = (s.rg - 0.5) * uDecay + 0.5;
      float dye = s.b * uDecay;
      float heat = s.a * (uDecay * 0.992);
      fragColor = vec4(vel, dye, heat);
    }
  `;

  const BLUR = `#version 300 es
    precision highp float;
    in vec2 vUv;
    uniform sampler2D uTex;
    uniform vec2 uTexel;
    uniform vec2 uDir;
    out vec4 fragColor;
    void main() {
      vec2 stepUv = uTexel * uDir;
      vec4 sum = texture(uTex, vUv) * 0.36;
      sum += texture(uTex, vUv + stepUv * 1.35) * 0.22;
      sum += texture(uTex, vUv - stepUv * 1.35) * 0.22;
      sum += texture(uTex, vUv + stepUv * 2.85) * 0.10;
      sum += texture(uTex, vUv - stepUv * 2.85) * 0.10;
      fragColor = sum;
    }
  `;

  const PAINT = `#version 300 es
    precision highp float;
    in vec2 vUv;
    uniform sampler2D uPrev;
    uniform vec2 uPoint;
    uniform vec2 uDelta;
    uniform float uRadius;
    uniform float uAspect;
    uniform float uSwirl;
    uniform float uTime;
    uniform float uDecay;
    uniform float uActive;
    out vec4 fragColor;

    void main() {
      // Advect slightly along stored velocity for liquid trail cohesion
      vec4 prevCenter = texture(uPrev, vUv);
      vec2 vel = (prevCenter.rg - 0.5) * 2.0;
      vec2 advUv = clamp(vUv - vel * 0.0085, 0.001, 0.999);
      vec4 s = texture(uPrev, advUv);

      vec2 storedVel = (s.rg - 0.5) * uDecay;
      float dye = s.b * uDecay;
      float heat = s.a * (uDecay * 0.988);

      if (uActive > 0.5) {
        vec2 diff = vUv - uPoint;
        diff.x *= uAspect;
        float dist2 = dot(diff, diff);
        float r2 = max(0.0004, uRadius * uRadius);
        float splat = exp(-dist2 / r2);

        // Tangential swirl around pointer
        vec2 perp = vec2(-diff.y, diff.x);
        float angleShift = sin(uTime * 1.9 + dist2 * 18.0) * 0.35 + 0.65;
        vec2 swirlVel = perp * uSwirl * 0.42 * angleShift;

        vec2 impulse = (uDelta * 2.8 + swirlVel) * splat;
        storedVel = clamp(storedVel + impulse, vec2(-0.49), vec2(0.49));
        float speed = length(uDelta) * 14.0;
        dye = clamp(dye + splat * (0.42 + speed * 0.48), 0.0, 1.0);
        heat = clamp(heat + splat * (0.35 + speed * 0.55), 0.0, 1.0);
      }

      fragColor = vec4(storedVel + 0.5, dye, heat);
    }
  `;

  const DISPLAY = `#version 300 es
    precision highp float;
    in vec2 vUv;
    uniform sampler2D uText;
    uniform sampler2D uFluid;
    uniform vec2 uResolution;
    uniform vec3 uBg;
    uniform vec3 uCol0;
    uniform vec3 uCol1;
    uniform vec3 uCol2;
    uniform vec3 uCol3;
    uniform vec4 uOutline;
    uniform float uSpill;
    uniform float uAberration;
    uniform float uTime;
    out vec4 fragColor;

    vec3 palette(float t) {
      t = clamp(t, 0.0, 1.0);
      if (t < 0.333) {
        return mix(uCol0, uCol1, t * 3.0);
      } else if (t < 0.666) {
        return mix(uCol1, uCol2, (t - 0.333) * 3.0);
      }
      return mix(uCol2, uCol3, (t - 0.666) * 3.0);
    }

    void main() {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      vec4 fl = texture(uFluid, vUv);
      vec2 vel = (fl.rg - 0.5) * 2.0;
      float dye = fl.b;
      float heat = fl.a;

      // Fluid surface normal from dye gradient for glass refraction
      float dL = texture(uFluid, vUv - vec2(texel.x * 3.0, 0.0)).b;
      float dR = texture(uFluid, vUv + vec2(texel.x * 3.0, 0.0)).b;
      float dD = texture(uFluid, vUv - vec2(0.0, texel.y * 3.0)).b;
      float dU = texture(uFluid, vUv + vec2(0.0, texel.y * 3.0)).b;
      vec2 grad = vec2(dR - dL, dU - dD);

      // Subtle liquid displacement + chromatic aberration scaled by uAberration
      vec2 refractOffset = (vel * 0.048 + grad * 0.085) * (0.45 + dye * 1.15);
      float caStrength = (uAberration / 1000.0) * (0.008 + dye * 0.032);
      vec2 caDir = normalize(vel + grad + vec2(0.0001));

      vec2 uvR = clamp(vUv - refractOffset + caDir * caStrength, 0.0, 1.0);
      vec2 uvG = clamp(vUv - refractOffset, 0.0, 1.0);
      vec2 uvB = clamp(vUv - refractOffset - caDir * caStrength, 0.0, 1.0);

      // Text texture: R = solid fill mask, G = crisp outline mask
      vec2 tR = texture(uText, uvR).rg;
      vec2 tG = texture(uText, uvG).rg;
      vec2 tB = texture(uText, uvB).rg;
      vec2 tBase = texture(uText, vUv).rg;

      float fillR = tR.r;
      float fillG = tG.r;
      float fillB = tB.r;
      float fillMax = max(fillR, max(fillG, fillB));

      // Spill allows liquid color to bleed softly just outside letter edges
      float spillZone = smoothstep(0.02, 0.55, dye) * uSpill;

      // Liquid-glass multi-stop color field
      float wave = 0.5 + 0.5 * sin(vUv.x * 4.2 - vUv.y * 3.1 + uTime * 0.75 + dye * 3.5);
      float colorPos = clamp(0.18 + dye * 0.62 + heat * 0.28 + wave * 0.14, 0.0, 1.0);
      vec3 liquidCol = palette(colorPos);

      // Specular glass sheen along fluid gradient ridge
      float spec = pow(clamp(length(grad) * 6.5, 0.0, 1.0), 1.8) * (0.35 + dye * 0.65);

      // Base resting letter color (refined frosted slate/white glass)
      vec3 restingLetter = mix(uCol0 * 1.35, uCol1 * 0.92, 0.45 + 0.35 * (1.0 - vUv.y));

      // Chromatic channel split on refracted glyph interior
      vec3 glyphChroma = vec3(
        mix(restingLetter.r, liquidCol.r, clamp(dye * 1.35 + 0.12, 0.0, 1.0)) * fillR,
        mix(restingLetter.g, liquidCol.g, clamp(dye * 1.25 + 0.08, 0.0, 1.0)) * fillG,
        mix(restingLetter.b, liquidCol.b, clamp(dye * 1.30 + 0.10, 0.0, 1.0)) * fillB
      );

      vec3 col = uBg;
      // Subtle ambient radial vignette in background
      float vig = 1.0 - length((vUv - 0.5) * vec2(1.15, 1.35)) * 0.25;
      col *= vig;

      // Add liquid spill halo around active strokes
      col += liquidCol * spillZone * (0.55 + heat * 0.65);

      // Composite refracted liquid-glass typography
      col = mix(col, glyphChroma + vec3(spec * 0.85), clamp(fillMax, 0.0, 1.0));

      // Crisp architectural outline preserved over resting & gently shifted letters
      float outlineMask = max(tBase.g, tG.g * 0.7);
      col = mix(col, mix(uOutline.rgb, uCol3, dye * 0.45), outlineMask * uOutline.a);

      fragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(vsSource, fsSource) {
    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  const progCopy = createProgram(VERT, COPY);
  const progBlur = createProgram(VERT, BLUR);
  const progPaint = createProgram(VERT, PAINT);
  const progDisplay = createProgram(VERT, DISPLAY);

  if (!progCopy || !progBlur || !progPaint || !progDisplay) {
    section.classList.add("is-fallback");
    return;
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  function createFbo(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // Neutral velocity = 0.5 (128), zero dye/heat = 0
    const initData = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      initData[i * 4] = 128;
      initData[i * 4 + 1] = 128;
      initData[i * 4 + 2] = 0;
      initData[i * 4 + 3] = 0;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, initData);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, tex, w, h, complete };
  }

  const SIM_W = 256;
  const SIM_H = 144;
  let simA = createFbo(SIM_W, SIM_H);
  let simB = createFbo(SIM_W, SIM_H);
  let simTmp = createFbo(SIM_W, SIM_H);

  if (!simA.complete || !simB.complete || !simTmp.complete) {
    section.classList.add("is-fallback");
    return;
  }

  // Offscreen 2D canvas for crisp high-DPI typography texture
  const textCanvas = document.createElement("canvas");
  const textCtx = textCanvas.getContext("2d");
  const textTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, textTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  function renderTextTexture(width, height) {
    textCanvas.width = Math.max(2, width);
    textCanvas.height = Math.max(2, height);
    textCtx.clearRect(0, 0, width, height);

    const lines = CONFIG.lines;
    const isNarrow = width < 700;
    const targetWidth = width * (isNarrow ? 0.88 : 0.78);
    let fontSize = Math.min(height * 0.42, width * 0.22);

    textCtx.textAlign = "center";
    textCtx.textBaseline = "middle";

    // Fit widest line tightly
    for (let i = 0; i < 4; i++) {
      textCtx.font = `800 ${fontSize}px ${CONFIG.fontFamily}`;
      const maxMeasured = Math.max(
        ...lines.map((line) => textCtx.measureText(line).width)
      );
      if (maxMeasured > targetWidth && maxMeasured > 0) {
        fontSize *= targetWidth / maxMeasured;
      }
    }

    textCtx.font = `800 ${fontSize}px ${CONFIG.fontFamily}`;
    if ("letterSpacing" in textCtx) {
      textCtx.letterSpacing = `${(-fontSize * 0.045).toFixed(2)}px`;
    }

    const lineHeight = fontSize * 0.88;
    const totalH = lineHeight * lines.length;
    const startY = (height - totalH) * 0.5 + lineHeight * 0.5;

    // Draw solid fill in Red channel (#ff0000) and outline stroke in Green channel (#00ff00)
    textCtx.globalCompositeOperation = "source-over";
    textCtx.fillStyle = "rgb(255, 0, 0)";
    lines.forEach((line, idx) => {
      textCtx.fillText(line, width * 0.5, startY + idx * lineHeight);
    });

    textCtx.globalCompositeOperation = "lighter";
    textCtx.strokeStyle = "rgb(0, 255, 0)";
    textCtx.lineWidth = Math.max(1.5, fontSize * 0.014);
    textCtx.lineJoin = "round";
    lines.forEach((line, idx) => {
      textCtx.strokeText(line, width * 0.5, startY + idx * lineHeight);
    });

    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  let canvasW = 1;
  let canvasH = 1;
  let isVisible = true;
  let rafId = null;
  let initialized = false;

  function requestStaticRedraw() {
    if (initialized && prefersReducedMotion && !rafId && isVisible) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function resize() {
    const rect = section.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasW = Math.max(2, Math.floor(rect.width * dpr));
    canvasH = Math.max(2, Math.floor(rect.height * dpr));
    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }
    renderTextTexture(canvasW, canvasH);
    requestStaticRedraw();
  }

  resize();
  window.addEventListener("resize", resize);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderTextTexture(canvasW, canvasH);
      requestStaticRedraw();
    });
  }

  // Uniform caches
  const uCopy = {
    tex: gl.getUniformLocation(progCopy, "uTex"),
    decay: gl.getUniformLocation(progCopy, "uDecay")
  };
  const uBlur = {
    tex: gl.getUniformLocation(progBlur, "uTex"),
    texel: gl.getUniformLocation(progBlur, "uTexel"),
    dir: gl.getUniformLocation(progBlur, "uDir")
  };
  const uPaint = {
    prev: gl.getUniformLocation(progPaint, "uPrev"),
    point: gl.getUniformLocation(progPaint, "uPoint"),
    delta: gl.getUniformLocation(progPaint, "uDelta"),
    radius: gl.getUniformLocation(progPaint, "uRadius"),
    aspect: gl.getUniformLocation(progPaint, "uAspect"),
    swirl: gl.getUniformLocation(progPaint, "uSwirl"),
    time: gl.getUniformLocation(progPaint, "uTime"),
    decay: gl.getUniformLocation(progPaint, "uDecay"),
    active: gl.getUniformLocation(progPaint, "uActive")
  };
  const uDisplay = {
    text: gl.getUniformLocation(progDisplay, "uText"),
    fluid: gl.getUniformLocation(progDisplay, "uFluid"),
    res: gl.getUniformLocation(progDisplay, "uResolution"),
    bg: gl.getUniformLocation(progDisplay, "uBg"),
    c0: gl.getUniformLocation(progDisplay, "uCol0"),
    c1: gl.getUniformLocation(progDisplay, "uCol1"),
    c2: gl.getUniformLocation(progDisplay, "uCol2"),
    c3: gl.getUniformLocation(progDisplay, "uCol3"),
    outline: gl.getUniformLocation(progDisplay, "uOutline"),
    spill: gl.getUniformLocation(progDisplay, "uSpill"),
    aberration: gl.getUniformLocation(progDisplay, "uAberration"),
    time: gl.getUniformLocation(progDisplay, "uTime")
  };

  const col0 = hexToRgb01(CONFIG.colors[0]);
  const col1 = hexToRgb01(CONFIG.colors[1]);
  const col2 = hexToRgb01(CONFIG.colors[2]);
  const col3 = hexToRgb01(CONFIG.colors[3]);

  // Pointer fluid state
  const pointer = {
    x: 0.5,
    y: 0.5,
    prevX: 0.5,
    prevY: 0.5,
    dx: 0,
    dy: 0,
    active: false,
    lastMoveAt: 0
  };

  function updatePointer(clientX, clientY) {
    const rect = section.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = 1.0 - (clientY - rect.top) / Math.max(1, rect.height);
    if (!pointer.active) {
      pointer.prevX = nx;
      pointer.prevY = ny;
    }
    pointer.dx = nx - pointer.x;
    pointer.dy = ny - pointer.y;
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = nx;
    pointer.y = ny;
    pointer.active = true;
    pointer.lastMoveAt = performance.now();
  }

  section.addEventListener("pointermove", (e) => {
    updatePointer(e.clientX, e.clientY);
  });

  section.addEventListener("pointerdown", (e) => {
    updatePointer(e.clientX, e.clientY);
  });

  section.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible && !rafId && !prefersReducedMotion) {
          rafId = requestAnimationFrame(frame);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(section);
  }

  const startMs = performance.now();

  function frame(now) {
    rafId = null;
    if (!isVisible) return;

    const t = (now - startMs) * 0.001;
    const aspect = canvasW / Math.max(1, canvasH);

    // Gentle autonomous ambient drift when user hasn't touched it recently
    const idleMs = now - pointer.lastMoveAt;
    let ptX = pointer.x;
    let ptY = pointer.y;
    let dx = pointer.dx;
    let dy = pointer.dy;
    let activeFlag = pointer.active && idleMs < 240 ? 1.0 : 0.0;

    if (!prefersReducedMotion && idleMs > 1800) {
      const autoX = 0.5 + Math.cos(t * 0.65) * 0.28;
      const autoY = 0.5 + Math.sin(t * 1.05) * 0.16;
      dx = -Math.sin(t * 0.65) * 0.008;
      dy = Math.cos(t * 1.05) * 0.008;
      ptX = autoX;
      ptY = autoY;
      activeFlag = 1.0;
    }

    pointer.dx *= 0.72;
    pointer.dy *= 0.72;

    const decay = 0.968 + (CONFIG.linger - 1.0) * 0.015;

    gl.bindVertexArray(vao);

    // Pass 1: PAINT when active, else COPY with decay (simA -> simB)
    gl.bindFramebuffer(gl.FRAMEBUFFER, simB.fbo);
    gl.viewport(0, 0, SIM_W, SIM_H);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, simA.tex);
    if (activeFlag > 0.5) {
      gl.useProgram(progPaint);
      gl.uniform1i(uPaint.prev, 0);
      gl.uniform2f(uPaint.point, ptX, ptY);
      gl.uniform2f(uPaint.delta, dx, dy);
      gl.uniform1f(uPaint.radius, 0.145);
      gl.uniform1f(uPaint.aspect, aspect);
      gl.uniform1f(uPaint.swirl, CONFIG.swirl);
      gl.uniform1f(uPaint.time, t);
      gl.uniform1f(uPaint.decay, decay);
      gl.uniform1f(uPaint.active, activeFlag);
    } else {
      gl.useProgram(progCopy);
      gl.uniform1i(uCopy.tex, 0);
      gl.uniform1f(uCopy.decay, decay);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 2: BLUR H (simB -> simTmp)
    gl.bindFramebuffer(gl.FRAMEBUFFER, simTmp.fbo);
    gl.useProgram(progBlur);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, simB.tex);
    gl.uniform1i(uBlur.tex, 0);
    gl.uniform2f(uBlur.texel, 1 / SIM_W, 1 / SIM_H);
    gl.uniform2f(uBlur.dir, 1.0, 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 3: BLUR V (simTmp -> simA)
    gl.bindFramebuffer(gl.FRAMEBUFFER, simA.fbo);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, simTmp.tex);
    gl.uniform2f(uBlur.dir, 0.0, 1.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 4: DISPLAY to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvasW, canvasH);
    gl.useProgram(progDisplay);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.uniform1i(uDisplay.text, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, simA.tex);
    gl.uniform1i(uDisplay.fluid, 1);
    gl.uniform2f(uDisplay.res, canvasW, canvasH);
    gl.uniform3fv(uDisplay.bg, CONFIG.bg);
    gl.uniform3fv(uDisplay.c0, col0);
    gl.uniform3fv(uDisplay.c1, col1);
    gl.uniform3fv(uDisplay.c2, col2);
    gl.uniform3fv(uDisplay.c3, col3);
    gl.uniform4fv(uDisplay.outline, CONFIG.outline);
    gl.uniform1f(uDisplay.spill, CONFIG.spill);
    gl.uniform1f(uDisplay.aberration, CONFIG.aberration);
    gl.uniform1f(uDisplay.time, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(frame);
    }
  }

  initialized = true;
  section.classList.add("is-webgl-ready");
  rafId = requestAnimationFrame(frame);
})();
