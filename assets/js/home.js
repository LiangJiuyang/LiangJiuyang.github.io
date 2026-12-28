(() => {
  "use strict";
  // Keep direct links to sections that moved off the front page working.
  const destinations = new Map([
    ["academic-background", "/research/#academic-background"],
    ["research-interests", "/research/#research-interests"],
    ["sog-net", "/research/#sog-net"],
    ["esp-five-step", "/research/#esp-five-step"],
    ["research-visualization", "/research/#research-visualization"],
    ["preprints", "/publications/#preprints"],
    ["talks-and-posters", "/activities/#talks-and-posters"],
    ["mentoring", "/activities/#mentoring"],
    ["patent", "/activities/#patents"],
    ["journal-referees", "/activities/#journal-refereeing"],
    ["research-grants-and-talent-programs", "/funding-and-recognition/#research-grants-and-talent-programs"],
    ["honors-and-awards-2017-", "/funding-and-recognition/#honors-and-awards"],
  ]);
  function followLegacyLink() {
    const url = destinations.get(location.hash.slice(1));
    if (url) location.replace(url);
    return Boolean(url);
  }
  if (followLegacyLink()) return;
  window.addEventListener("hashchange", followLegacyLink);

  const root = document.getElementById("jl-fields");
  const get = (s) => root.querySelector(s);
  const buttons = [...root.querySelectorAll(".jl-scene")];
  const play = get(".jl-play"),
    hero = get(".jl-hero");
  const canvas = get(".jl-hero canvas"),
    ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const settings = { speed: 1, relief: 1, scale: 1, tint: "#f8a018" };
  const pi = Math.PI,
    tau = 2 * pi;
  const { sin, cos, exp, sqrt, min, max, abs, floor, round, hypot } = Math;
  const sat = (x) => min(1, max(0, x));
  const mix = (a, b, k) => a + (b - a) * k;
  function fade(lo, hi, x) {
    const k = sat((x - lo) / (hi - lo));
    return k * k * (3 - 2 * k);
  }
  const sq = (x) => x * x;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const tint = (a, b, t) => a.map((x, i) => round(mix(x, b[i], t)));
  const poseOrder = buttons.map((button) => Number(button.dataset.pose));
  let active = 0;
  let playing = !reduced.matches;
  const weights = [0, 1, 2].map((i) => +(poseOrder[active] === i));
  const duration = 7.4;
  let from = weights.slice(),
    morph = 1,
    clock = 0,
    elapsed = 0,
    last = 0,
    raf = 0,
    visible = true;
  let W = 0,
    H = 0,
    dpr = 1,
    mobile = false,
    dark = false,
    ox = 0,
    oy = 0,
    R = 0;
  let cursorX = 0.5,
    cursorY = 0.5,
    camX = 0,
    camY = 0,
    hover = 0,
    over = false;
  let blues,
    amber,
    azure,
    hot,
    light,
    halo,
    soft,
    glint,
    atlas,
    colorsKey = "";
  const pulses = [];
  const nav = get("#jl-nav"),
    menu = get(".jl-menu");
  const covers = [...root.querySelectorAll(".jl-screen")];
  // Match by film ID so the list can differ from the hero and research map order.
  const films = covers.map((cover) => get('.jl-film[data-film="' + cover.dataset.film + '"]'));
  const player = get(".jl-player");
  const espCover = get('.jl-screen[data-film="esp"]');
  const espPhone = espCover.querySelector("source");
  const phoneLayout = matchMedia(espPhone.media);
  const muted = { esp: false, other: player.muted };
  let soundGroup = "other";
  const more = get(".jl-more"),
    extra = get("#jl-paper-more");
  function showMenu(flag) {
    menu.setAttribute("aria-expanded", String(flag));
    nav.classList.toggle("jl-open", flag);
  }
  menu.addEventListener("click", () => showMenu(!nav.classList.contains("jl-open")));
  root.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) showMenu(false);
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("jl-open")) {
      showMenu(false);
      menu.focus({ preventScroll: true });
    }
  });
  matchMedia("(max-width:675px)").addEventListener("change", () => showMenu(false));
  // Hero and research map links select a poster without starting playback.
  function showFilm(index, play = false) {
    const cover = covers[index];
    const portrait = cover === espCover && phoneLayout.matches;
    player.parentElement.classList.toggle("jl-esp-phone", portrait);
    covers.forEach((cover, i) => {
      cover.hidden = play || i !== index;
      films[i].setAttribute("aria-pressed", String(i === index));
    });
    player.hidden = !play;
    if (!play) {
      player.pause();
      return;
    }
    const src = portrait ? espPhone.dataset.src : cover.dataset.src;
    if (player.getAttribute("src") !== src || player.error) {
      // Keep an explicit mute choice on ESP separate from the other two films.
      muted[soundGroup] = player.muted;
      soundGroup = cover === espCover ? "esp" : "other";
      player.setAttribute("aria-label", films[index].querySelector(".jl-film-name").textContent);
      player.poster = portrait ? espPhone.srcset : cover.querySelector("img").src;
      player.src = src;
      player.muted = muted[soundGroup];
    }
    // The taller mobile frame can extend above the screen when selected from the list.
    if (portrait) player.scrollIntoView({ block: "nearest" });
    // Keep play() in the click handler for mobile browsers. Switching sources can abort it.
    player.play().catch((error) => {
      if (error.name !== "AbortError") console.warn("Video playback failed", error);
    });
  }
  showFilm(covers.indexOf(espCover));
  // A playing video keeps its source and position through a screen rotation.
  phoneLayout.addEventListener("change", () => {
    if (!espCover.hidden) player.parentElement.classList.toggle("jl-esp-phone", phoneLayout.matches);
  });
  const moreLabel = more?.querySelector("span").textContent;
  function listPapers(expanded) {
    more.setAttribute("aria-expanded", String(expanded));
    more.querySelector("span").textContent = expanded ? "Show fewer papers" : moreLabel;
    extra.hidden = !expanded;
  }
  more?.addEventListener("click", () => {
    listPapers(extra.hidden);
  });
  films.forEach((button, i) => {
    button.addEventListener("click", () => showFilm(i, true));
    covers[i].addEventListener("click", () => {
      showFilm(i, true);
      player.focus({ preventScroll: true });
    });
  });
  let bcHold = reduced.matches;
  // Keep motion in the paper thumbnail as well as its enlarged view.
  const clips = new Map();
  function updateClips() {
    for (const [clip, info] of clips) {
      const active = !bcHold && info.inView && !document.hidden;
      if (active && clip.paused) clip.play().catch(() => info.label());
      if (!active && !clip.paused) clip.pause();
    }
  }
  const clipObserver = new IntersectionObserver(
    (entries) => {
      for (const change of entries) {
        const info = clips.get(change.target);
        if (info) info.inView = change.isIntersecting && change.intersectionRatio > 0.01;
      }
      updateClips();
    },
    { threshold: [0, 0.02, 0.25] },
  );
  document.addEventListener("visibilitychange", updateClips);
  reduced.addEventListener("change", (e) => {
    if (e.matches) {
      bcHold = true;
      updateClips();
    }
  });
  function mountClip(figure, clip, large) {
    const frame = document.createElement("div"),
      toggle = document.createElement("button");
    frame.className = "jl-media" + (large ? " jl-media-wide" : "");
    figure.replaceWith(frame);
    frame.append(figure, toggle);
    toggle.className = "jl-bc-control";
    toggle.type = "button";
    const icon = play.querySelector("svg").cloneNode(true);
    icon.querySelector(".jl-pause-shape").setAttribute("class", "jl-bc-pause");
    icon.querySelector(".jl-start-shape").setAttribute("class", "jl-bc-start");
    toggle.append(icon);
    clip.muted = true;
    clip.playsInline = true;
    function label() {
      toggle.classList.toggle("is-paused", clip.paused);
      toggle.setAttribute(
        "aria-label",
        (clip.paused ? "Play " : "Pause ") + (large ? "enlarged " : "") + "protein simulation",
      );
    }
    const info = { inView: false, label };
    toggle.addEventListener("click", () => {
      bcHold = !clip.paused;
      info.inView = true;
      updateClips();
    });
    clip.addEventListener("play", label);
    clip.addEventListener("pause", label);
    label();
    clips.set(clip, info);
    clipObserver.observe(clip);
    return frame;
  }
  for (const [idx, box] of [...root.querySelectorAll(".jl-art")].entries()) {
    const entry = box.closest("article");
    const thumb = document.createElement("button");
    const enlarged = document.createElement("button");
    thumb.type = enlarged.type = "button";
    thumb.className = box.className;
    enlarged.className = "jl-zoom";
    enlarged.hidden = true;
    enlarged.id = "jl-figure-" + idx;
    thumb.setAttribute("aria-expanded", "false");
    thumb.setAttribute("aria-controls", enlarged.id);
    const images = [...box.querySelectorAll("img,video")];
    const label = images.map((img) => img.alt || img.getAttribute("aria-label")).join(" · ");
    thumb.setAttribute("aria-label", "Enlarge figure — " + label);
    enlarged.setAttribute("aria-label", "Close enlarged figure — " + label);
    thumb.append(...images);
    box.replaceWith(thumb);
    const movie = thumb.querySelector("video");
    let wide;
    if (movie) mountClip(thumb, movie, false);
    for (const img of images) {
      if (img === movie) continue;
      function recover() {
        if (!img.dataset.tried) {
          img.dataset.tried = "yes";
          img.src = img.src + "?figure=1";
          return;
        }
        img.hidden = true;
        if (images.every((i) => i.hidden)) {
          thumb.hidden = true;
          enlarged.hidden = true;
          entry.classList.add("jl-no-image");
        }
      }
      img.addEventListener("error", recover);
      if (img.complete && !img.naturalWidth) recover();
    }
    function toggleFigure(on) {
      thumb.setAttribute("aria-expanded", String(on));
      thumb.setAttribute("aria-label", (on ? "Close figure — " : "Enlarge figure — ") + label);
      if (on && !enlarged.childElementCount) {
        enlarged.replaceChildren(
          ...images
            .filter((img) => !img.hidden)
            .map((img) => {
              const copy = img.cloneNode();
              if (img !== movie) copy.loading = "eager";
              return copy;
            }),
        );
        if (movie) wide = mountClip(enlarged, enlarged.querySelector("video"), true);
      }
      enlarged.hidden = !on;
      if (wide) {
        wide.hidden = !on;
        const large = wide.querySelector("video");
        const source = on ? movie : large,
          dest = on ? large : movie;
        if (source.readyState >= 1 && Number.isFinite(source.currentTime))
          dest.currentTime = source.currentTime;
        if (!on) {
          clips.get(large).inView = false;
          large.pause();
        }
      } else if (!on) enlarged.replaceChildren();
    }
    thumb.addEventListener("click", () => toggleFigure(enlarged.hidden));
    enlarged.addEventListener("click", () => {
      toggleFigure(false);
      thumb.focus({ preventScroll: true });
    });
    entry.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !enlarged.hidden) {
        toggleFigure(false);
        thumb.focus({ preventScroll: true });
      }
    });
    entry.append(enlarged);
  }
  const foot = get(".jl-footwave");
  function shape(tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    foot.append(el);
  }
  for (let j = 0; j < 26; j++) {
    const p = j / 25;
    let path = "";
    for (let i = 0; i <= 100; i++) {
      const x = 7 * i;
      const y =
        204 -
        58 * p +
        sin(x * 0.0108 - p * 2.32) * (0.14 * x + 15) -
        0.12 * x +
        sin(0.022 * x + p * 1.16) * 12;
      path += (i ? " L" : "M") + x + " " + y.toFixed(1);
      if ((i * 11 + 23 * j) % 117 === 0 && x > 93) {
        shape("circle", {
          cx: x,
          cy: y,
          r: (i + j) % 5 === 0 ? 3.8 : 2.2,
          fill: (i + j) % 5 === 0 ? "#f9bc54" : "#84b9ff",
          opacity: 0.88,
        });
      }
    }
    shape("path", {
      d: path,
      stroke: j === 19 ? "#efb651" : "#75aafa",
      "stroke-width": j === 19 ? 1.45 : 1,
      opacity: 0.14 + 0.4 * sq(sin(0.48 * pi * p)),
    });
  }
  function indicate() {
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === active)));
    play.classList.toggle("is-paused", !playing);
    play.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
  }
  function select(i, manual) {
    from = weights.slice();
    morph = manual && !playing ? 1 : 0;
    elapsed = 0;
    active = i;
    indicate();
    if (manual) {
      showFilm(i);
      paint();
      schedule();
    }
  }
  buttons.forEach((b, i) => b.addEventListener("click", () => select(i, true)));
  play.addEventListener("click", () => {
    playing = !playing;
    last = 0;
    indicate();
    paint();
    schedule();
  });
  reduced.addEventListener("change", (e) => {
    if (e.matches) {
      playing = false;
      indicate();
      paint();
    }
  });

  // A small material atlas keeps the individual beads glossy even at high zoom.
  function glass(base, size) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = size;
    const pen = tile.getContext("2d"),
      pixels = pen.createImageData(size, size);
    const out = pixels.data;
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const u = ((x + 0.5) * 2) / size - 1,
          v = ((y + 0.5) * 2) / size - 1;
        const dist = hypot(u, v);
        if (dist >= 1) continue;
        const nz = sqrt(1 - dist * dist);
        const diffuse = max(0, -0.42 * u - 0.76 * v + 0.52 * nz);
        const focus = exp(-4.8 * sq(u - 0.24) - 12 * sq(v - 0.57));
        const crescent = exp(-125 * sq(dist - 0.81)) * sat(0.25 + 0.28 * u + 0.72 * v);
        const edge = exp(-520 * sq(dist - 0.938)) * 0.32;
        const reflected = exp(-19 * sq(v + 0.6 - 0.34 * sq(u + 0.2)) - 1.8 * sq(u + 0.16)) * 0.3;
        const spot =
          exp(-74 * sq(u + 0.34) - 98 * sq(v + 0.48)) + 0.38 * exp(-22 * sq(u + 0.34) - 24 * sq(v + 0.48));
        const strip = exp(-45 * sq(u - 0.32) - 170 * sq(v + 0.57 - 0.24 * sq(u))) * 0.76;
        const pin = exp(-320 * sq(u - 0.51) - 320 * sq(v - 0.48)) * 0.9;
        const sheen = sat(spot + strip + pin + reflected + edge + 0.43 * crescent + focus * 0.2);
        const value =
          0.39 +
          0.52 * diffuse +
          0.18 * nz +
          0.88 * focus +
          0.42 * crescent -
          0.16 * exp(-180 * sq(dist - 0.88));
        const idx = 4 * (y * size + x);
        for (let k = 0; k < 3; k++)
          out[idx + k] = mix(min(255, (base[k] + (dark ? 6 : 0)) * value), 255, sheen);
        out[idx + 3] = 255 * sat((1 - dist) * size * 0.5);
      }
    pen.putImageData(pixels, 0, 0);
    const mip = document.createElement("canvas");
    mip.width = mip.height = 24;
    const m = mip.getContext("2d");
    m.imageSmoothingQuality = "high";
    m.drawImage(tile, 0, 0, 24, 24);
    return [mip, tile];
  }
  function glow(c) {
    const src = document.createElement("canvas");
    src.width = src.height = 128;
    const p = src.getContext("2d"),
      g = p.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [loc, a] of [
      [0, 1],
      [0.18, 0.72],
      [0.44, 0.31],
      [0.74, 0.07],
      [1, 0],
    ])
      g.addColorStop(loc, "rgba(" + c.join(",") + "," + a + ")");
    p.fillStyle = g;
    p.fillRect(0, 0, 128, 128);
    return src;
  }
  function materials() {
    const k = dark + settings.tint;
    if (k === colorsKey) return;
    colorsKey = k;
    amber = rgb(settings.tint);
    hot = "rgb(" + amber.join(",") + ")";
    blues = dark ? "#4097ff" : "#1853af";
    azure = dark ? "#67cfff" : "#3d8fe2";
    const stops = (
      dark ? ["#1963df", "#208ff1", "#4cbfff", "#94e3ff"] : ["#123a9e", "#1854c9", "#227de3", "#60b3f2"]
    ).map(rgb);
    stops.push(tint([239, 134, 112], amber, 0.38), amber, tint(amber, [255, 235, 80], 0.7));
    atlas = Array.from({ length: 19 }, (_, i) => {
      const j = min(5, floor(i / 3));
      return glass(tint(stops[j], stops[j + 1], i / 3 - j), 96);
    });
    halo = glow(amber);
    soft = glow(rgb(azure));
    light = glow([255, 249, 209]);
    glint = glow([250, 254, 255]);
  }
  function gleam(map, x, y, r, alpha) {
    if (r < 0.1 || alpha < 0.004) return;
    ctx.globalAlpha = sat(alpha);
    ctx.drawImage(map, x - r, y - r, 2 * r, 2 * r);
  }
  function ball(x, y, r, id, alpha) {
    if (alpha < 0.014 || r < 0.22) return;
    ctx.globalAlpha = sat(alpha);
    ctx.drawImage(atlas[id][+(r * dpr > 10)], x - r, y - r, r * 2, r * 2);
  }
  function line(x, y, xx, yy, color, a, w) {
    if (a < 0.008) return;
    ctx.strokeStyle = color;
    ctx.globalAlpha = sat(a);
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(xx, yy);
    ctx.stroke();
  }

  // Ground state of -((1-x^2) u')' + c^2 x^2 u on [-1,1].
  // Cell-centred discretization, natural endpoint flux and shifted inverse iteration.
  function prolate(c) {
    const n = 180,
      h = 2 / n,
      b = new Float64Array(n),
      f = new Float64Array(n);
    const row = new Float64Array(n).fill(1);
    for (let it = 0; it < 13; it++) {
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * h - 1,
          west = (1 - sq(i * h - 1)) / (h * h),
          east = (1 - sq((i + 1) * h - 1)) / (h * h);
        const d = west + east + sq(c * x) + 0.1 - (i ? west * b[i - 1] : 0);
        b[i] = east / d;
        f[i] = (row[i] + (i ? west * f[i - 1] : 0)) / d;
      }
      for (let i = n - 1; i >= 0; i--) row[i] = f[i] + (i === n - 1 ? 0 : b[i] * row[i + 1]);
      const peak = row[n / 2];
      for (let i = 0; i < n; i++) row[i] /= peak;
    }
    return (x) => {
      const i = min(n - 1, max(0, (x + 1) / h - 0.5)),
        j = floor(i);
      return mix(row[j], row[min(j + 1, n - 1)], i - j);
    };
  }
  const window0 = prolate(6.8);

  // Projection of a two-dimensional lattice. The depth coordinate changes
  // both particle size and apparent spacing, as in a perspective camera.
  let rows = [],
    pitch,
    levels,
    far;
  function buildSea() {
    const cols = mobile ? 16 : round(min(30, max(21, W / 35)));
    pitch = 1 / cols;
    levels = round(cols * (mobile ? 1.57 : 1.94));
    far = mobile ? 2.55 : 2.64;
    rows = [];
    for (let j = 0; j <= levels; j++) {
      const z = far - ((far + 0.205) * j) / levels;
      const p = 1 / (1 + 1.43 * z);
      const n = Math.ceil((0.61 * cols) / p) + 2;
      const pts = [];
      for (let i = -n; i <= n; i++) {
        const u = i * pitch + 0.108 * z;
        pts.push({
          i,
          u,
          z,
          p,
          x: 0,
          y: 0,
          r: 1,
          a: 0,
          k: 0,
          q: 0,
          a1: 7.6 * u + 4.2 * z + 0.5,
          a2: 3.3 * u - 7.8 * z - 0.25,
          a3: 9.5 * z - 5.4 * u,
          a4: 3.8 * z + 2.2 * u - 0.3,
        });
      }
      rows.push({ p, z, n, pts });
    }
  }
  function surface(t) {
    const near = mobile ? 0.53 : 0.24;
    const span = 1.083 - near;
    const center = W * (0.485 + 0.016 * camX);
    const freq = t * 0.72;
    const depth = 1 + 0.034 * sin(t * 0.37);
    const waveAngle = 0.24 * sin(t * 0.25);
    const flow = cos(t * 0.41);
    const px = cursorX * W,
      py = cursorY * H;
    const sun = 1 + 0.1 * weights[1];
    const sourceU = -0.137 + 0.205 * sin(0.56 * t - 0.32),
      sourceZ = 0.224 + 0.097 * cos(0.77 * t);
    let prev = null;
    for (let l = 0; l < rows.length; l++) {
      const row = rows[l],
        p = row.p,
        z = row.z,
        pts = row.pts;
      const fog = fade(0.205, 0.628, p);
      const linkA = (dark ? 0.64 : 0.53) * fade(0.24, 0.82, p);
      const drift = 0.012 * sin(t * 0.34 + z * 5) * p;
      const sz = p * pitch * W * settings.scale * 1.12;
      const up = H * span * p;
      const base = H * near + up * (depth + 0.018 * camY);
      const cross = cos(6.3 * z + t * 0.57);
      for (let j = 0; j < pts.length; j++) {
        const a = pts[j];
        const x = center + W * (p * (a.u + waveAngle * z * 0.19) + drift);
        const w1 = cos(a.a1 - freq + waveAngle);
        const w2 = sin(a.a2 + freq * 0.91);
        const w3 = sin(a.a3 - freq * 0.66 + 1);
        const packet = cos(a.a4 - t * 0.34);
        let h = 0.116 * w1 + 0.097 * w2 + 0.043 * w3 + 0.026 * packet;
        const dx = x / W;
        const ridge = 0.46 * w1 + 0.34 * w2 + 0.1 * w3 + 0.1 * packet;
        let amberness = fade(0.42, 0.77, ridge) * (0.93 + 0.07 * cross);
        const beam = cos(a.u * 8.6 + z * 5.6 - 1.01 * t - 0.7);
        const ray = fade(0.78, 1, beam) * fade(-0.25, 0.83, w2) * 0.87;
        amberness = max(amberness, ray);
        const du = a.u - sourceU,
          dz = z - sourceZ;
        const crest = exp(-sq((du + 0.48 * dz) / 0.162) - sq(dz / 0.139));
        h = mix(h, 0.23 + 0.05 * w1, crest);
        amberness = max(amberness, fade(0.09, 0.64, crest));
        for (let k = 0; k < pulses.length; k++) {
          const event = pulses[k],
            age = t - event.start;
          const d = hypot(a.u - event.x, z - event.z);
          const off = d - age * 0.49;
          const strength = (1 - fade(1.05, 2.95, age)) * exp(-sq(off / 0.079));
          h += 0.145 * strength - 0.04 * exp(-sq((off + 0.099) / 0.12)) * (1 - fade(0.4, 2.9, age));
          amberness = max(amberness, strength);
        }
        const mx = (x - px) / W,
          my = (base - py - up * h) / W;
        const stress = over || hover > 0.01 ? hover * exp(-80 * (mx * mx + my * my)) : 0;
        amberness = max(amberness, stress * 0.9);
        h += 0.057 * stress;
        const y = base - up * h * settings.relief + up * 0.032 * (dx - 0.5) * flow;
        const distant = fade(mobile ? 0.55 : 0.34, mobile ? 0.69 : 0.54, y / H);
        const aFog = (0.82 * fog + 0.18 * fade(0.205, 0.37, p)) * distant;
        const small = (a.i + l) & 1;
        a.x = x;
        a.y = y;
        a.a = aFog;
        a.r = sz * (small ? 0.128 : 0.245) * (1 + 0.17 * amberness + 0.055 * w1);
        const water = (1 - fog) * 3.4 + 1.7 + 2.1 * w3 + 1.12 * cross + (small ? 2.55 : 0) + 0.8 * w2;
        a.k = round(mix(min(9, max(0, water)), 17.9, fade(0.19, 0.91, amberness * sun)));
        a.q = amberness;
      }
      if (linkA > 0.009) {
        ctx.beginPath();
        for (let j = 0; j < pts.length; j++) {
          const a = pts[j];
          if (j === 0) ctx.moveTo(a.x, a.y);
          else ctx.lineTo(a.x, a.y);
        }
        ctx.lineWidth = max(0.47, sz * 0.036);
        ctx.strokeStyle = azure;
        ctx.globalAlpha = linkA * 0.86;
        ctx.stroke();
        if (prev) {
          ctx.beginPath();
          for (let j = 0; j < pts.length; j++) {
            const a = pts[j],
              b = prev.pts[a.i + prev.n];
            if (!b || a.x < -sz || a.x > W + sz) continue;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
          ctx.lineWidth = max(0.42, sz * 0.027);
          ctx.globalAlpha = linkA * 0.84;
          ctx.stroke();
        }
      }
      for (let j = 0; j < pts.length; j++) {
        const a = pts[j];
        if (a.x < -a.r || a.x > W + a.r || a.y > H + a.r || a.a < 0.014) continue;
        if (a.q > 0.65) gleam(halo, a.x, a.y, 3.1 * a.r, 0.27 * (a.q - 0.65) * 2.85 * a.a);
        ball(a.x, a.y, a.r, a.k, a.a);
        if (a.q > 0.82 && a.r > 3.4 && !((a.i + 3 * l) % 7)) {
          const flash = sq(max(0, cos(3.8 * t + a.a1 * 4 + z * 2)));
          gleam(light, a.x - 0.28 * a.r, a.y - 0.44 * a.r, a.r * 2.5, flash * 0.9 * a.a);
        }
      }
      prev = row;
    }
  }

  // The same 49 nodes successively form a rotating particle cluster, a
  // sampled separable prolate window, and layers of a message-passing network.
  const nodes = [],
    edges = [[], [], []],
    layers = [],
    lattice = [],
    mesh = [];
  for (const [count, radius] of [
    [36, 0.92],
    [12, 0.49],
    [1, 0],
  ]) {
    for (let i = 0; i < count; i++) {
      const y = (2 * i + 1) / count - 1,
        angle = i * pi * (3 - sqrt(5)) + 0.42;
      const d = radius * sqrt(1 - y * y);
      nodes.push({
        x0: d * sin(angle),
        y0: y * radius,
        z0: d * cos(angle),
        tier: count,
        seed: i * 1.721 + count,
        size:
          radius === 0
            ? 0.102
            : count === 12
              ? 0.049 + 0.015 * cos(i * 11)
              : 0.03 + 0.028 * sq(sin(i * 3.91)),
      });
    }
  }
  nodes.sort((a, b) => a.x0 - b.x0);
  const byX = nodes.map((_, i) => i);
  const byY = (a, b) => nodes[a].y0 - nodes[b].y0;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    for (let j = 0; j < i; j++) {
      const b = nodes[j],
        len = hypot(a.x0 - b.x0, a.y0 - b.y0, a.z0 - b.z0);
      if (len < (a.tier === b.tier ? 0.645 : 0.545)) edges[0].push([j, i, len]);
    }
  }
  for (let i = 0; i < 7; i++) {
    const group = byX.slice(i * 7, (i + 1) * 7).sort(byY);
    lattice.push(group);
    for (let j = 0; j < 7; j++) {
      const id = group[j],
        a = nodes[id],
        u = (i - 3) / 3,
        v = (j - 3) / 3;
      a.grid = [u, v, window0(u) * window0(v)];
      if (i) edges[1].push([lattice[i - 1][j], id]);
      if (j) edges[1].push([group[j - 1], id]);
    }
  }
  for (let i = 0; i <= 36; i++) {
    const row = [];
    for (let j = 0; j <= 36; j++) {
      const u = i / 18 - 1,
        v = j / 18 - 1;
      row.push({ u, v, height: window0(u) * window0(v), x: 0, y: 0 });
    }
    mesh.push(row);
  }
  let offset = 0;
  for (const total of [5, 12, 15, 12, 5]) {
    const col = layers.length;
    const group = byX.slice(offset, offset + total).sort(byY);
    layers.push(group);
    offset += total;
    const sides = total === 5 ? 1 : total === 15 ? 3 : 2,
      height = total / sides;
    group.forEach((id, j) => {
      const a = nodes[id],
        level = floor(j / sides);
      a.net = [
        (col - 2) * 0.495,
        (level / (height - 1) - 0.5) * (col === 2 ? 1.62 : total === 5 ? 1.02 : 1.4),
        ((j % sides) - (sides - 1) * 0.5) * 0.49,
        col,
        level,
      ];
      if (col > 0)
        layers[col - 1].forEach((prev, index) => {
          const b = nodes[prev];
          if (
            abs(b.net[1] - a.net[1]) < 0.86 &&
            abs(b.net[2] - a.net[2]) < 0.65 &&
            (index + j + col) % 5 !== 0
          )
            edges[2].push([prev, id]);
        });
    });
  }
  const order = byX.slice();
  let cs, sn, fall;
  function projectGrid(u, v, h, point) {
    const a = u * cs + v * sn,
      z = -u * sn + v * cs;
    const k = 1 + 0.09 * z;
    point.x = ox + R * (0.925 * a * k + 0.046 * z);
    point.y = oy + R * (0.34 + 0.332 * z + 0.07 * a - h * fall) * k;
    point.z = 0.67 * z;
  }
  function pose(t) {
    const spin = 0.269 * t + 0.27 + 0.38 * camX,
      cx = cos(spin),
      sx = sin(spin);
    const incline = 0.31 * sin(0.32 * t) + 0.25 * camY,
      cy = cos(incline),
      sy = sin(incline);
    const turn = 0.62 + 0.21 * sin(0.35 * t) + camX * 0.23;
    cs = cos(turn);
    sn = sin(turn);
    fall = 1.188 + 0.058 * cos(1.65 * t);
    const [a, b, c] = weights;
    const gridPoint = {};
    const pitch = 0.4 + 0.16 * sin(0.53 * t) + 0.24 * camX,
      ca = cos(pitch),
      sa = sin(pitch);
    const flowing = (t * 0.39) % 1;
    for (let j = 0; j < nodes.length; j++) {
      const v = nodes[j];
      const breath = 1 + 0.046 * sin(t * 1.45 + v.seed) + 0.027 * cos(t * 1.18);
      const x = (v.x0 * cx + v.z0 * sx) * breath,
        zz = (-v.x0 * sx + v.z0 * cx) * breath;
      const y = v.y0 * cy - zz * sy,
        z = v.y0 * sy + zz * cy;
      const factor = 1 + 0.17 * z;
      const glow0 =
        v.tier === 1
          ? 1
          : v.tier === 12
            ? 0.57 + 0.41 * cos(2.05 * t + v.y0 * 3.1 - v.z0)
            : fade(0.6, 0.99, sin(v.x0 * 2.8 + v.y0 * 3.4 - 1.43 * t)) * fade(-0.4, 0.4, v.z0);
      const [u, w, h] = v.grid;
      projectGrid(u, w, h, gridPoint);
      const [nx, ny, nz, col] = v.net;
      const nz2 = nz * ca - nx * sa;
      const nx2 = (nx * ca + nz * sa) * (1 + 0.1 * nz2);
      const ny2 = 0.94 * ny - 0.14 * nx + 0.22 * nz2 + 0.03 * cos(t * 1.6 + col);
      const glow2 = exp(-sq((flowing * 6 - col - 1) * 1.4)) * (0.76 + 0.24 * cos(v.seed + t));
      v.x = ox + R * (a * x * factor * 1.05 + c * nx2 * 1.08) + b * (gridPoint.x - ox);
      v.y = oy + R * (a * y * factor * 0.92 + c * ny2) + b * (gridPoint.y - oy);
      v.z = a * z + b * gridPoint.z + c * nz2;
      v.intensity = glow0 * a + b * fade(0.06, 0.91, h) + c * glow2;
      const back = fade(-1, 0.86, v.z);
      v.alpha = mix(0.26, 1, back) * a + b * (0.76 + 0.23 * back) + c * (0.59 + 0.41 * back);
      v.r =
        R *
        settings.scale *
        (v.size * factor * (0.73 + 0.54 * back) * a +
          (0.025 + 0.029 * h) * b +
          c * (0.038 + 0.017 * nz2 + 0.009 * glow2));
      const base =
        a * (v.tier === 12 ? 7.2 : 6.2 - 5.7 * back) + b * (6 - 3.6 * back) + c * (7.8 - 6.6 * back);
      v.k = round(mix(base, 18, fade(0.14, 0.88, v.intensity)));
    }
    order.sort((i, j) => nodes[i].z - nodes[j].z);
  }
  function gridLines(weight) {
    if (weight < 0.01) return;
    for (const row of mesh) for (const q of row) projectGrid(q.u, q.v, q.height, q);
    for (let axis = 0; axis < 2; axis++) {
      for (let i = 0; i < 37; i++) {
        const major = i % 6 === 0;
        ctx.beginPath();
        for (let j = 0; j < 37; j++) {
          const q = axis ? mesh[j][i] : mesh[i][j];
          if (j === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.strokeStyle = major ? blues : azure;
        ctx.lineWidth = major ? 1.16 : 0.68;
        ctx.globalAlpha = weight * (major ? 0.58 : 0.39);
        ctx.stroke();
      }
    }
    for (const row of lattice)
      for (const idx of row) {
        const v = nodes[idx],
          h = v.grid[2];
        if (h < 0.1) continue;
        const foot = {};
        projectGrid(v.grid[0], v.grid[1], 0, foot);
        line(v.x, v.y, foot.x, foot.y, h > 0.45 ? hot : blues, weight * 0.33, 0.78);
        ball(foot.x, foot.y, R * 0.014, h > 0.45 ? 16 : 5, weight * 0.85);
      }
  }
  function segment(p, q, k, size, alpha) {
    const x = mix(p.x, q.x, k),
      y = mix(p.y, q.y, k);
    const end = max(0, k - 0.4);
    line(mix(p.x, q.x, end), mix(p.y, q.y, end), x, y, hot, alpha * 0.9, size * 0.73);
    gleam(halo, x, y, size * 4, alpha * 0.74);
    ball(x, y, size, 18, alpha);
    gleam(light, x, y, size * 1.12, alpha);
  }
  function bonds(t) {
    for (const i of [0, 2]) {
      if (weights[i] < 0.002) continue;
      const lines = edges[i];
      for (let k = 0; k < lines.length; k++) {
        const [u, v] = lines[k];
        const p = nodes[u],
          q = nodes[v],
          front = sat(0.5 + (p.z + q.z) * 0.33);
        const energy = p.intensity * 0.52 + q.intensity * 0.48;
        const opacity = weights[i] * ((i === 0 ? 0.108 : 0.128) + sq(front) * (i === 0 ? 0.56 : 0.32));
        line(
          p.x,
          p.y,
          q.x,
          q.y,
          energy > 0.58 ? hot : front > 0.61 ? blues : azure,
          opacity,
          (i === 0 ? 0.51 : 0.42) + front * 0.85,
        );
        if (i === 0 && k % 9 === 0) {
          const k1 = (t * 0.56 + k * 0.563) % 1;
          segment(p, q, k1, R * 0.016, sin(k1 * pi) * weights[0] * p.alpha);
        }
        if (i === 2 && k % 3 === 1) {
          const running = ((t * 0.39) % 1) * 6 - 1 - p.net[3];
          if (running > 0 && running < 1)
            segment(p, q, running, R * 0.018, weights[2] * min(1, 4 * sin(pi * running)));
        }
      }
    }
  }
  function traces(t, front) {
    const a = weights[0];
    if (a < 0.01) return;
    for (let k = 0; k < 3; k++) {
      const twist = [-0.46, 0.53, -0.68][k] + sin(0.28 * t + 0.7 * k) * 0.13 + camY * 0.12;
      const d = 1.34 + 0.085 * k;
      const phi = [0.37, 0.43, 0.34][k] + 0.071 * sin(t * 0.47 + k);
      const ct = cos(twist),
        st = sin(twist);
      const origin = front ? 0 : pi;
      const point = (angle) => {
        const x = R * d * cos(angle),
          y = R * phi * sin(angle);
        return { x: ox + ct * x - st * y, y: oy + st * x + ct * y };
      };
      ctx.beginPath();
      ctx.ellipse(ox, oy, R * d, R * phi, twist, origin, origin + pi);
      ctx.lineWidth = k === 2 ? 0.67 : 0.94;
      ctx.strokeStyle = k === 1 ? hot : azure;
      ctx.globalAlpha = a * (front ? 0.46 : 0.25) * (k === 2 ? 0.59 : 1);
      ctx.stroke();
      const theta = (t * (0.71 + 0.23 * k) + k * 2.27 + 0.21) % tau;
      if (theta < pi !== front) continue;
      const q = point(theta),
        color = k === 1 ? 15 : k === 0 ? 4 : 8;
      const rad = R * (front ? 0.039 : 0.024);
      for (let j = 1; j <= 12; j++) {
        const v = point(theta - 0.034 * j),
          u = point(theta - 0.034 * (j - 1));
        line(v.x, v.y, u.x, u.y, k === 1 ? hot : azure, (1 - j / 13) * 0.82 * a, rad * 0.42);
      }
      gleam(k === 1 ? halo : soft, q.x, q.y, rad * 3, a * 0.45);
      ball(q.x, q.y, rad, color, a);
    }
  }
  // Long trajectories link specific sites on the surface to the lifted nodes.
  function bridges(t) {
    for (let i = 0; i < 7; i++) {
      const fract = [0.35, 0.48, 0.51, 0.57, 0.76, 0.86, 0.99][i];
      const row = rows[round(levels * (0.61 + 0.19 * sq(sin(1.93 * i + 1))))];
      const source = row.pts[row.n + round(((fract - 0.485) / row.p - 0.108 * row.z) / pitch)];
      const end = nodes[[3, 11, 7, 20, 28, 36, 47][i]];
      const ax = source.x,
        ay = source.y,
        bx = end.x,
        by = end.y;
      const x1 = ax + (bx - ax) * 0.19,
        y1 = ay - R * (0.49 + 0.22 * sin(i));
      const x2 = bx + (ax - bx) * 0.28,
        y2 = by - R * (0.21 + 0.29 * cos(i));
      const color = i === 1 || i === 5 ? hot : azure;
      ctx.globalAlpha = (i === 1 ? 0.52 : 0.34) * source.a;
      ctx.strokeStyle = color;
      ctx.lineWidth = i === 1 ? 1.26 : 0.86;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.bezierCurveTo(x1, y1, x2, y2, bx, by);
      ctx.stroke();
      const p = (t * 0.37 + i * 0.342) % 1,
        q = 1 - p;
      const cx = q * q * q * ax + 3 * p * q * q * x1 + 3 * q * p * p * x2 + p * p * p * bx,
        cy = q * q * q * ay + 3 * p * q * q * y1 + 3 * q * p * p * y2 + p * p * p * by;
      const glow = sin(p * pi) * source.a;
      gleam(i % 2 ? halo : soft, cx, cy, R * 0.088, glow * 0.65);
      ball(cx, cy, R * 0.021, i % 2 ? 17 : 6, glow);
    }
  }
  function diagram(t) {
    pose(t);
    gleam(soft, ox, oy, R * 1.77, dark ? 0.25 : 0.092);
    gleam(halo, ox + R * 0.1, oy - R * 0.04, R * 0.73, weights[0] * (dark ? 0.22 : 0.11));
    bridges(t);
    traces(t, false);
    gridLines(weights[1]);
    bonds(t);
    for (const k of order) {
      const v = nodes[k];
      const g = v.intensity;
      if (g > 0.33) gleam(halo, v.x, v.y, v.r * 4, (g - 0.33) * v.alpha * 0.88);
      if (v.tier === 1 && weights[0] > 0.1) {
        gleam(light, v.x, v.y, 3.1 * v.r, 0.53 * weights[0]);
        v.alpha += 0.34 * weights[0];
      }
      ball(v.x, v.y, v.r, v.k, v.alpha);
      const sparkle = sq(max(0, sin(v.seed + 1.87 * t))) * v.alpha * g;
      if (sparkle > 0.32) gleam(glint, v.x - 0.35 * v.r, v.y - 0.4 * v.r, 1.35 * v.r, sparkle);
    }
    traces(t, true);
  }
  function paint() {
    if (!W || !H) return;
    const s = fade(0, 1, morph);
    for (let j = 0; j < 3; j++) weights[j] = mix(from[j], +(poseOrder[active] === j), s);
    ox = W * (mobile ? 0.52 : 0.766) + camX * R * 0.063;
    oy = H * (mobile ? 0.536 : 0.342) + R * (0.025 * sin(clock * 0.95) + 0.039 * camY);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    surface(clock);
    diagram(clock);
    ctx.globalAlpha = 1;
    buttons[active].style.setProperty("--jl-progress", playing ? String(elapsed / duration) : "1");
  }
  function resize() {
    const rect = hero.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    if (!W || !H) return;
    mobile = W < 560;
    R = mobile ? min(W * 0.239, H * 0.194) : min(W * 0.16, H * 0.308);
    dpr = min(2, window.devicePixelRatio || 1);
    canvas.width = round(W * dpr);
    canvas.height = round(H * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    dark = Number(getComputedStyle(root).backgroundColor.match(/[0-9]+/)[0]) < 125;
    materials();
    buildSea();
    paint();
  }
  function advance(now) {
    raf = 0;
    if (!playing || document.hidden || !visible || !root.isConnected) return;
    const dt = last ? min(0.065, max(0, (now - last) / 1000)) : 0;
    last = now;
    clock += dt * settings.speed;
    elapsed += dt * settings.speed;
    if (elapsed >= duration) select((active + 1) % poseOrder.length, false);
    morph = min(1, morph + dt / 1.38);
    const blend = 1 - exp(-dt * 5);
    hover = mix(hover, +over, blend);
    camX = mix(camX, over ? cursorX * 2 - 1 : 0, blend);
    camY = mix(camY, over ? cursorY * 2 - 1 : 0, blend);
    while (pulses.length && clock - pulses[0].start > 3) pulses.shift();
    paint();
    schedule();
  }
  function schedule() {
    if (!raf && playing && visible && !document.hidden) raf = requestAnimationFrame(advance);
  }
  function locate(e) {
    const r = canvas.getBoundingClientRect();
    cursorX = sat((e.clientX - r.x) / W);
    cursorY = sat((e.clientY - r.y) / H);
  }
  let down = null;
  canvas.addEventListener("pointermove", (e) => {
    locate(e);
    over = e.pointerType !== "touch";
  });
  canvas.addEventListener("pointerleave", () => {
    over = false;
  });
  canvas.addEventListener("pointercancel", () => {
    down = null;
    over = false;
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (e.isPrimary) down = [e.clientX, e.clientY];
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!e.isPrimary || !down || hypot(down[0] - e.clientX, down[1] - e.clientY) > 12) return;
    locate(e);
    down = null;
    const x = cursorX * W,
      y = cursorY * H;
    let closest = Infinity,
      site = null;
    for (const row of rows)
      for (const q of row.pts) {
        const d = sq(x - q.x) + sq(y - q.y);
        if (d < closest && q.a > 0.32) {
          closest = d;
          site = q;
        }
      }
    if (site) {
      if (pulses.length > 3) pulses.shift();
      pulses.push({ x: site.u, z: site.z, start: clock });
      paint();
    }
  });
  document.addEventListener("visibilitychange", () => {
    last = 0;
    schedule();
  });
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    last = 0;
    schedule();
  });
  observer.observe(hero);
  const resizer = new ResizeObserver(resize);
  resizer.observe(hero);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", resize);
  indicate();
  resize();
  schedule();

  // Only initialize the research map as it approaches the viewport.
  const researchMap = get("#research-map");
  const scriptUrl = new URL(document.currentScript.src);
  const moduleUrl = new URL("research-map.js", scriptUrl);
  moduleUrl.search = scriptUrl.search;
  const nearMap = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      nearMap.disconnect();
      import(moduleUrl.href)
        .then(({ mountResearchMap }) =>
          mountResearchMap({
            root,
            showFilm,
            reduced,
            glass,
            glow,
            prolate,
            window0,
            rgb,
            tint,
            sat,
            mix,
            sq,
          }),
        )
        .catch((error) => {
          researchMap.hidden = true;
          console.warn("Research map could not be loaded", error);
        });
    },
    { rootMargin: "1200px" },
  );
  nearMap.observe(researchMap);
})();
