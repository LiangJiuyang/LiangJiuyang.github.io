// Research landscape. Coordinates use x across the board, y up, z towards the viewer.
// The Canvas version also serves as a fallback when WebGL is unavailable.
export function mountResearchMap({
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
}) {
  const get = (selector) => root.querySelector(selector);
  const pi = Math.PI,
    tau = 2 * pi;
  const { sin, cos, exp, sqrt, min, max, abs, floor, round, hypot } = Math;
  let flowPaused = reduced.matches;
  const area = get(".jl-pathway"),
    view = area.querySelector("canvas");
  const control = get(".jl-flow-play"),
    links = [...area.querySelectorAll(".jl-station")];
  const front = view.getContext("2d");
  const copper = document.createElement("canvas"),
    back = copper.getContext("2d");
  const opts = { pace: 0.8, power: 0.6, relief: 1 };
  const lean = 0.56,
    tilt = sqrt(1 - lean * lean),
    focus = 1650;
  const hotBlue = "#35d9ff",
    sun = "#ffb03a";
  let g = back,
    part = 0,
    compact = false,
    night = false,
    width = 1200,
    height = 500,
    scale = 1;
  let time = 0.36,
    stamp = 0,
    job = 0,
    inView = false,
    initialized = false;
  let aimed = -1,
    focused = -1;
  const attention = [0, 0, 0],
    paths = [];
  const frac = (x) => x - Math.floor(x);
  const seq = (n) => frac(sin(n * 127.1 + 311.7) * 43758.5453);
  const P = (x, y, z) => {
    const depth = tilt * z + lean * y;
    const size = focus / (focus - depth);
    const dy = 276 + (z * lean - y * tilt) * size;
    if (compact)
      return [(part === 1 ? 508 : 192) + x * size * 0.91, part * 420 + 6 + dy * 0.91, size * 0.91, depth];
    return [600 + (x + (part - 1) * 350) * size, dy, size, depth];
  };
  const xy = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  function gradient(a, b, ...cols) {
    const l = g.createLinearGradient(a[0], a[1], b[0], b[1]);
    cols.forEach((c, i) => l.addColorStop(i / (cols.length - 1), c));
    return l;
  }
  function draw(pts, fill, stroke, weight = 1, closed = true) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (closed) g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke && weight > 0) {
      g.strokeStyle = stroke;
      g.lineWidth = weight;
      g.stroke();
    }
  }
  const wire = (pts, color, w = 1) => draw(pts, null, color, w, false);
  function ellipse(p, rx, ry, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(p[0], p[1], rx, ry, 0, 0, tau);
    g.fill();
  }
  function shine(p, r, tex, alpha = 1, h = r) {
    if (alpha < 0.002) return;
    const prev = g.globalAlpha;
    g.globalAlpha *= sat(alpha);
    g.drawImage(tex, p[0] - r, p[1] - h, r * 2, h * 2);
    g.globalAlpha = prev;
  }
  const aquaMist = glow([20, 231, 255]),
    goldMist = glow([255, 149, 21]);
  const steelMist = glow([7, 28, 64]),
    pinkMist = glow([192, 124, 255]);
  function spark(p, c, r = 2.7, a = 1) {
    shine(p, r * 6.4, c === sun ? goldMist : aquaMist, a * 0.65 * opts.power);
    g.globalAlpha = sat(a);
    ellipse(p, r * 1.23, r * 1.23, c);
    ellipse(p, r * 0.72, r * 0.72, "#fffefa");
    g.globalAlpha = 1;
  }
  function bead(p, r, tex, a = 1) {
    r *= p[2] || 1;
    shine(p, r, tex[+(r * scale > 10)], a);
  }
  function sketch(points, y) {
    return points.map((pt) => P(pt[0], y, pt[1]));
  }
  // An octagonal footprint keeps the chamfers in perspective.
  function rim(x, z, w, d, y, r = 0) {
    const a = x - w / 2,
      b = x + w / 2,
      v = z - d / 2,
      u = z + d / 2;
    return sketch(
      [
        [a + r, v],
        [b - r, v],
        [b, v + r],
        [b, u - r],
        [b - r, u],
        [a + r, u],
        [a, u - r],
        [a, v + r],
      ],
      y,
    );
  }
  function tile(x, z, w, d, y, fill, border = null, size = 0.9, r = 0) {
    const pts = rim(x, z, w, d, y, r);
    draw(pts, fill, border, size);
    return pts;
  }
  const gold = ["#6f3a08", "#e59b24", "#fff5c5", "#f2bd54", "#a95a12"];
  const metal = ["#61728a", "#e3f3ff", "#bbd4e7", "#819ebf", "#3f5376"];
  function block(x, z, w, d, y0, y1, face, side, edge, r = 3) {
    const low = rim(x, z, w, d, y0, r),
      top = rim(x, z, w, d, y1, r);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8,
        a = top[i],
        b = top[j],
        m = low[j];
      if ((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0]) > 0) continue;
      const fill = Array.isArray(side) ? gradient(a, low[i], ...side) : side;
      draw([a, b, m, low[i]], fill, fill, 0.6);
      if (i !== 4) draw([a, b, m, low[i]], i < 4 ? "#04152d5c" : "#e7efff19");
      if (i === 4 && y1 - y0 > 5) wire([low[i], m], "#03132f77", 0.84);
    }
    const coating = Array.isArray(face) ? gradient(top[0], top[4], ...face) : face;
    draw(top, coating, edge, 1);
    return top;
  }
  function print(x, y, z, label, size, color, bold = 650, ratio = 0.88) {
    const p = P(x, y, z),
      right = P(x + 1, y, z),
      down = P(x, y, z + 1);
    g.save();
    g.translate(p[0], p[1]);
    g.transform(right[0] - p[0], right[1] - p[1], (down[0] - p[0]) * 0.8, p[2] * ratio, 0, 0);
    g.fillStyle = color;
    g.font = bold + " " + size + "px -apple-system,BlinkMacSystemFont,Arial,sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 0, 0);
    g.restore();
  }
  function signal(pts, color, seed, rate = 0.54, radius = 2.4) {
    const lengths = [0];
    for (let i = 1; i < pts.length; i++)
      lengths[i] = lengths[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const length = lengths[lengths.length - 1];
    const at = (t) => {
      const loc = sat(t) * length;
      let j = 1;
      while (j < lengths.length - 1 && lengths[j] < loc) j++;
      return xy(pts[j - 1], pts[j], (loc - lengths[j - 1]) / max(0.001, lengths[j] - lengths[j - 1]));
    };
    paths.push({ color, at, seed, rate, radius, length, zone: part });
  }
  function pulse(t) {
    for (const { color, at, seed, rate, radius, length, zone } of paths) {
      const u = frac(t * rate + seed),
        boost = attention[zone] || 0;
      const f = sat(min(u, 1 - u) * 13);
      if (f < 0.01) continue;
      const tail = min(u, 35 / length);
      const start = at(u - tail),
        end = at(u);
      const a = gradient(start, end, color + "00", color + "77", color);
      const curve = [start, at(u - 0.75 * tail), at(u - 0.5 * tail), at(u - 0.25 * tail), end];
      wire(curve, a, 2.5 + boost);
      spark(end, color, radius * (1 + boost * 0.38), f);
    }
  }
  function track(points, color, w = 1.3, seed = null, speed = 0.55) {
    wire(points, "#010d2955", w + 2);
    wire(points, color, w);
    if (seed != null) signal(points, seed % 2 === 0 ? sun : hotBlue, seq(seed + 4), speed, 2.1);
  }
  function bolt(x, z) {
    const p = P(x, 2, z);
    ellipse(p, 7.5, 4.6, "#041535");
    ellipse(p, 6, 3.5, gradient([p[0] - 6, p[1]], [p[0] + 6, p[1]], ...gold));
    ellipse(p, 3.7, 2.2, "#334968");
    wire(
      [
        [p[0] - 2.8, p[1] + 0.8],
        [p[0] + 2.8, p[1] - 0.8],
      ],
      "#061d3e",
      1.1,
    );
  }
  function shadowOnPCB(x, z, w, d) {
    const c = P(x, 0, z + 4);
    shine(c, w * 0.8, steelMist, 0.95, d * 0.56);
    for (let i = 5; i > 0; i--) tile(x + 2, z + 6, w + 3 * i, d + 2.3 * i, 0.1, "#010a2160", null, 0, 8);
  }
  function connector(x, z, y, w, d, type) {
    const mat = type ? gold : metal;
    const p = P(x - w / 2, y, z - d / 2),
      q = P(x + w / 2, y, z + d / 2);
    tile(x, z, w, d, y, gradient(p, q, ...mat), type ? "#ffcb684d" : "#cdedff33", 0.5, 0.7);
  }
  function board(i) {
    const under = night ? "#06142c" : "#0c2344";
    block(0, 0, 315, 364, -56, -50, under, ["#16365c", "#08172e", "#192e53"], null, 10);
    block(0, 0, 320, 368, -51, -8, "#152e55", ["#0e274e", "#18396b", "#12315d", "#0b2141"], "#6c8cab", 8);
    const rail = (y, col, size) => wire([P(-152, y, 184), P(152, y, 184)], col, size);
    rail(-48, "#5783bb", 0.9);
    rail(-50, "#051834", 1.3);
    for (let k = -20; k <= 20; k++) {
      const x = k * 7.3;
      const a = P(x - 1.9, -1, 184.3),
        b = P(x + 1.9, -10, 184.3);
      draw([a, P(x + 1.9, -1, 184.3), b, P(x - 1.9, -10, 184.3)], gradient(a, b, ...gold));
    }
    for (let s of [-1, 1]) {
      const lit = P(s * 141, -29, 184);
      ellipse(lit, 4.4, 4.4, "#02112d");
      ellipse(lit, 2.4, 2.4, "#ffcd6d");
      if (compact) wire([P(s * 124, -28, 184), P(s * 49, -28, 184)], "#5882b4", 1.5);
    }
    if (compact) {
      const codes = ["PSWF", "GPU", "MD"];
      print(0, -29, 184, codes[i], 21, "#deefff", 600, 1);
    }
    block(
      0,
      0,
      320,
      368,
      -7,
      0,
      ["#627fa4", "#284d79", "#16375e", "#2d5183", "#132f50"],
      ["#6882a2", "#1b3b66", "#0b1c35"],
      "#aac7e9",
      8,
    );
    tile(0, 0, 307, 354, 0.1, null, "#93b7e277", 1.15, 8);
    tile(0, 0, 295, 343, 0.2, null, "#8fc0f124", 1, 8);
    for (let s of [-1, 1]) for (let t of [-1, 1]) bolt(s * 144, t * 165);
    // Parallel PCB traces with 45-degree bends and plated through holes.
    for (let j = 0; j < 23; j++) {
      const z = -148 + 13 * j;
      for (let s of [-1, 1]) {
        const x = 95 + seq(i * 13 + j + s) * 42;
        const end = z + (j % 2 ? 1 : -1) * (8 + seq(j + 3) * 33);
        const k = (s === 1 && i !== 2) || (s === -1 && i !== 0);
        const route = sketch(
          [
            [s * 149, z],
            [s * x, z],
            [s * (x - abs(end - z)), end],
            [s * 42, end],
          ],
          0.6,
        );
        track(route, k && j % 5 === 3 ? "#c6924b" : "#72a6d494", 1.02);
        const via = P(s * x, 0.65, z);
        ellipse(via, 2.1, 1.45, "#93bbdb");
        ellipse(via, 1.25, 0.75, "#0c2046");
      }
    }
    for (let j = 0; j < 40; j++) {
      const x = -135 + j * 6.93;
      const len = 15 + round(seq(j + 9) * 21),
        z = 177 - len;
      wire(
        sketch(
          [
            [x, 180],
            [x, z],
            [x * 0.8, z - abs(x * 0.2)],
          ],
          0.7,
        ),
        "#87c3df80",
        1.06,
      );
      if (j % 4 === 0) ellipse(P(x, 0.7, z), 2.4, 1.35, "#d4ac5e");
      connector(x, 178, 1, 3.9, 9, true);
    }
    for (let j = 0; j < 7; j++)
      for (const s of [-1, 1]) {
        const x = s * (129 + seq(j + i) * 7),
          z = -118 + 39 * j;
        const n = 8 + seq(17 * j) * 5;
        block(x, z, 9, n, 1, 5, "#1a2a46", "#040f21", "#7796b2", 1);
        for (const side of [-1, 1]) connector(x, z + side * n * 0.36, 5.5, 9, 2.6, false);
      }
  }
  function bridgesBetween(i) {
    if (compact) return;
    part = i;
    for (let j = 0; j < 3; j++) {
      const z = -112 + j * 112;
      block(175, z, 60, 45, -6, 2, ["#6f7e99", "#0a1e3f", "#3c5574"], "#17233b", "#9caab2", 3);
      for (let k = -2; k <= 2; k++) {
        const lane = z + k * 7;
        const pts = [
          [127, 3],
          [146, 3],
          [155, 9],
          [165, 12],
          [185, 12],
          [196, 9],
          [205, 3],
          [223, 3],
        ].map(([x, y]) => P(x, y, lane));
        wire(pts, "#432b17", 6.3);
        wire(pts, gradient(pts[0], pts[7], ...gold), 4.5);
        wire(pts, "#fff2ab", 0.8);
        if (k % 2 === 0) signal(pts, i === 0 ? sun : hotBlue, 0.31 * k + 0.25 * j + 0.38 * i, 0.83, 2.9);
      }
      for (const x of [143, 207]) {
        block(x, z, 13, 47, 1, 7, ["#b48136", "#ffdf8d", "#a6681a"], "#4c2809", "#ffc569", 1);
        for (let k = -2; k <= 2; k++) connector(x, z + k * 7, 8, 14, 3.4, true);
      }
    }
  }
  function desktopBase() {
    for (let i = 0; i < 3; i++) {
      part = i;
      const p = P(0, -53, 28);
      shine(p, 243, steelMist, night ? 0.93 : 0.43, 154);
      shine(P(0, -64, 165), 240, steelMist, 0.54, 63);
      const bottom = rim(3, 6, 318, 362, -60, 9);
      g.save();
      g.shadowColor = night ? "#000a" : "#16325780";
      g.shadowOffsetY = 9 * scale;
      g.shadowBlur = 20 * scale;
      draw(bottom, night ? "#071023" : "#7f91ae");
      g.restore();
    }
    for (let i = 0; i < 3; i++) {
      part = i;
      board(i);
    }
    bridgesBetween(0);
    bridgesBetween(1);
  }
  function portraitPaths() {
    if (!compact) return;
    for (let k = 0; k < 2; k++) {
      for (let lane = -2; lane <= 2; lane++) {
        const v = lane * 8;
        const pts = [
          [282, 331 + v],
          [363 - v, 331 + v],
          [431 - v, 399 + v],
          [431 - v, 556],
          [478, 603],
        ].map(([x, y]) => [k === 0 ? x : 700 - x, y + 420 * k]);
        wire(pts, night ? "#75baff69" : "#6c98cb9e", 2.1);
        if (lane % 2 === 0) signal(pts, k ? hotBlue : sun, lane * 0.2 + 0.31 * k, 0.36, 3.5);
      }
    }
  }
  function socket(x, z, w, d, top, face, edge = "#acdeff") {
    shadowOnPCB(x, z, w, d);
    for (const s of [-1, 1]) {
      for (let a = -w * 0.43; a < w * 0.45; a += 8) connector(x + a, z + s * d * 0.5, 2.3, 4.5, 15, true);
      for (let b = -d * 0.4; b < d * 0.45; b += 8) connector(x + s * w * 0.5, z + b, 2.3, 15, 4.5, true);
    }
    block(x, z, w, d, 3, top - 8, ["#60769d", "#1f395e", "#071939"], ["#1b263a", "#040e20"], "#688ebd", 4);
    block(x, z, w - 9, d - 8, top - 7, top - 4, face, ["#91abc2", "#1d3c65"], edge, 3);
    block(x, z, w - 14, d - 13, top - 4, top, face, ["#41608c", "#172b52"], edge, 3);
  }

  // Opening commands from the LAMMPS-ESP water input, shared by the
  // two renderers so the laptop stays readable during start-up.
  const inputLines = [
    ["units", "real"],
    ["atom_style", "full"],
    ["bond_style", "harmonic"],
    ["angle_style", "harmonic"],
    ["pair_style", "lj/cut/coul/esp", "9.0"],
    ["kspace_style", "esp", "1.0e-4"],
  ];
  const graphite = "#202638";
  let cellWidth = 7.225;
  function drawInput(g) {
    g.scale(4, 4);
    g.fillStyle = graphite;
    g.fillRect(0, 0, 274, 165);
    g.fillStyle = "#30384d";
    g.fillRect(0, 0, 274, 21);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ["#df847e", "#e9c674", "#81c5a7"][i];
      g.beginPath();
      g.arc(11 + 10 * i, 10.8, 2.9, 0, tau);
      g.fill();
    }
    g.fillStyle = "#e4e9f1";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "500 12px Menlo, monospace";
    g.fillText("in.esp", 137, 10.6);
    g.textAlign = "left";
    g.font = "11.6px Menlo, monospace";
    g.fillStyle = "#9bceb1";
    g.fillText("# SPC/E water", 24, 34);
    g.fillStyle = "#2e384b";
    g.fillRect(18, 27, 1, 112);
    inputLines.forEach(([keyword, argument, value], i) => {
      const y = 51 + i * 16;
      g.fillStyle = "#738399";
      g.font = "10px Menlo,monospace";
      g.fillText(String(i + 1), 6, y);
      g.font = "bold 12px Menlo,monospace";
      g.fillStyle = i >= 4 ? "#ffb697" : "#9ad7fa";
      g.fillText(keyword, 24, y);
      g.font = "12px Menlo,monospace";
      if (i === 0) cellWidth = g.measureText("0").width;
      g.fillStyle = i >= 4 ? "#d9f5c9" : "#f6f3ec";
      g.fillText(argument, 121, y);
      if (value) {
        g.fillStyle = "#f8d078";
        g.fillText(value, 121 + g.measureText(argument + " ").width, y);
      }
    });
    g.fillStyle = "#265481";
    g.fillRect(0, 146, 274, 19);
    g.fillStyle = "#d7edff";
    g.font = "bold 10.6px Menlo,monospace";
    g.fillText("LAMMPS", 9, 156);
    g.textAlign = "right";
    g.font = "10.6px Menlo,monospace";
    g.fillText("21,624 atoms", 264, 156);
    const glaze = g.createLinearGradient(0, 0, 274, 165);
    glaze.addColorStop(0, "#b6d0ee0c");
    glaze.addColorStop(0.55, "#d3def400");
    glaze.addColorStop(1, "#c8ddff0d");
    g.fillStyle = glaze;
    g.fillRect(0, 0, 274, 165);
  }
  const widths = inputLines.map((line) => line.slice(1).join(" ").length);
  const edgeX = (len) => 121 + len * cellWidth;
  // Only the last two arguments are edited. Durations are in seconds.
  const editStart = time;
  const key = 0.22, erase = 0.13, lead = 0.55, rest = 0.48;
  const editSpan = (n, hold) => lead + n * erase + rest + n * key + hold;
  const firstEdit = editSpan(widths[4], 0.85);
  const secondEdit = editSpan(widths[5], 2.25);
  const scanRate = 0.097 * opts.pace;
  const editCycle = firstEdit + secondEdit + 0.29 / scanRate;
  function editorState(t) {
    const phase = ((t - editStart) / opts.pace) % editCycle;
    const masks = [null, null];
    let line, edge;
    if (phase >= firstEdit + secondEdit) {
      // Keep the original highlight timing for the first four commands.
      const step = (phase - firstEdit - secondEdit) * scanRate;
      line = step < 0.077 ? 0 : step < 0.146 ? 1 : step < 0.215 ? 2 : 3;
      edge = widths[line];
    } else {
      line = phase < firstEdit ? 4 : 5;
      const n = widths[line];
      const dt = phase - (line === 4 ? 0 : firstEdit) - lead;
      const count = dt < n * erase
        ? max(0, n - max(0, dt) / erase)
        : min(n, max(0, (dt - n * erase - rest) / key));
      // Ease the text edge and caret together across each character cell.
      const f = frac(count);
      const eased = f * f * f * (10 + f * (-15 + 6 * f));
      edge = floor(count) + mix(f, eased, 0.42);
      if (edge < n) masks[line - 4] = edgeX(edge);
    }
    // A continuous 3.6-second pulse, independent of typing and line changes.
    const caretOpacity = 0.52 + 0.29 * sin((tau * t) / (opts.pace * 3.6));
    return { y: 51 + line * 16, caret: edgeX(edge) + 1.5, masks, caretOpacity };
  }
  const windows = [prolate(4.8), window0, prolate(9.2)];
  function instrumentsLeft() {
    part = 0;
    for (let j = 0; j < 7; j++) {
      const x = 96 + j * 5;
      const pts = sketch(
        [
          [x - 23, -98],
          [x, -75],
          [x, 15 + j * 3],
          [x + 12, 27 + j * 3],
          [x + 12, 113],
          [158, 113],
        ],
        1,
      );
      track(pts, j % 2 ? "#88c7ff" : "#deae56", 1.35, null, 0.36);
    }
    shadowOnPCB(0, -61, 275, 184);
    block(0, -63, 274, 169, 1, 11, ["#d1d6dc", "#96a8b7", "#bcc5cd"], ["#647c95", "#28384c"], "#b0bac1", 6);
    tile(0, -78, 248, 96, 12, "#111e32", null, 0, 3);
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 14; k++) {
        if (j === 5 && k >= 4 && k < 9) continue;
        tile((k - 6.5) * 17.2, -116 + j * 15.4, 15.2, 12.8, 13, "#2e3c51", "#55687a", 0.7, 1.4);
      }
    tile(-8.6, -39, 84, 12.8, 13, "#2e3c51", "#55687a", 0.7, 1.4);
    tile(0, -5, 79, 34, 12, "#bcc7d0", "#7c8a99", 1, 3);
    for (let i = 0; i < 2; i++) {
      const z = 68 + i * 62,
        level = 20;
      socket(0, z, 233, 52, level, ["#fffef6", "#e1f1ff", "#acc8e9", "#f5fbff"], "#d3e7ff");
      print(-62, level + 1, z + 1, i ? "SOG" : "PSWF", 22, "#14396b", 650, 0.92);
      wire(
        sketch(
          [
            [-21, z - 15],
            [-21, z + 15],
          ],
          level + 1,
        ),
        "#3b5a7f63",
        1.3,
      );
      wire(
        sketch(
          [
            [-8, z + 13],
            [94, z + 13],
          ],
          level + 1,
        ),
        "#47659982",
        0.9,
      );
      for (let k = 0; k < (i ? 4 : 1); k++) {
        const pts = [];
        for (let j = 0; j <= 72; j++) {
          const u = j / 36 - 1;
          const h = i ? exp(-sq(u) * (1.9 + 4.1 * k * k)) * (0.98 - 0.13 * k) : window0(u);
          pts.push(P(42 + u * 50, level + 1, z + 13 - 28 * h));
        }
        wire(pts, ["#1165bc", "#00a7b5", "#f58c1a", "#35539e"][k], 2);
      }
    }
  }
  let inputLayer;
  function notebookDisplay(t) {
    part = 0;
    if (!inputLayer) {
      inputLayer = document.createElement("canvas");
      inputLayer.width = 1096;
      inputLayer.height = 660;
      drawInput(inputLayer.getContext("2d"));
    }
    const a = P(-132, 192, -173),
      b = P(132, 192, -173),
      c = P(-132, 19, -139);
    const state = editorState(t);
    g.save();
    g.transform((b[0] - a[0]) / 274, 0, (c[0] - a[0]) / 165, (c[1] - a[1]) / 165, a[0], a[1]);
    g.fillStyle = "#111a27";
    g.beginPath();
    g.roundRect(-6, -6, 286, 177, 5);
    g.fill();
    g.drawImage(inputLayer, 0, 0, 274, 165);
    g.fillStyle = graphite;
    state.masks.forEach((x, i) => {
      if (x !== null) g.fillRect(x, 107 + i * 16, 274 - x, 16);
    });
    g.fillStyle = "#91c3ed2a";
    g.fillRect(0, state.y - 8, 274, 16);
    g.fillStyle = "#ffc79c";
    g.fillRect(0, state.y - 8, 2.1, 16);
    g.fillStyle = `rgba(244,233,204,${state.caretOpacity})`;
    g.fillRect(state.caret - 0.8, state.y - 6.1, 1.6, 12.2);
    g.restore();
  }
  function instrumentsMiddle() {
    part = 1;
    for (let side of [-1, 1]) {
      for (let j = 0; j < 14; j++) {
        const pts = sketch(
          [
            [side * 148, (j - 6) * 18],
            [side * (126 - (j % 4) * 5), (j - 6) * 18],
            [side * (97 - (j % 4) * 5), (j - 6) * 18 + 29],
            [side * 53, (j - 6) * 18 + 29],
          ],
          1,
        );
        track(
          side === 1 ? pts.slice().reverse() : pts,
          j % 3 === 0 ? "#d7a150" : "#65c9fa",
          1.36,
          j % 3 === 0 ? j + 3 * side : null,
          0.57,
        );
      }
      for (let z of [42, 84, 126]) {
        const x = side * 118;
        block(x, z, 23, 25, 1, 8, ["#0a1a30", "#33527c"], "#071229", "#89a7c9", 2);
        for (let i = -1; i <= 1; i++) connector(x + i * 6, z - 9, 8, 3, 7, true);
        tile(x, z + 4, 14, 5, 8.1, "#528cb5");
      }
    }
    for (let j = -9; j <= 9; j++) {
      const x = 11 * j;
      track(
        sketch(
          [
            [x * 1.11, -153],
            [x * 1.11, -90],
            [x, -79],
            [x, 52],
          ],
          2,
        ),
        j % 2 ? "#6eafd9" : "#d7994d",
        1.64,
        j % 3 ? null : j,
        0.42,
      );
      ellipse(P(x * 1.11, 2, -153), 2.7, 1.8, "#ffd578");
    }
    const nameplate = ["#21477a", "#12386b", "#072144"];
    for (let j = 0; j < 2; j++) {
      const x = j ? 62 : -62;
      socket(x, -23, 111, 43, 19, nameplate, "#7ebcff");
      print(x, 20, -23, j ? "ESP" : "SOG-Net", j ? 21 : 18, "#effaff", 630, 0.91);
    }
    shadowOnPCB(0, 85, 185, 124);
    for (let side of [-1, 1]) {
      for (let i = -11; i < 12; i++) connector(i * 7.6, 85 + side * 67, 4, 4, 17, true);
      for (let i = -8; i < 9; i++) connector(side * 97, 85 + i * 7.25, 4, 16, 4, true);
    }
    block(0, 85, 187, 132, 1, 12, ["#102746", "#122c54"], ["#516a8a", "#0a1b32"], "#86b4df", 5);
    block(0, 85, 174, 121, 12, 18, ["#258eab", "#176886", "#0b4158"], ["#42a5ad", "#083140"], "#75cdd4", 4);
    for (let k = -1; k < 2; k++) {
      for (let i of [-1, 1]) {
        block(i * 72, 85 + 31 * k, 19, 25, 18, 22, ["#527299", "#182d50"], "#07152d", "#0b203a", 2);
        for (let j = -1; j < 2; j++) connector(i * 72 + j * 4.7, 85 + 31 * k + 5, 22, 3, 5, false);
      }
    }
    for (let i = -8; i <= 8; i++)
      for (let side of [-1, 1]) connector(i * 6.5, 85 + side * 53, 18, 3, 5, true);
    block(0, 85, 122, 96, 18, 25, metal, "#40516a", "#e3f7ff", 3);
    block(0, 85, 115, 88, 25, 28, ["#143e92", "#30c7ec", "#1889c7", "#173572"], "#064977", "#91f5ff", 3);
    for (let i = -5; i < 6; i++)
      for (let j = -4; j < 5; j++) {
        tile(
          i * 9.6,
          85 + j * 9,
          8.2,
          7.7,
          28.4,
          seq((i + 20) * 17 + j) > 0.5 ? "#0023775c" : "#51e6ff3b",
          "#a4effe44",
          0.56,
        );
      }
  }
  const glassOf = (color) => glass(rgb(color), 108);
  const ionInk = ["#db9222", "#1f6598"].map(glassOf);
  // Mirrored centers and a common width keep both lobes on the grid.
  // Heights show the magnitude of the signed density. Hue and the two
  // source glyphs retain its sign even when both weights are equal.
  const windowAt = (u) => (abs(u) >= 1 ? 0 : window0(abs(u)));
  function assignment(t) {
    const phase = 0.65 * t,
      x = 55 + 6.5 * sin(phase),
      z = 4 * cos(phase);
    const width = 61.5 + 4.6 * cos(phase);
    return { x, z, width, level: 108 + 3 * sin(0.9 * t) + 4 * attention[1] };
  }
  const reliefAt = (q) => 36 * opts.relief * abs(q);
  const signedX = (u, s) => windowAt((u + s.x) / s.width) - windowAt((u - s.x) / s.width);
  function chargeMap(t) {
    part = 1;
    for (let i = -5; i <= 5; i++) {
      const j = round(3 * sin(i * 0.75 - t * 2.8));
      tile(i * 9.6, 85 + j * 9, 8, 7.6, 28.6, "#aaffffc9");
    }
    tile(0, 85, 87, 53, 29, "#0a3063c4", "#7ce4f9", 1.1, 3);
    print(0, 30, 87, "GPU", 30, "#effdff", 680, 0.94);
    for (let side of [-1, 1]) {
      const p = P(side * (30 + 53 * sin(t * 1.8)), 29, 85 + side * 42);
      spark(p, hotBlue, 2.5);
    }
    for (const x of [-105, 105]) {
      for (const z of [-159, -59]) {
        wire([P(x, 2, z), P(x, 94, z)], "#69869e", 4);
        ellipse(P(x, 5, z), 5, 3, "#f2c073");
      }
    }
    const s = assignment(t);
    const ink = [rgb("#2c6aa6"), rgb("#c0d6de"), rgb("#eca141")];
    const X = Array.from({ length: 21 }, (_, i) => signedX((i - 10) * 12.6, s));
    const lattice = Array.from({ length: 13 }, (_, j) => {
      const z = (j - 6) * 12.6,
        Z = windowAt((z - s.z) / s.width);
      return X.map((w, i) => {
        const q = w * Z;
        return { q, p: P((i - 10) * 12.6, 111 - 0.165 * z + reliefAt(q), z - 104) };
      });
    });
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 20; i++) {
        const a = lattice[j][i],
          b = lattice[j][i + 1],
          c = lattice[j + 1][i + 1],
          d = lattice[j + 1][i];
        const q = (a.q + b.q + c.q + d.q) * 0.25;
        const col = tint(ink[1], ink[q > 0 ? 2 : 0], sat(abs(q) * 1.22));
        draw([a.p, b.p, c.p, d.p], "rgb(" + col.join(",") + ")", "#557992", 0.85);
      }
    for (const row of lattice)
      for (const { p, q } of row) {
        const r = 1.08 + abs(q);
        ellipse(p, r, r, abs(q) < 0.1 ? "#edf6fa" : q > 0 ? "#af6617" : "#1e4b80");
      }
    for (let i = 0; i < 2; i++) {
      const x = i ? s.x : -s.x,
        y = 111 - 0.165 * s.z;
      const p = P(x, y + s.level, s.z - 104),
        b = P(x, y + reliefAt(1), s.z - 104);
      for (let j = 0; j < 4; j++) {
        const f = frac(0.69 * t + 0.25 * j);
        ellipse(xy(p, b, 0.22 + 0.76 * f), 1.72, 1.72, i ? "#205b86" : "#d38621");
      }
      bead(p, 15.4, ionInk[i]);
      const [a, v] = p;
      wire(
        [
          [a - 5, v],
          [a + 5, v],
        ],
        "#fbf7e9",
        2.2,
      );
      if (!i)
        wire(
          [
            [a, v - 5],
            [a, v + 5],
          ],
          "#fbf7e9",
          2.2,
        );
    }
  }
  // Molecular cell. A rotating ball-and-stick schematic of the TFSI anion
  // with a lithium ion. This is separate from the research trajectory.
  const platformZ = 23;
  // Equal and opposite forces on a pair of unlike charges. Reuse the
  // color convention of the assignment mesh, plus explicit signs.
  function forceInlay(c) {
    c.save();
    c.lineJoin = c.lineCap = "round";
    for (const side of [-1, 1]) {
      c.save();
      c.translate(0, -40);
      c.scale(side, 1.52);
      c.fillStyle = side < 0 ? "#c68317" : "#185d97";
      c.beginPath();
      c.arc(41, 0, 10.6, 0, tau);
      c.fill();
      c.lineWidth = 2.5;
      c.strokeStyle = "#fff";
      c.beginPath();
      c.moveTo(36.4, 0);
      c.lineTo(45.6, 0);
      if (side < 0) {
        c.moveTo(41, -4.6);
        c.lineTo(41, 4.6);
      }
      c.stroke();
      c.lineWidth = 2.5;
      c.strokeStyle = "#294863";
      c.beginPath();
      c.moveTo(26, 0);
      c.lineTo(5, 0);
      c.moveTo(11.4, -4.2);
      c.lineTo(5, 0);
      c.lineTo(11.4, 4.2);
      c.stroke();
      c.restore();
    }
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.fillStyle = "#163452";
    c.font = "600 21px Helvetica Neue,Arial,sans-serif";
    c.translate(0, 4);
    c.scale(1, 1.42);
    c.fillText("Long-range", 0, 0, 128);
    c.fillText("forces", 0, 23, 96);
    c.restore();
  }
  function orbit(r, y, from = 0, span = tau, steps = 96, z = platformZ) {
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const ang = from + (span * i) / steps;
      points.push(P(r * cos(ang), y, z + r * sin(ang)));
    }
    return points;
  }
  function disc(r, y0, y1, plate, side, border) {
    const top = orbit(r, y1),
      bt = orbit(r, y0);
    draw(
      [...top.slice(0, 49), ...bt.slice(0, 49).reverse()],
      gradient(top[0], top[48], ...side),
      "#132947",
      1,
    );
    draw(top, gradient(top[60], top[19], ...plate), border, 1.25);
  }
  function instrumentsRight() {
    part = 2;
    for (let i = -4; i <= 4; i++) {
      const u = i * 7.5;
      const points = sketch(
        [
          [-137, 113 + u],
          [-100 + u, 113 + u],
          [-42 + u, 55 + u],
        ],
        2,
      );
      track(points, "#eab65e", 1.3, null);
      const pts = sketch(
        [
          [-136, -115 + u],
          [-77 - u, -115 + u],
          [-38 - u, -76 + u],
          [-38 - u, -40],
        ],
        2,
      );
      track(pts, "#7fc8f4", 1.45, null);
    }
    shadowOnPCB(0, platformZ, 227, 198);
    disc(126, 2, 12, ["#798eac", "#0c1d3d"], ["#152b45", "#415777", "#091329"], "#99b6c8");
    disc(121, 12, 16, metal, ["#5cefff", "#2489bd", "#70fcff"], "#c0ebfc");
    disc(115, 16, 24, ["#163a69", "#355e86", "#0f2451"], metal, "#daf1fc");
    const top = orbit(94, 24.6);
    draw(top, gradient(top[71], top[24], "#c2d4dc", "#e0e9ec", "#bdccd0", "#afc1c5"), "#8ba8b4", 2);
    wire(orbit(86, 25), "#617f9699", 1);
    const o = P(0, 25, platformZ),
      u = P(1, 25, platformZ),
      v = P(0, 25, platformZ + 1);
    g.save();
    g.transform(u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]);
    forceInlay(g);
    g.restore();
    for (let k = 0; k < 100; k++) {
      const a = (k * tau) / 100,
        r = k % 5 === 0 ? 98 : 104;
      wire(
        [P(r * cos(a), 25, platformZ + r * sin(a)), P(112 * cos(a), 25, platformZ + 112 * sin(a))],
        k % 5 ? "#7c9fbc" : "#ffd36b",
        k % 5 ? 1.05 : 2.76,
      );
    }
    for (let i = 0; i < 4; i++) {
      const s = i < 2 ? -1 : 1,
        z = i % 2 ? 137 : -123;
      block(s * 100, z, 46, 20, 2, 8, ["#678eb1", "#16315a"], "#122344", "#7a97b5", 2);
      for (let k = -2; k < 3; k++) connector(s * 100 + k * 7.6, z, 9, 4, 9, k === i - 2);
    }
  }
  const atoms = [],
    bonds = [];
  const chemistry = {
    N: [17.8, "#215ce5"],
    S: [21, "#ffad0c"],
    C: [17.9, "#405776"],
    O: [15.1, "#fb4e47"],
    F: [14.8, "#20cfc1"],
    Li: [15.4, "#9656ed"],
  };
  const spheres = Object.fromEntries(
    Object.entries(chemistry).map(([kind, data]) => [kind, glassOf(data[1])]),
  );
  function atom(kind, pos, parent) {
    const idx = atoms.push({ kind, pos }) - 1;
    if (parent != null) bonds.push([parent, idx]);
    return idx;
  }
  function sum(a, b, k = 1) {
    return a.map((n, i) => n + b[i] * k);
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function unit(v) {
    const n = hypot(...v);
    return v.map((k) => k / n);
  }
  function tetrahedral(axis, u, v, angle) {
    const a = sqrt(8) / 3;
    return axis.map((x, i) => x / 3 + a * (u[i] * cos(angle) + v[i] * sin(angle)));
  }
  atom("N", [0, 0, 0]);
  for (const side of [-1, 1]) {
    const axis = unit([side * 0.89, 0.46, 0.04]),
      b = unit(cross(axis, [0, 0, side])),
      c = cross(axis, b);
    const sp = axis.map((k) => k * 1.58),
      s = atom("S", sp, 0);
    for (let i = 0; i < 3; i++) {
      const v = tetrahedral(axis, b, c, (tau * i) / 3 + 0.35 + side * 0.19);
      if (i !== 0) atom("O", sum(sp, v, 1.44), s);
      else {
        const cp = sum(sp, v, 1.83),
          carbon = atom("C", cp, s);
        const side1 = unit(cross(v, [0, 0, 1])),
          side2 = cross(v, side1);
        for (let m = 0; m < 3; m++) {
          const dv = tetrahedral(v, side1, side2, (tau * m) / 3 + side * 0.28);
          atom("F", sum(cp, dv, 1.33), carbon);
        }
      }
    }
  }
  const lithium = atom("Li", [0, 2.44, -0.74]);
  // Keep the same two oxygen sites through a camera rotation.
  const ligandSites = atoms
    .map(({ kind, pos }, i) => ({
      kind,
      i,
      distance: hypot(...pos.map((x, j) => x - atoms[lithium].pos[j])),
    }))
    .filter((a) => a.kind === "O")
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 2);
  function cylinder(a, b, r) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = hypot(dx, dy);
    if (len < 3) return;
    const v = (dy * r) / len,
      u = (-dx * r) / len;
    const bevel = gradient(
      [a[0] - v, a[1] - u],
      [a[0] + v, a[1] + u],
      "#39526d",
      "#96b0c8",
      "#f6fcff",
      "#bdd9ed",
      "#5f7594",
    );
    wire([a, b], "#1b315f69", 2 * r + 1.7);
    wire([a, b], bevel, 2 * r);
  }
  function molecule(t) {
    part = 2;
    const boost = attention[2],
      az = 0.17 + 0.63 * sin(0.72 * t),
      tip = 0.02 + 0.32 * cos(0.83 * t),
      roll = 0.19 * sin(0.61 * t) + 0.08;
    const lift = 143 + 4 * sin(t * 0.92) + boost * 6;
    const coords = atoms.map(({ pos, kind }, i) => {
      let [x, y, z] = pos;
      if (i === lithium) {
        x += 0.37 * sin(t);
        y += 0.12 * cos(1.43 * t);
        z += 0.17 * sin(1.3 * t);
      }
      const u = x * cos(az) - z * sin(az),
        v = x * sin(az) + z * cos(az);
      const h = y * cos(tip) - v * sin(tip),
        w = y * sin(tip) + v * cos(tip);
      const horizontal = u * cos(roll) - h * sin(roll);
      const vertical = h * cos(roll) + u * sin(roll);
      // Orient the molecule in the camera's up and depth directions.
      const unitLength = 30.6;
      const p = P(
        horizontal * unitLength,
        lift + unitLength * (vertical * tilt + w * lean),
        -17 + unitLength * (w * tilt - vertical * lean),
      );
      return { p, i, kind, r: chemistry[kind][0] * 0.87 };
    });
    const ion = coords[lithium].p;
    g.setLineDash([3.5, 5]);
    for (const site of ligandSites) wire([coords[site.i].p, ion], night ? "#d8eaffcc" : "#374f99ba", 1.5);
    g.setLineDash([]);
    const drawable = bonds.map(([a, b]) => ({
      a: coords[a],
      b: coords[b],
      depth: min(coords[a].p[3], coords[b].p[3]) - 0.01,
    }));
    for (const site of coords) drawable.push({ site, depth: site.p[3] });
    drawable.sort((a, b) => a.depth - b.depth);
    for (const item of drawable) {
      if (item.site) {
        const { p, r, kind } = item.site;
        if (kind === "Li") shine(p, 47, pinkMist, 0.82);
        bead(p, r, spheres[kind]);
        if (kind === "Li") {
          wire(
            [
              [p[0] - 5, p[1]],
              [p[0] + 5, p[1]],
            ],
            "#ffffff",
            2.1,
          );
          wire(
            [
              [p[0], p[1] - 5],
              [p[0], p[1] + 5],
            ],
            "#ffffff",
            2.1,
          );
        }
      } else cylinder(item.a.p, item.b.p, 3.65);
    }
  }
  function initArt() {
    if (!view.width || !view.height || !scale) return;
    paths.length = 0;
    g = back;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.clearRect(0, 0, width, height);
    portraitPaths();
    desktopBase();
    instrumentsLeft();
    instrumentsMiddle();
    instrumentsRight();
    initialized = true;
  }
  let studio = null;
  function compose() {
    if (studio) {
      studio.draw(time, attention);
      return;
    }
    if (!initialized) return;
    g = front;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.clearRect(0, 0, width, height);
    g.drawImage(copper, 0, 0, width, height);
    pulse(time);
    notebookDisplay(time);
    chargeMap(time);
    molecule(time);
    for (let j = 0; j < 3; j++) {
      part = j;
      const a = attention[j],
        x = frac(time * 0.225 - 0.32 * j);
      const l = P(-140, -46, 184),
        r = P(140, -46, 184),
        c = xy(l, r, x);
      const color = j === 1 ? hotBlue : sun;
      wire([l, r], color + "50", 1.6);
      const start = xy(l, r, max(0, x - 0.32)),
        end = xy(l, r, min(1, x + 0.21));
      wire([start, end], gradient(start, end, color + "00", color, color + "00"), 2.3);
      shine(c, 25, j === 1 ? aquaMist : goldMist, 0.78, 7);
      if (a > 0.01) {
        g.globalAlpha = a;
        wire([l, r], color, 2.7);
        g.globalAlpha = 1;
        shine(xy(l, r, 0.5), 154, j === 1 ? aquaMist : goldMist, a * 0.24, 34);
      }
    }
  }
  const running = () => inView && !flowPaused && !document.hidden && area.isConnected;
  function tick(now) {
    job = 0;
    if (!running()) {
      stamp = 0;
      return;
    }
    if (!stamp || now - stamp >= 1000 / 45 - 1) {
      const dt = stamp ? min(0.07, (now - stamp) / 1000) : 0;
      stamp = now;
      time += dt * opts.pace;
      for (let j = 0; j < 3; j++)
        attention[j] = mix(attention[j], +(j === (aimed < 0 ? focused : aimed)), 1 - exp(-dt * 6.7));
      compose();
    }
    if (!job) job = requestAnimationFrame(tick);
  }
  function updateFlow() {
    control.setAttribute("aria-label", flowPaused ? "Play research animation" : "Pause research animation");
    control.classList.toggle("is-paused", flowPaused);
    if (running() && !job) {
      stamp = 0;
      job = requestAnimationFrame(tick);
    }
    if (!running() && job) {
      cancelAnimationFrame(job);
      job = 0;
      stamp = 0;
    }
  }
  function sizeBoard() {
    const w = area.getBoundingClientRect().width;
    if (w < 2) return;
    compact = area.getBoundingClientRect().height > w;
    width = compact ? 700 : 1200;
    height = compact ? 1260 : 500;
    night = Number(getComputedStyle(root).backgroundColor.match(/[0-9]+/)[0]) < 125;
    if (studio) {
      studio.resize();
      compose();
      updateFlow();
      return;
    }
    scale = min(2.25, max(1, (w / width) * (window.devicePixelRatio || 1)));
    view.width = copper.width = round(width * scale);
    view.height = copper.height = round(height * scale);
    initArt();
    compose();
    updateFlow();
  }
  links.forEach((el, i) => {
    el.addEventListener("pointerenter", () => {
      aimed = i;
    });
    el.addEventListener("pointerleave", () => {
      aimed = -1;
    });
    el.addEventListener("focus", () => {
      focused = i;
    });
    el.addEventListener("blur", () => {
      focused = -1;
    });
    if (i === 2)
      el.addEventListener("click", () => {
        showFilm(2);
      });
  });
  control.addEventListener("click", () => {
    flowPaused = !flowPaused;
    updateFlow();
  });
  const observer = new IntersectionObserver((records) => {
    inView = records[records.length - 1].isIntersecting;
    updateFlow();
  });
  observer.observe(area);
  document.addEventListener("visibilitychange", () => updateFlow());
  reduced.addEventListener("change", (e) => {
    if (e.matches) {
      flowPaused = true;
      updateFlow();
    }
  });
  const ro = new ResizeObserver(sizeBoard);
  ro.observe(area);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", sizeBoard);
  sizeBoard();
  // Use the lightweight drawing above if the browser cannot run WebGL.
  const nearScene = new IntersectionObserver(
    (events) => {
      if (!events.some((e) => e.isIntersecting)) return;
      nearScene.disconnect();
      import("./three/three-0.169.0.module.min.js")
        .then((T) => {
          if (!area.isConnected) return;
          const lab = makeStudio(T);
          if (!lab) return;
          studio = lab;
          area.classList.add("jl-studio");
          sizeBoard();
          copper.width = copper.height = 1;
          inputLayer = null;
          view.width = view.height = 1;
        })
        .catch((err) => {
          studio = null;
          area.classList.remove("jl-studio");
          console.warn("Research illustration", err.message);
          sizeBoard();
        });
    },
    { rootMargin: "800px" },
  );
  nearScene.observe(area);
  function makeStudio(T) {
    const canvas = document.createElement("canvas");
    canvas.className = "jl-view";
    canvas.setAttribute("role", "img");
    canvas.setAttribute(
      "aria-label",
      "A laptop showing a LAMMPS water input, a GPU and a grid showing the magnitude of charge density in two equal peaks, and a molecular model. The disk shows equal and opposite attractive forces between two unlike charges. On the grid, gold marks the positive charge and blue the negative charge.",
    );
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return null;
    const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.autoClear = false;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(),
      D = 1840,
      F = 552;
    const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    const cam = new T.PerspectiveCamera((360 / pi) * Math.atan((0.5 * F) / D), 1200 / F, 100, 3900);
    const aim = v(0, 58, 0);
    const layout = new T.Group();
    scene.add(layout);
    function group(parent, x = 0, y = 0, z = 0) {
      const m = new T.Group();
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }
    const pods = [-1, 0, 1].map((i) => group(layout, i * 348));
    const bridges = group(layout);
    const anim = [];
    const metal = (color, m = 0.5, r = 0.31, extra = {}) =>
      new T.MeshStandardMaterial({ color, metalness: m, roughness: r, ...extra });
    const paint = (color, settings = {}) =>
      new T.MeshBasicMaterial({ color, toneMapped: false, ...settings });
    function mesh(par, geom, mat, x = 0, y = 0, z = 0, shadow = true) {
      const obj = new T.Mesh(geom, mat);
      obj.position.set(x, y, z);
      obj.castShadow = shadow;
      obj.receiveShadow = shadow;
      par.add(obj);
      return obj;
    }
    const units = new T.BoxGeometry();
    units.clearGroups();
    function box(par, x, y, z, w, h, d, mat) {
      const b = mesh(par, units, mat, x, y, z);
      b.scale.set(w, h, d);
      return b;
    }
    const sky = new T.HemisphereLight(0xf0f7ff, 0x879ccc, 0.54);
    scene.add(sky);
    const sunbeam = new T.DirectionalLight(0xfff6e6, 2.4);
    sunbeam.position.set(-630, 865, 352);
    sunbeam.castShadow = true;
    Object.assign(sunbeam.shadow.camera, {
      left: -690,
      right: 690,
      top: 534,
      bottom: -534,
      near: 100,
      far: 1870,
    });
    sunbeam.shadow.mapSize.set(2048, 2048);
    sunbeam.shadow.bias = -0.00034;
    sunbeam.shadow.normalBias = 0.5;
    sunbeam.shadow.radius = 3;
    scene.add(sunbeam);
    const rimLight = new T.DirectionalLight(0xc6e3ff, 1.76);
    rimLight.position.set(270, 190, -580);
    scene.add(rimLight);
    const fill = new T.DirectionalLight(0xe4f2ff, 0.48);
    fill.position.set(410, 360, 240);
    scene.add(fill);
    // A small procedurally lit photo studio. The three broad sources and
    // narrow edge strips are reflected by the metals and the glass.
    const environment = (() => {
      const w = 512,
        h = 256,
        pixels = new Float32Array(w * h * 4);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const az = (i / w - 0.5) * tau,
            alt = (j / h - 0.5) * pi;
          const x = cos(az) * cos(alt),
            y = sin(alt),
            z = sin(az) * cos(alt);
          const rect = (u, v, rx, ry) => sat((1 - abs(u / rx)) * 11) * sat((1 - abs(v / ry)) * 11);
          const windowA = x < 0 ? rect(z + 0.17, y - 0.51, 0.46, 0.23) * 4.8 : 0;
          const windowB = z < 0 ? rect(x - 0.33, y - 0.27, 0.44, 0.086) * 3.7 : 0;
          const line = x > 0 ? rect(z - 0.13, y - 0.23, 0.1, 0.58) * 3.1 : 0;
          const cap = y > 0 ? rect(x + 0.11, z - 0.13, 0.39, 0.44) * 2.7 : 0;
          const floor = y < -0.15 ? 0.39 + 0.38 * -y : 0.025 + max(0, y) * 0.44;
          const base = floor + cap + windowA;
          const idx = 4 * (j * w + i);
          pixels[idx] = base * 0.94 + line * 0.78 + windowB * 0.62;
          pixels[idx + 1] = base + line * 0.98 + windowB * 0.83;
          pixels[idx + 2] = base * 1.09 + line * 1.18 + windowB * 1.04;
          pixels[idx + 3] = 1;
        }
      const src = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
      src.mapping = T.EquirectangularReflectionMapping;
      src.needsUpdate = true;
      const pm = new T.PMREMGenerator(renderer),
        target = pm.fromEquirectangular(src);
      src.dispose();
      pm.dispose();
      return target.texture;
    })();
    scene.environment = environment;
    scene.environmentIntensity = 0.72;
    const ceramic = metal(0x203a5b, 0.28, 0.5),
      deep = metal(0x13253d, 0.24, 0.48),
      black = metal(0x0c141c, 0.19, 0.5);
    const satin = metal(0xbbc6cd, 0.62, 0.41),
      titanium = metal(0x76899c, 0.66, 0.38),
      chrome = metal(0xd1dce5, 0.78, 0.33);
    const bronze = metal(0xb78755, 0.7, 0.44),
      brass = metal(0xe2ae71, 0.7, 0.39),
      goldEdge = metal(0xf3cf88, 0.74, 0.32);
    const enamel = metal(0x244879, 0.43, 0.25);
    const whiteInk = paint(0xf0f8ff);
    const petrol = metal(0x115472, 0.55, 0.29);
    const planeGeo = new T.PlaneGeometry(),
      sphereGeo = new T.SphereGeometry(1, 32, 22);
    const barrel = new T.CylinderGeometry(1, 1, 1, 48),
      barrelFine = new T.CylinderGeometry(1, 1, 1, 100);
    const yAxis = v(0, 1, 0),
      fineCylinder = new T.CylinderGeometry(1, 1, 1, 10);
    const roundedCache = new Map(),
      batches = new Map();
    function texture(w, h, draw) {
      const source = document.createElement("canvas");
      source.width = w;
      source.height = h;
      const pen = source.getContext("2d");
      draw(pen, w, h);
      const out = new T.CanvasTexture(source);
      out.colorSpace = T.SRGBColorSpace;
      out.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy());
      return out;
    }
    function face(p, x, y, z, w, d, mat) {
      const m = mesh(p, planeGeo, mat, x, y, z, false);
      m.scale.set(w, d, 1);
      m.rotation.x = -pi / 2;
      return m;
    }
    function rounded(w, h, d, r) {
      r = min(r, 0.495 * min(w, h, d));
      const k = w + " " + h + " " + d + " " + r;
      if (roundedCache.has(k)) return roundedCache.get(k);
      const segments = r > 2 ? 7 : 3;
      const geo = new T.BoxGeometry(1, 1, 1, segments, segments, segments);
      const pos = geo.attributes.position,
        norm = geo.attributes.normal;
      const s = (t) => (t < 0 ? -1 : 1);
      const remap = (t) => s(t) * max(0, 2 * abs(t) - 1 / segments);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i);
        const n = v(remap(x), remap(y), remap(z)).normalize();
        pos.setXYZ(
          i,
          s(x) * (w / 2 - r) + n.x * r,
          s(y) * (h / 2 - r) + n.y * r,
          s(z) * (d / 2 - r) + n.z * r,
        );
        norm.setXYZ(i, n.x, n.y, n.z);
      }
      geo.clearGroups();
      roundedCache.set(k, geo);
      return geo;
    }
    function plate(p, x, y, z, w, h, d, r, m) {
      return mesh(p, rounded(w, h, d, r), m, x, y, z);
    }
    function drum(p, x, y, z, r, h, m) {
      const a = mesh(p, r > 35 ? barrelFine : barrel, m, x, y, z);
      a.scale.set(r, h, r);
      return a;
    }
    function torus(p, x, y, z, r, thick, m, start = 0, len = tau) {
      const geo = new T.TorusGeometry(r, thick, 8, max(12, round((112 * len) / tau)), len);
      const ring = mesh(p, geo, m, x, y, z, false);
      ring.rotation.order = "YXZ";
      ring.rotation.set(-pi / 2, start, 0);
      return ring;
    }
    function bead3(p, x, y, z, r, m) {
      const b = mesh(p, sphereGeo, m, x, y, z);
      b.scale.setScalar(r);
      return b;
    }
    // Pack repeated pins, capacitors and wires into instanced draws.
    function stamp(p, geo, m, x, y, z, sx, sy, sz, q) {
      const key = p.id + ":" + geo.id + ":" + m.id;
      if (!batches.has(key)) batches.set(key, { p, geo, m, poses: [] });
      batches
        .get(key)
        .poses.push(new T.Matrix4().compose(v(x, y, z), q || new T.Quaternion(), v(sx, sy, sz)));
    }
    const partBox = (p, m, x, y, z, w, h, d, q) => stamp(p, units, m, x, y, z, w, h, d, q);
    function strut(p, a, b, r, m) {
      const mid = a.clone().lerp(b, 0.5),
        dir = b.clone().sub(a),
        len = dir.length();
      const q = new T.Quaternion().setFromUnitVectors(yAxis, dir.normalize());
      stamp(p, fineCylinder, m, mid.x, mid.y, mid.z, r, len, r, q);
    }
    function batchAll() {
      for (const { p, geo, m, poses } of batches.values()) {
        const inst = new T.InstancedMesh(geo, m, poses.length);
        poses.forEach((pose, i) => inst.setMatrixAt(i, pose));
        inst.castShadow = inst.receiveShadow = !m.isMeshBasicMaterial;
        inst.computeBoundingSphere();
        p.add(inst);
      }
      batches.clear();
    }
    function makeDecal(p, x, y, z, w, d, fn, res = 840) {
      const map = texture(res, round((res * d) / w), fn);
      const m = paint(0xffffff, { map, transparent: true, depthWrite: false });
      return face(p, x, y, z, w, d, m);
    }
    const falloff = texture(256, 256, (g) => {
      const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      for (const [k, a] of [
        [0, 1],
        [0.09, 0.9],
        [0.2, 0.45],
        [0.38, 0.16],
        [0.69, 0.035],
        [1, 0],
      ])
        q.addColorStop(k, "rgba(255,255,255," + a + ")");
      g.fillStyle = q;
      g.fillRect(0, 0, 256, 256);
    });
    function halo(p, x, y, z, r, color, opacity = 0.85) {
      const mat = new T.SpriteMaterial({
        color,
        map: falloff,
        transparent: true,
        depthWrite: false,
        opacity,
        blending: T.AdditiveBlending,
        toneMapped: false,
      });
      const s = new T.Sprite(mat);
      s.position.set(x, y, z);
      s.scale.setScalar(r);
      p.add(s);
      return s;
    }
    function occlude(p, x, h, z, w, d, a = 0.76, blur = 0.055, rad = 18) {
      const map = texture(256, 256, (g) => {
        g.shadowColor = "#000";
        g.shadowBlur = blur * 256;
        g.fillStyle = "#000";
        g.shadowOffsetX = 490;
        for (let j = 0; j < 2; j++) {
          g.beginPath();
          g.roundRect(37 - 490, 37, 182, 182, rad);
          g.fill();
        }
      });
      const mat = paint(0x030a1b, { map, opacity: a, transparent: true, depthWrite: false });
      const m = face(p, x, h, z, w * 1.4, d * 1.4, mat);
      m.renderOrder = -3;
      return m;
    }
    const spotMap = texture(256, 256, (g) => {
      const q = g.createRadialGradient(128, 128, 2, 128, 128, 128);
      q.addColorStop(0, "#fff");
      q.addColorStop(0.36, "#ffffffbf");
      q.addColorStop(1, "#ffffff00");
      g.fillStyle = q;
      g.fillRect(0, 0, 256, 256);
    });
    function spot(p, x, y, z, w, d, a, color = 0x010815) {
      return face(
        p,
        x,
        y,
        z,
        w,
        d,
        paint(color, { map: spotMap, transparent: true, depthWrite: false, opacity: a }),
      );
    }
    const warm = 0xffad3e,
      cool = 0x5ac6ff;
    const lightbulb = new T.SphereGeometry(1, 10, 6);
    function pulseOn(p, path, seed, speed = 0.36, color = cool, sz = 2.4) {
      const q = group(p);
      const outer = mesh(q, lightbulb, paint(color), 0, 0, 0, false);
      outer.scale.setScalar(sz * 1.55);
      const dot = mesh(q, lightbulb, whiteInk, 0, 0.77 * sz, sz, false);
      dot.scale.setScalar(sz * 0.89);
      const light = halo(q, 0, sz, sz * 2, sz * 11, color);
      light.material.blending = T.NormalBlending;
      const glow = halo(q, 0, sz, sz * 2.22, sz * 5.1, color);
      const a = v(),
        b = v();
      const trail = mesh(
        p,
        fineCylinder,
        paint(color, { transparent: true, opacity: 0.86, depthWrite: false }),
        0,
        0,
        0,
        false,
      );
      anim.push((t) => {
        const u = frac(t * speed + seed);
        path.getPointAt(u, q.position);
        path.getPointAt(max(0, u - 0.16), a);
        b.copy(q.position).sub(a);
        const l = max(0.001, b.length());
        trail.position.copy(a).lerp(q.position, 0.5);
        trail.position.y += 1.57;
        trail.position.z += 1.18;
        trail.quaternion.setFromUnitVectors(yAxis, b.normalize());
        trail.scale.set(sz * 0.66, l, sz * 0.66);
        trail.visible = u > 0.025 && u < 0.966;
        q.position.y += 1.65;
        q.position.z += 1.22;
        q.scale.setScalar(0.035 + sat(min(u, 1 - u) * 14));
        light.material.opacity = 0.79 * opts.power;
        glow.material.opacity = 0.97 * opts.power;
      });
      return q;
    }
    function trail(p, points, r, m, color, seed = 0, speed = 0.5, sz = 2.2) {
      const curve = new T.CatmullRomCurve3(
        points.map((a) => v(...a)),
        false,
        "centripetal",
      );
      const geom = new T.TubeGeometry(curve, 24, r, 8, false);
      const a = mesh(p, geom, m);
      a.castShadow = r > 1.1;
      if (color) pulseOn(p, curve, seed, speed, color, sz);
      return a;
    }
    // The copper etching is a single texture on each ceramic substrate.
    function etch(index) {
      return texture(948, 1260, (g, w, h) => {
        g.scale(3, 3);
        g.translate(158, 210);
        const m = g.createLinearGradient(-158, -210, 158, 210);
        m.addColorStop(0, "#3d5d73");
        m.addColorStop(0.53, "#203e59");
        m.addColorStop(1, "#27475b");
        g.fillStyle = m;
        g.fillRect(-158, -210, 316, 420);
        g.lineCap = "round";
        g.lineJoin = "round";
        for (let i = 0; i < 6700; i++) {
          g.fillStyle = i % 2 ? "#9cc3da22" : "#07102033";
          g.fillRect(seq(i + 3) * 316 - 158, seq(i + 34) * 420 - 210, 0.6, 0.42);
        }
        for (let k = 0; k < 4; k++) {
          g.save();
          g.rotate(k * 0.5 * pi);
          const a = k % 2 ? 195 : 145,
            b = k % 2 ? 153 : 205;
          for (let j = -floor(a / 5); j <= floor(a / 5); j++) {
            const x = j * 5,
              len = 16 + 24 * seq(floor(j / 6) * 3 + index * 6 + k),
              delta = (j > 0 ? -1 : 1) * (15 + 5 * seq(j + 4));
            g.strokeStyle = j % 7 === 0 ? "#c7995462" : j % 4 === 1 ? "#8bb0ca6c" : "#69a6c73c";
            g.lineWidth = j % 6 === 0 ? 1.1 : 0.68;
            g.beginPath();
            g.moveTo(x, b);
            g.lineTo(x, b - len);
            g.lineTo(x + delta, b - len - abs(delta));
            g.lineTo(x + delta, b - len - 65);
            g.stroke();
            if (j % 3 === 0) {
              g.fillStyle = "#bc9250";
              g.beginPath();
              g.arc(x, b - len, 1.55, 0, tau);
              g.fill();
              g.fillStyle = "#07172d";
              g.beginPath();
              g.arc(x, b - len, 0.8, 0, tau);
              g.fill();
            }
          }
          g.restore();
        }
        g.strokeStyle = "#d4ddf361";
        g.lineWidth = 0.58;
        g.beginPath();
        g.roundRect(-151, -202, 302, 404, 7);
        g.stroke();
      });
    }
    function screw(p, x, y, z) {
      stamp(p, barrel, black, x, y + 0.52, z, 7, 1.04, 7);
      stamp(p, barrel, brass, x, y + 1.17, z, 6.14, 1.3, 6.14);
      stamp(p, barrel, titanium, x, y + 2.2, z, 4.8, 1.5, 4.8);
      const q = new T.Quaternion().setFromAxisAngle(yAxis, x * z > 0.1 ? 0.84 : 1.97);
      partBox(p, black, x, y + 3, z, 6.5, 0.32, 1.39, q);
    }
    function pins(p, x, y, z, count, pitch, across = false, width = 3, len = 10, m = brass) {
      for (let i = 0; i < count; i++) {
        const s = (i - (count - 1) * 0.5) * pitch;
        partBox(
          p,
          m,
          x + (across ? 0 : s),
          y,
          z + (across ? s : 0),
          across ? len : width,
          2.3,
          across ? width : len,
        );
      }
    }
    function board(p, i) {
      occlude(p, 3, -57, 9, 322, 420, 0.205, 0.133, 9);
      occlude(p, 1, -56, 2, 312, 413, 0.335, 0.045, 10);
      plate(p, 0, -50, 0, 304, 11, 408, 5, black);
      plate(p, 0, -46, 0, 312, 5, 415, 2.25, titanium);
      plate(p, 0, -27, 0, 316, 44, 420, 6.5, deep);
      plate(p, 0, -27, 209.55, 292, 31, 1.5, 0.65, ceramic);
      box(p, 0, -46.4, 209.3, 290, 0.86, 1.2, bronze);
      plate(p, 0, -7.7, 0, 315, 5, 419, 2.1, brass);
      plate(p, 0, -4.3, 0, 316, 7.2, 420, 3.5, ceramic);
      const mat = metal(0xffffff, 0.41, 0.38, { map: etch(i) });
      const sub = face(p, 0, -0.53, 0, 310, 414, mat);
      sub.receiveShadow = true;
      for (let k = -20; k <= 20; k++) {
        if (k % 10 === 0) continue;
        const x = k * 7.2;
        partBox(p, brass, x, -2.35, 208.25, 3.4, 5.5, 4.1);
        partBox(p, bronze, x, 0.18, 202.5, 3.26, 0.94, 11.5);
      }
      for (const s of [-1, 1]) {
        const pin = drum(p, s * 139, -27.5, 210.5, 2.3, 1.2, goldEdge);
        pin.rotation.x = pi / 2;
        for (const side of [-1, 1]) screw(p, s * 139, 0, side * 184);
        for (let j = 0; j < 11; j++) {
          const z = -155 + 31 * j;
          if (abs(z) < 20 || abs(abs(z) - 122) < 25) continue;
          const x = s * 136;
          // Recess the dark core behind both silver end caps to avoid coplanar faces.
          partBox(p, black, x, 2.5, z, 10, 5.8, 14);
          partBox(p, titanium, x, 5.75, z, 9.5, 1.4, 6);
          for (const k of [-1, 1]) partBox(p, chrome, x, 3.2, z + k * 6, 10.3, 7.1, 3);
          for (let l = -1; l < 2; l++) partBox(p, bronze, x - s * 12, 1.1, z + l * 6, 5.8, 2.2, 3.1);
        }
        for (const z of [-122, 0, 122]) {
          if ((s === -1 && i === 0) || (s === 1 && i === 2)) continue;
          plate(p, s * 144, 4, z, 22, 9, 45, 2, titanium);
          pins(p, s * 143, 10, z, 6, 6, true, 3.2, 26);
          for (let k = -2; k < 3; k++) {
            const lane = z + 6 * k;
            const routes = [
              [s * 153, 2, lane],
              [s * 125, 1, lane],
              [s * 102, 1, lane - 18],
              [s * 40, 1, lane - 18],
            ];
            if (k % 2 === 0)
              trail(
                p,
                s > 0 ? routes.reverse() : routes,
                0.93,
                k ? bronze : chrome,
                i + s === 1 || i + s === -1 ? warm : cool,
                seq(i * 12 + s + k + z),
                0.39,
                2.04,
              );
          }
        }
      }
    }
    pods.forEach(board);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        const mid = (i - 0.5) * 348,
          z = (j - 1) * 122;
        const rail = group(bridges, mid, 0, z);
        plate(rail, 0, -1, 0, 40, 5, 33, 1.75, ceramic);
        for (let k = -2; k <= 2; k++) {
          const f = 6.45 * k,
            peak = 13.2 + 0.82 * (2 - abs(k));
          const list = [
            [-34, 8, f],
            [-26, 11, f],
            [-14, peak - 2, f],
            [0, peak, f],
            [14, peak - 2, f],
            [26, 11, f],
            [34, 8, f],
          ];
          trail(
            rail,
            list,
            1.43,
            k % 2 !== 0 ? satin : brass,
            k === 0 ? (i ? cool : warm) : null,
            -0.33 * i - 0.185 * j,
            0.46,
            2.34,
          );
        }
      }
    function label(p, x, y, z, w, d, txt, fg = "#f6faff", size = 0.58) {
      return makeDecal(
        p,
        x,
        y,
        z,
        w,
        d,
        (pen, W, H) => {
          pen.textAlign = "center";
          pen.textBaseline = "middle";
          pen.fillStyle = fg;
          pen.font = "600 " + round(H * size) + "px Helvetica Neue, Arial, sans-serif";
          pen.fillText(txt, W / 2, H * 0.54, W * 0.97);
        },
        384,
      );
    }
    function socket3(p, x, z, w, d, h, material, cap) {
      const item = group(p, x, 0, z);
      occlude(item, 1, 0.34, 3, w + 9, d + 7, 0.79, 0.046, 6);
      for (const side of [-1, 1]) {
        pins(item, side * (w * 0.5 + 1), 3, 0, floor((d - 6) / 6), 6, true, 3.55, 16);
        pins(item, 0, 3, side * (d * 0.5 + 1), floor((w - 4) / 6), 6, false, 3.5, 16);
      }
      plate(item, 0, h * 0.36, 0, w, h * 0.72, d, 3, deep);
      plate(item, 0, h * 0.68, 0, w - 3, 3, d - 3, 1.2, material);
      plate(item, 0, h * 0.825, 0, w - 8, 0.35 * h, d - 8, 2.2, cap);
      return item;
    }
    function editor(p, w, h) {
      const map = texture(1096, 660, drawInput);
      const display = mesh(p, planeGeo, paint(0xffffff, { map }), 0, 0, 5.45, false);
      display.scale.set(w, h, 1);
      // The line selection and caret move in the editor's coordinate
      // system so the source itself can stay sharp as the camera moves.
      const row = mesh(
        p,
        planeGeo,
        paint(0x739fc3, { transparent: true, opacity: 0.14, depthWrite: false }),
        0,
        0,
        5.76,
        false,
      );
      row.scale.set(w - 1, (h * 16) / 165, 1);
      const mark = mesh(p, planeGeo, paint(0xecaf76), -w * 0.497, 0, 5.95, false);
      mark.scale.set(2.1, (h * 16) / 165, 1);
      const caret = mesh(p, planeGeo, paint(0xf4e9cc, { transparent: true, depthWrite: false }), 0, 0, 6, false);
      caret.scale.set(1.6, 12.2, 1);
      caret.renderOrder = 2;
      const masks = [4, 5].map((i) => {
        const q = mesh(p, planeGeo, paint(0x202638), 0, (0.5 - (51 + i * 16) / 165) * h, 5.58, false);
        return q;
      });
      anim.push((t) => {
        const state = editorState(t);
        row.position.y = mark.position.y = caret.position.y = (0.5 - state.y / 165) * h;
        row.material.opacity = 0.145 + 0.025 * sin(t * 1.29);
        caret.material.opacity = state.caretOpacity;
        for (let i = 0; i < 2; i++) {
          const mask = masks[i],
            x = state.masks[i];
          mask.visible = x !== null;
          if (mask.visible) {
            mask.position.x = ((0.5 * (273 + x)) / 274 - 0.5) * w;
            mask.scale.set(((273 - x) / 274) * w, (15.9 * h) / 165, 1);
          }
        }
        caret.position.x = (state.caret / 274 - 0.5) * w;
      });
    }
    function leftBench(p) {
      // The display is clear of the rest of the model, with a small hinge
      // and low-profile keys on a separate piece of anodised aluminium.
      const notebook = group(p, 0, 0, -100);
      notebook.rotation.y = 0.008;
      const alloy = metal(0x94a4b3, 0.64, 0.39);
      occlude(notebook, 0, 0.42, 0, 274, 169, 0.72, 0.054, 8);
      plate(notebook, 0, 6, 0, 277, 11, 167, 4, alloy);
      plate(notebook, 0, 11.8, -13, 256, 2.4, 96, 1.15, deep);
      const hinge = drum(notebook, 0, 13, -78, 6.4, 237, black);
      hinge.rotation.z = pi / 2;
      const panel = group(notebook, 0, 16, -77);
      panel.rotation.x = -0.217;
      const monitor = group(panel, 0, 92, 0);
      plate(monitor, 0, 0, -1.6, 278, 183, 8, 3.9, titanium);
      plate(monitor, 0, 0, 1.85, 275.5, 180, 6.6, 3, black);
      editor(monitor, 264, 166);
      const keycap = metal(0x263347, 0.12, 0.47),
        legend = metal(0x9aa9bd, 0.26, 0.58);
      for (let j = 0; j < 6; j++) {
        const sizes =
          j === 0
            ? [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
            : j === 1
              ? [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2]
              : j === 2
                ? [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5]
                : j === 3
                  ? [1.83, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.17]
                  : j === 4
                    ? [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7]
                    : [1.1, 1.1, 1.1, 1.1, 5.2, 1.1, 1.1, 1.1, 1.1];
        let left = -121;
        const z = -52 + j * 15.4;
        for (const units of sizes) {
          const w = (units * 242) / 14,
            x = left + w / 2;
          partBox(notebook, keycap, x, 14.3, z, w - 2.1, 4.9, 12.9);
          if (units < 4) partBox(notebook, legend, x - 1, 16.83, z - 0.8, 2.65, 0.34, 0.81);
          left += w;
        }
      }
      plate(notebook, 0, 11.6, 55, 82, 1, 37, 0.39, titanium);
      plate(notebook, 0, 12.05, 55, 80.5, 0.8, 35, 0.36, alloy);
      plate(notebook, 0, 6, 83.5, 37, 3.2, 1.12, 0.5, titanium);
      for (const s of [-1, 1]) {
        for (let z = -49; z < 27; z += 3.2) partBox(notebook, titanium, 131 * s, 11.8, z, 5, 0.85, 1.24);
      }
      for (let n = 0; n < 2; n++) {
        const z = 53 + n * 91;
        occlude(p, 0, 0.03, z, 256, 86, 0.83, 0.058);
        const card = group(p, 0, 15, z);
        card.rotation.x = 0.146;
        plate(card, 0, -1, 0, 243, 17, 76, 4, ceramic);
        plate(card, 0, 7, 0, 240, 4, 73, 1.7, brass);
        plate(card, 0, 10, 0, 235, 5, 69, 2.1, metal(n ? 0xb3ced0 : 0xebddc1, 0.02, 0.62));
        for (const s of [-1, 1]) {
          for (let j = -3; j <= 3; j++) {
            partBox(card, brass, 124 * s, 3, j * 10, 16, 4.5, 5.7);
            partBox(card, bronze, 130 * s, -2, j * 10, 4.5, 12, 5.7);
          }
        }
        makeDecal(card, 0, 12.63, 0, 228, 67, (g, w, h) => {
          g.scale(w / 228, h / 67);
          g.fillStyle = "#153459";
          g.textBaseline = "middle";
          g.font = "bold 14.5px Helvetica Neue,Arial";
          g.fillText(n ? "SOG" : "PSWF", 5, 34);
          g.fillStyle = "#5b7d97";
          g.fillRect(57.5, 10, 0.86, 47);
          g.fillStyle = "#102748";
          g.font = "italic 24px Times New Roman,serif";
          if (!n) {
            g.fillText("ψ₀(c, x)", 65, 34, 69);
            g.strokeStyle = "#7e9cb4";
            g.lineWidth = 0.83;
            g.beginPath();
            g.moveTo(145, 53);
            g.lineTo(221, 53);
            g.stroke();
            for (let j of [0, 2]) {
              g.strokeStyle = j ? "#175faa" : "#ba721a";
              g.lineWidth = 2.05;
              g.beginPath();
              for (let k = 0; k <= 72; k++) {
                g.lineTo(145 + k * 1.045, 52 - windows[j](k / 36 - 1) * 36);
              }
              g.stroke();
            }
          } else {
            g.font = "italic 20px Times New Roman,serif";
            g.fillText("G(r) ≈", 65, 34);
            g.font = "27px Times New Roman,serif";
            g.fillText("∑", 125, 33);
            g.font = "italic 13px Times New Roman,serif";
            g.fillText("k", 131, 55);
            g.font = "italic 23px Times New Roman,serif";
            g.fillText("wₖ e", 149, 36);
            g.font = "italic 14px Times New Roman,serif";
            g.fillText("−αₖr²", 187, 23);
          }
        });
      }
    }
    leftBench(pods[0]);
    function middleBench(p) {
      const greenDie = metal(0x226568, 0.28, 0.44);
      const dieColors = [0x236279, 0x2a778b, 0x2f4f70, 0x46718c, 0x366688].map((c) => metal(c, 0.53, 0.41));
      for (let j = 0; j < 13; j++) {
        const x = (j - 6) * 11.4;
        const path = [
          [x * 1.56, 1.65, -155],
          [x * 1.55, 1.65, -94],
          [x * 1.07, 1.65, -66],
          [x, 1.65, -25],
          [x, 1.65, 40],
        ];
        trail(p, path, 1.02, j % 3 === 0 ? bronze : titanium, j % 3 === 0 ? cool : null, seq(j + 2), 0.35);
      }
      const gpu = socket3(p, 0, 95, 168, 158, 17, brass, greenDie);
      plate(gpu, 0, 20, 0, 137, 10, 133, 3, deep);
      plate(gpu, 0, 25, 0, 130, 5, 126, 2.1, satin);
      plate(gpu, 0, 27, 0, 121, 6, 117, 1.6, petrol);
      plate(gpu, 0, 30.7, 0, 111, 2, 109, 0.8, black);
      for (let j = -5; j <= 5; j++)
        for (let i = -5; i <= 5; i++) {
          const mat = dieColors[floor(seq(157 + j * 33 + i) * dieColors.length)];
          partBox(gpu, mat, j * 9.56, 32.3, i * 9.27, 8.75, 1.65, 8.5);
        }
      for (let i = -6; i <= 6; i++)
        for (let s of [-1, 1]) {
          partBox(gpu, goldEdge, i * 11.25, 18.4, s * 69, 5, 2.5, 4.2);
          partBox(gpu, chrome, s * 74, 18.4, i * 10, 5, 2.5, 4.2);
        }
      const lid = metal(0x103558, 0.38, 0.33, { transparent: true, opacity: 0.37 });
      plate(gpu, 0, 34.2, 0, 111.2, 2.1, 109, 0.9, lid);
      const logo = label(gpu, 0, 35.5, 0, 85, 50, "GPU", "#effbff", 0.64);
      logo.renderOrder = 4;
      for (let s of [-1, 1]) {
        const heat = group(p, s * 112, 0, 92);
        occlude(heat, 0, 1, 0, 37, 150, 0.82, 0.046, 6);
        for (let j of [-1, 0, 1]) {
          const z = j * 50;
          plate(heat, 0, 6, z, 30, 12, 41, 2, black);
          for (let l = -3; l <= 3; l++) {
            partBox(heat, satin, 0, 13.3, z + 5.3 * l, 28, 5.4, 2.1);
            partBox(heat, black, 0, 11, z + 5.3 * l + 2, 29, 4, 2.8);
          }
          partBox(heat, brass, 0, 15, z, 6, 4, 40);
        }
        const q = socket3(p, s * 62, -22, 107, 49, 20, titanium, s > 0 ? enamel : greenDie);
        label(q, 0, 20.25, 0, 90, 34, s < 0 ? "SOG-Net" : "ESP", "#effaff", s < 0 ? 0.53 : 0.62);
      }
      // A slice of the charge-assignment mesh. The same normalized prolate
      // window used in the header assigns each source to its neighbours.
      const carriage = group(p, 0, 0, -114);
      const vitreous = metal(0x385c72, 0.2, 0.44);
      occlude(carriage, 0, 0.5, 2, 235, 122, 0.42, 0.052);
      plate(carriage, 0, 5, 0, 229, 9, 114, 4, ceramic);
      plate(carriage, 0, 10, 0, 224, 2, 110, 0.8, vitreous);
      for (const s of [-1, 1]) {
        for (let j = -3; j <= 3; j++) {
          const x = j * 26;
          partBox(carriage, deep, x, 13, s * 30, 23, 5, 32);
          partBox(carriage, titanium, x, 16, s * 30, 19, 1.5, 26);
          partBox(carriage, ceramic, x, 17, s * 30, 17, 1.75, 24);
          partBox(carriage, brass, x, 17.6, s * 46, 6, 1.1, 4);
          const pulse = bead3(carriage, x, 19, s * 40, 1.7, paint(s === 1 ? cool : warm));
          pulse.castShadow = false;
          anim.push((t) => {
            pulse.material.color
              .setHex(s === 1 ? cool : warm)
              .multiplyScalar(0.14 + 0.94 * exp(-sq((frac(t * 0.34 + 0.24 * s) - 0.5) * 11 - 0.9 * j)));
          });
        }
        plate(carriage, s * 101, 13, 0, 14, 7, 102, 1.5, titanium);
      }
      const sheet = group(carriage, 0, 112, -4);
      sheet.rotation.x = 0.176;
      const cols = 20,
        rows = 12,
        n = cols * 4,
        m = rows * 4,
        spanX = 252,
        spanZ = 151.2;
      const baseSheet = plate(sheet, 0, -3, 0, spanX + 4, 4, spanZ + 4, 1.6, metal(0x7794a8, 0.22, 0.41));
      baseSheet.castShadow = false;
      const rimMat = metal(0xc3d1da, 0.51, 0.37);
      for (const sign of [-1, 1]) {
        partBox(sheet, rimMat, 0, -0.95, sign * (spanZ / 2 + 1), spanX + 4, 2.9, 2);
        partBox(sheet, rimMat, sign * (spanX / 2 + 1), -0.95, 0, 2, 2.9, spanZ);
        for (const z of [-62, 62]) {
          const upper = v(sign * 106, -5, z)
            .applyEuler(sheet.rotation)
            .add(sheet.position);
          const lower = v(sign * 101, 17, z * 0.7);
          strut(carriage, lower, upper, 1.65, titanium);
          drum(carriage, lower.x, 17, lower.z, 5.5, 5, brass);
          bead3(carriage, upper.x, upper.y, upper.z, 3.4, satin);
        }
      }
      const plateGeometry = new T.PlaneGeometry(spanX, spanZ, n, m);
      plateGeometry.rotateX(-pi / 2);
      const pp = plateGeometry.attributes.position;
      const colours = new T.BufferAttribute(new Float32Array(pp.count * 3), 3);
      plateGeometry.setAttribute("color", colours);
      // Map the lines onto the surface itself. This avoids flicker along
      // shallow slopes and gives identical cell widths on both sides.
      const lattice = texture(cols * 48, rows * 48, (g, w, h) => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, w, h);
        g.beginPath();
        for (let x = 0; x <= w; x += 48) {
          g.moveTo(x, 0);
          g.lineTo(x, h);
        }
        for (let y = 0; y <= h; y += 48) {
          g.moveTo(0, y);
          g.lineTo(w, y);
        }
        g.strokeStyle = "#8b9ea7";
        g.lineWidth = 3.2;
        g.stroke();
      });
      const mat = metal(0xffffff, 0.028, 0.66, { map: lattice, vertexColors: true, side: T.DoubleSide });
      const field = mesh(sheet, plateGeometry, mat, 0, 0, 0, false);
      field.frustumCulled = false;
      const neutral = new T.Color(0x8aabb8),
        cold = new T.Color(0x135693),
        warmPeak = new T.Color(0xef901d),
        temp = new T.Color();
      const sources = [1, -1].map((sign) => {
        const source = group(sheet);
        const pigment = metal(sign === 1 ? 0xe79f24 : 0x1463a1, 0.15, 0.33);
        bead3(source, 0, 0, 0, 15.5, pigment).castShadow = false;
        const glyph = texture(128, 128, (ctx, W, H) => {
          ctx.lineCap = "round";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 17;
          ctx.beginPath();
          ctx.moveTo(22, 64);
          ctx.lineTo(106, 64);
          if (sign === 1) {
            ctx.moveTo(64, 22);
            ctx.lineTo(64, 106);
          }
          ctx.stroke();
        });
        const badge = new T.Sprite(
          new T.SpriteMaterial({ map: glyph, depthTest: false, depthWrite: false, toneMapped: false }),
        );
        badge.renderOrder = 7;
        badge.scale.setScalar(18.8);
        source.add(badge);
        const drops = [];
        for (let j = 0; j < 4; j++) {
          const dot = bead3(sheet, 0, 0, 0, 1.4, pigment);
          dot.castShadow = false;
          drops.push(dot);
        }
        return { object: source, sign, drops };
      });
      const weights = new Float32Array(n + 1);
      const gridDots = new T.InstancedMesh(
        new T.SphereGeometry(1, 9, 7),
        metal(0xffffff, 0.075, 0.45),
        (cols + 1) * (rows + 1),
      );
      gridDots.frustumCulled = false;
      gridDots.instanceMatrix.setUsage(T.DynamicDrawUsage);
      sheet.add(gridDots);
      const dot = new T.Object3D();
      const blueInk = new T.Color(0x114d80),
        brownInk = new T.Color(0xbb6811),
        silverInk = new T.Color(0xc3dee6);
      anim.push((t) => {
        const s = assignment(t);
        for (const src of sources) {
          const x = -src.sign * s.x;
          src.object.position.set(x, s.level, s.z);
          src.drops.forEach((drop, j) => {
            const f = frac(0.69 * t + 0.25 * j);
            drop.position.set(x, mix(s.level - 16, reliefAt(1) + 1, f), s.z);
            drop.scale.setScalar(1.27 + 0.61 * sin(pi * f));
          });
        }
        // Sample one half, then reflect it with opposite charge.
        for (let x = 0; x <= n / 2; x++) {
          weights[x] = signedX(pp.getX(x), s);
          weights[n - x] = -weights[x];
        }
        let idx = 0;
        for (let z = 0; z <= m; z++) {
          const v = pp.getZ(z * (n + 1)),
            w = windowAt((v - s.z) / s.width);
          for (let x = 0; x <= n; x++) {
            const k = x + z * (n + 1),
              q = weights[x] * w,
              depth = reliefAt(q);
            pp.setY(k, depth);
            temp.copy(neutral).lerp(q > 0 ? warmPeak : cold, sat(abs(q) * 1.34));
            colours.setXYZ(k, temp.r, temp.g, temp.b);
            if (z % 4 === 0 && x % 4 === 0) {
              dot.position.set(pp.getX(k), depth + 0.58, v);
              dot.scale.setScalar(1.06 + 1.54 * abs(q));
              dot.updateMatrix();
              gridDots.setMatrixAt(idx, dot.matrix);
              gridDots.setColorAt(
                idx++,
                temp.copy(silverInk).lerp(q > 0 ? brownInk : blueInk, min(1, abs(q) * 2.34)),
              );
            }
          }
        }
        gridDots.instanceMatrix.needsUpdate = gridDots.instanceColor.needsUpdate = true;
        pp.needsUpdate = colours.needsUpdate = true;
        plateGeometry.computeVertexNormals();
      });
    }
    middleBench(pods[1]);
    function rightBench(p) {
      const rot = group(p, 0, 0, -96);
      occlude(rot, 0, 0.45, 2, 231, 219, 0.87, 0.055, 87);
      const porcelain = metal(0xb8cbce, 0.035, 0.53);
      drum(rot, 0, 7, 0, 112, 13, deep);
      drum(rot, 0, 15, 0, 110, 5, titanium);
      drum(rot, 0, 21, 0, 107, 8, ceramic);
      drum(rot, 0, 26, 0, 95, 5, porcelain);
      torus(rot, 0, 27, 0, 96, 1.2, satin);
      torus(rot, 0, 28.5, 0, 84, 0.74, titanium);
      for (let i = 0; i < 60; i++) {
        const ang = (tau * i) / 60;
        const q = new T.Quaternion().setFromAxisAngle(yAxis, ang);
        partBox(
          rot,
          i % 5 === 0 ? brass : satin,
          101 * sin(ang),
          25,
          101 * cos(ang),
          i % 5 === 0 ? 2.7 : 1.1,
          1.2,
          i % 5 === 0 ? 8 : 3,
          q,
        );
      }
      spot(rot, 0, 28.57, -20, 160, 105, 0.095).renderOrder = -3;
      makeDecal(
        rot,
        0,
        28.86,
        0,
        176,
        176,
        (c, w, h) => {
          c.translate(w * 0.5, h * 0.5);
          c.scale(w / 176, h / 176);
          forceInlay(c);
        },
        704,
      );
      // Local coordinates of the anion are rigid. Only the orientation of
      // its mount and the illustrative lithium coordination change.
      const floating = group(rot, 7, 170, 0);
      floating.rotation.x = -0.55;
      const cluster = group(floating),
        ion = group(cluster);
      const pigments = { Li: 0x6644aa, N: 0x194f99, C: 0x23364b, S: 0xefad24, F: 0x268b86, O: 0xc34734 };
      const finish = {};
      for (const k in pigments)
        finish[k] = new T.MeshPhysicalMaterial({
          color: pigments[k],
          metalness: 0.025,
          roughness: 0.41,
          clearcoat: 0.18,
          clearcoatRoughness: 0.31,
        });
      const model = atoms.map((a, i) => {
        const pos = v(...a.pos).multiplyScalar(30);
        const r = chemistry[a.kind][0] * 0.845;
        const b = bead3(i === lithium ? ion : cluster, pos.x, pos.y, pos.z, r, finish[a.kind]);
        return { pos, r, b };
      });
      for (const [a, b] of bonds) {
        const x = model[a].pos,
          y = model[b].pos;
        const link = mesh(cluster, barrel, chrome);
        link.scale.set(3.56, x.distanceTo(y), 3.56);
        link.position.copy(x).lerp(y, 0.5);
        link.quaternion.setFromUnitVectors(yAxis, y.clone().sub(x).normalize());
      }
      const lithiumMark = group(ion, ...model[lithium].pos.toArray());
      const plus = group(lithiumMark, 0, 0, 13.3);
      box(plus, 0, 0, 0, 9, 2, 1, whiteInk);
      box(plus, 0, 0, 0, 2, 9, 1, whiteInk);
      const guiders = [];
      for (const a of ligandSites)
        for (let j = 0; j < 4; j++) {
          const dash = bead3(cluster, 0, 0, 0, 1.6, titanium);
          dash.castShadow = false;
          guiders.push([a.i, 0.32 + 0.12 * j, dash]);
        }
      // A transparent simulation cell shows a small sample of the bulk phase.
      const cell = group(p, 0, 0, 124);
      occlude(cell, 0, 0.5, 3, 252, 119, 0.85, 0.05, 7);
      plate(cell, 0, 7, 0, 247, 14, 109, 4, titanium);
      plate(cell, 0, 15, 0, 239, 6, 101, 2, deep);
      plate(cell, 0, 18.7, 0, 229, 3.1, 94, 1.3, ceramic);
      const glasswall = new T.MeshPhysicalMaterial({
        color: 0x88b7d8,
        opacity: 0.105,
        transparent: true,
        roughness: 0.22,
        metalness: 0.22,
        clearcoat: 0.52,
        depthWrite: false,
      });
      const pane = plate(cell, 0, 48, 0, 222, 58, 87, 1.6, glasswall);
      pane.castShadow = false;
      const panel = paint(0xa3d6f7, { opacity: 0.65, transparent: true, depthWrite: false });
      const edges = new T.LineSegments(
        new T.EdgesGeometry(new T.BoxGeometry(222, 58, 87)),
        new T.LineBasicMaterial({ color: 0xb7d9eb, transparent: true, opacity: 0.68 }),
      );
      edges.position.y = 48;
      cell.add(edges);
      for (let s of [-1, 1]) {
        for (let b of [-1, 1]) {
          const x = s * 111,
            z = b * 43;
          partBox(cell, panel, x, 48, z, 2, 57, 2);
          for (const y of [21, 75]) {
            partBox(cell, chrome, x - s * 4, y, z, 12, 4, 3);
            partBox(cell, chrome, x, y, z - b * 3, 3, 4, 10);
            partBox(cell, brass, x, y + (y === 21 ? 5 : -5), z, 3, 10, 3);
          }
        }
        for (let i = -4; i <= 4; i++) {
          const x = s * 124;
          partBox(cell, bronze, x, 4, i * 10, 13, 5, 4);
        }
        for (let j = 0; j < 8; j++) {
          const depth = j % 2 === 0 ? 7 : 4;
          partBox(cell, panel, s * (110 - depth * 0.5), 28 + 5 * j, 44, depth, 0.92, 1);
        }
        partBox(cell, chrome, s * 110.6, 77, 0, 2, 2.5, 87);
        partBox(cell, satin, 0, 77, s * 43, 221, 1.4, 1.4);
      }
      const stripe = makeDecal(
        cell,
        0,
        77.6,
        0,
        218,
        83,
        (c, w, h) => {
          const grad = c.createLinearGradient(0, 0, w, 0.4 * h);
          for (const [at, a] of [
            [0, 0],
            [0.16, 0.21],
            [0.17, 0.04],
            [0.23, 0.17],
            [0.25, 0.04],
            [0.69, 0.025],
            [0.728, 0.14],
            [0.75, 0.02],
            [1, 0],
          ])
            grad.addColorStop(at, "rgba(214,244,255," + a + ")");
          c.fillStyle = grad;
          c.fillRect(0, 0, w, h);
        },
        360,
      );
      stripe.renderOrder = 3;
      // Each small TFSI anion is a rigid copy of the model above. Only
      // the lithium sites move independently in this illustrative cell.
      const count = 18,
        tiny = new T.SphereGeometry(1, 12, 8);
      const bath = new T.InstancedMesh(tiny, metal(0xffffff, 0.035, 0.48), atoms.length * count);
      const sticks = new T.InstancedMesh(fineCylinder, metal(0xbdd9e5, 0.1, 0.45), bonds.length * count);
      for (const batch of [bath, sticks]) {
        batch.frustumCulled = false;
        batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
        cell.add(batch);
      }
      const tint = { N: 0x275f8e, O: 0xc75c43, F: 0x5babac, C: 0x1f3443, S: 0xf8b64e, Li: 0xb688f9 };
      const mini = atoms.map(({ kind, pos }) => ({
        at: v(...pos).multiplyScalar(4.05),
        r: kind === "Li" ? 4.2 : chemistry[kind][0] * 0.17,
        color: new T.Color(tint[kind]),
      }));
      const skeleton = bonds.map(([a, b]) => {
        const x = mini[a].at,
          y = mini[b].at;
        const dir = y.clone().sub(x);
        return new T.Matrix4().compose(
          x.clone().lerp(y, 0.5),
          new T.Quaternion().setFromUnitVectors(yAxis, dir.clone().normalize()),
          v(0.76, dir.length(), 0.76),
        );
      });
      const local = mini.map((a) => new T.Matrix4().makeScale(a.r, a.r, a.r).setPosition(a.at));
      const samples = Array.from({ length: count }, (_, i) => {
        const row = floor(i / 6),
          col = i % 6;
        const x = (col - 2.5) * 33.5 + 7 * (seq(i + 4) - 0.5);
        const z = (row - 1) * 23 + 5 * (seq(i + 76) - 0.5);
        const y = 48 + 11 * (seq(i + 65) - 0.5) + ((col + row) % 2 ? 6 : -6);
        mini.forEach((a, k) => bath.setColorAt(i * atoms.length + k, a.color));
        return {
          x,
          y,
          z,
          ax: seq(i + 97) * tau,
          ay: seq(i + 45) * tau,
          az: seq(i + 14) * tau,
          f: seq(i + 25) * tau,
        };
      });
      let lastBath = -1;
      const pose = new T.Object3D(),
        mat4 = new T.Matrix4(),
        travel = v();
      function updateBath(t) {
        for (let i = 0; i < count; i++) {
          const { x, y, z, ax, ay, az, f } = samples[i];
          pose.position.set(
            x + 2.2 * sin(0.75 * t + f),
            y + 1.55 * cos(0.96 * t + f),
            z + 1.82 * cos(0.81 * t + f),
          );
          pose.rotation.set(
            ax + 0.18 * cos(0.79 * t + f),
            ay + 0.43 * sin(0.72 * t + f),
            az + 0.21 * cos(0.65 * t - f),
          );
          pose.updateMatrix();
          for (let k = 0; k < mini.length; k++) {
            mat4.multiplyMatrices(pose.matrix, local[k]);
            if (k === lithium) {
              travel.setFromMatrixPosition(mat4);
              travel.addScaledVector(
                xyz.set(cos(t * 1.31 + f), sin(t * 1.12 + ay), cos(t * 0.91 + ax)),
                3.46,
              );
              mat4.setPosition(travel);
            }
            bath.setMatrixAt(i * mini.length + k, mat4);
          }
          for (let k = 0; k < bonds.length; k++)
            sticks.setMatrixAt(i * bonds.length + k, mat4.multiplyMatrices(pose.matrix, skeleton[k]));
        }
        bath.instanceMatrix.needsUpdate = sticks.instanceMatrix.needsUpdate = true;
      }
      const xyz = v();
      const offset = v();
      anim.push((t, h) => {
        // A gentle rocking motion keeps the molecule readable from above.
        floating.position.y = 160 + 2.7 * sin(t * 0.9) + h[2] * 5;
        cluster.rotation.set(
          0.035 + 0.155 * cos(0.57 * t),
          0.065 + 0.59 * sin(0.41 * t),
          0.114 * sin(t * 0.62),
        );
        ion.position.set(7.7 * sin(t * 0.94), 3 * cos(t * 0.81), 3.4 * sin(t * 1.15));
        lithiumMark.quaternion.copy(cluster.quaternion).invert();
        offset.copy(model[lithium].pos).add(ion.position);
        for (const [site, u, item] of guiders) item.position.copy(model[site].pos).lerp(offset, u);
        if (t - lastBath >= 0.033) {
          lastBath = t;
          updateBath(t);
        }
      });
    }
    rightBench(pods[2]);
    batchAll();
    // STUDIO CAMERA
    const labelPoint = v(),
      edge = v(),
      centerX = [18.165, 50, 81.83];
    let cy = 0,
      ty = 0;
    area.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || compact) return;
      const bounds = area.getBoundingClientRect();
      ty = sat((e.clientY - bounds.top) / bounds.height) * 2 - 1;
    });
    area.addEventListener("pointerleave", () => {
      ty = 0;
    });
    let rw = 0,
      rh = 0;
    function resize() {
      const b = area.getBoundingClientRect(),
        ratio = min(2, max(1.65, window.devicePixelRatio || 1));
      if (b.width < 2 || b.height < 2) return;
      rw = round(min(compact ? 1040 : 2290, b.width * ratio));
      rh = round((b.height * rw) / b.width);
      const shadowSide = compact ? 1024 : 2048;
      if (sunbeam.shadow.mapSize.x !== shadowSide) {
        sunbeam.shadow.mapSize.set(shadowSide, shadowSide);
        if (sunbeam.shadow.map) {
          sunbeam.shadow.map.dispose();
          sunbeam.shadow.map = null;
        }
      }
      if (compact) rh = round(rh / 3) * 3;
      if (canvas.width !== rw || canvas.height !== rh) renderer.setSize(rw, rh, false);
    }
    function cameraPose(yaw, pitch, center = 0) {
      aim.x = center;
      cam.position.copy(aim).add(v(D * cos(pitch) * sin(yaw), D * sin(pitch), D * cos(pitch) * cos(yaw)));
      cam.lookAt(aim);
      cam.updateMatrixWorld();
    }
    function draw(t, hover) {
      if (!rw || !rh) return;
      cy = mix(cy, ty, 0.072);
      cam.zoom = compact ? 1.056 : 1;
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, rw, rh);
      renderer.clear();
      for (const f of anim) f(t, hover);
      if (!compact) {
        cameraPose(0, 0.555 + 0.012 * cy);
        cam.clearViewOffset();
        cam.aspect = 1200 / F;
        cam.updateProjectionMatrix();
        bridges.visible = true;
        pods.forEach((q) => (q.visible = true));
        renderer.render(scene, cam);
        pods.forEach((board, i) => {
          labelPoint.set(0, -29, 210).applyMatrix4(board.matrixWorld).project(cam);
          edge.set(120, -29, 210).applyMatrix4(board.matrixWorld).project(cam);
          const x = 50 + 50 * labelPoint.x,
            y = 50 - 50 * labelPoint.y;
          const angle = Math.atan2((labelPoint.y - edge.y) * F, (edge.x - labelPoint.x) * 1200);
          links[i].style.setProperty("--tx", ((x - centerX[i]) / 0.3183).toFixed(3) + "%");
          links[i].style.setProperty("--ty", (y / 0.92).toFixed(3) + "%");
          links[i].style.setProperty("--lean", angle.toFixed(4) + "rad");
        });
      } else {
        bridges.visible = false;
        renderer.setScissorTest(true);
        for (let i = 0; i < 3; i++) {
          pods.forEach((q, j) => (q.visible = i === j));
          renderer.setViewport(0, ((2 - i) * rh) / 3, rw, rh / 3);
          renderer.setScissor(0, ((2 - i) * rh) / 3, rw, rh / 3);
          cameraPose(0, 0.555, pods[i].position.x);
          cam.setViewOffset(700, 420, i === 1 ? -162 : 162, 0, 700, 420);
          renderer.render(scene, cam);
        }
        renderer.setScissorTest(false);
      }
    }
    area.prepend(canvas);
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        area.classList.remove("jl-studio");
        studio = null;
        canvas.remove();
        sizeBoard();
      },
      { once: true },
    );
    return { resize, draw };
  }
}
