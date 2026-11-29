/* Контакты мастерской. Пустая строка — кнопка не показывается.
   phone: "+375291112233"
   telegram: "username"   без @
   email: "name@domain"
*/
const CONTACT = {
  phone: "",
  telegram: "",
  email: ""
};

const COPY = {
  scan: {
    title: "Скан кронштейна",
    blurb: "Лазерная полоса снимает облако точек с живой детали. Чертежа нет — есть образец."
  },
  print: {
    title: "Печать кронштейна",
    blurb: "Сопло кладёт пластик слой за слоем. Сначала юбка, потом основание, стойка и носик."
  },
  mill: {
    title: "Фрезеровка кронштейна",
    blurb: "Фреза обходит контур в заготовке. Так делают кромку, которую слой пластика уже не держит."
  },
  laser: {
    title: "Лазерный рез кронштейна",
    blurb: "Луч режет контур и штрихует плоскость. Табличка, шильда или тонкий лист."
  }
};

const HINT = {
  scan: "Ведите курсор: полоса едет следом и открывает точки. Оранжевую точку тяните — кронштейн меняется.",
  print: "Тяните оранжевую точку на носике. Зажмите в камере и ведите — сопло выдавит нить. Уедет мимо детали — получится лапша.",
  mill: "Зажмите и проведите фрезой паз по заготовке. Оранжевая точка на углу меняет саму деталь.",
  laser: "Луч режет контур, затем выжигает слово из поля «гравюра». Угол детали тоже можно тянуть."
};

const FONT = {
  "А": "06 20 46|13 33",
  "Б": "40 00 06 36 45 33 03",
  "В": "00 06|00 30 41 33 03|03 33 45 36 06",
  "Г": "40 00 06",
  "Д": "06 14 10 30 34 46|04 44",
  "Е": "40 00 06 46|03 33",
  "Ж": "00 46|40 06|20 26|03 43",
  "З": "10 30 41 33 23|23 33 45 36 16",
  "И": "00 06|06 40|40 46",
  "Й": "10 16|16 41|41 46|10 21 30",
  "К": "00 06|40 03 46",
  "Л": "06 10 40 46",
  "М": "06 00 23 40 46",
  "Н": "00 06|40 46|03 43",
  "О": "20 02 04 26 44 42 20",
  "П": "06 00 40 46",
  "Р": "06 00 30 41 33 03",
  "С": "41 30 10 02 04 16 36 45",
  "Т": "00 40|20 26",
  "У": "00 23 40|23 26",
  "Ф": "20 26|02 21 42 24 02",
  "Х": "00 46|40 06",
  "Ц": "00 05 45 40|45 46",
  "Ч": "00 03 43|40 46",
  "Ш": "00 06 46 40|20 26",
  "Щ": "00 06 46 40|20 26|46 57",
  "Ъ": "00 20|20 26 46 54 43 23",
  "Ы": "00 06 36 44 33 03|50 56",
  "Ь": "00 06 36 44 33 03",
  "Э": "01 10 30 42 44 36 16 05|13 43",
  "Ю": "00 06|03 23|20 40 52 54 46 26 20",
  "Я": "46 40 10 01 13 43|13 06",
  "0": "20 02 04 26 44 42 20",
  "1": "10 20 26|06 46",
  "2": "01 10 30 41 42 06 46",
  "3": "00 30 41 33 13|13 33 45 36 06",
  "4": "00 04 44|40 46",
  "5": "40 00 03 33 45 36 06",
  "6": "41 30 10 02 04 16 36 45 33 03",
  "7": "00 40 06",
  "8": "20 02 04 23 41 43 26 44 42 23",
  "9": "03 33 45 41 30 10 02 24|40 46",
  "D": "00 06|00 30 42 44 36 06",
  "F": "00 06|00 40|03 33",
  "G": "41 30 10 02 04 16 36 45|24 45",
  "I": "00 40|20 06|06 46",
  "J": "10 00 40 46 36 16 06",
  "L": "00 06 46",
  "Q": "20 02 04 26 44 42 20|33 46",
  "R": "06 00 30 41 33 03|03 46",
  "S": "40 30 10 01 13 33 45 36 16 06",
  "U": "00 05 16 36 45 40",
  "V": "00 26 40",
  "W": "00 06 23 46 40",
  "Z": "00 40 06 46"
};

const LOOKALIKE = { A: "А", B: "В", C: "С", E: "Е", H: "Н", K: "К", M: "М", N: "Н", O: "О", P: "Р", T: "Т", X: "Х", Y: "У" };

const ns = "http://www.w3.org/2000/svg";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const shape = { arm: 0.85, stem: 0.5 };
const trails = { scan: [], print: [], mill: [], laser: [] };
const pointer = { x: 420, y: 240, inside: false, down: false, drag: null };

let op = "print";
let t = 0;
let live = false;
let raf = 0;
let paintQueued = false;
let mark = "";
let touchedShape = false;
let shaped = false;
let audioCtx = null;

function el(name, attrs, parent) {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.append(node);
  return node;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pad(value) {
  return String(Math.max(0, Math.min(999, value))).padStart(3, "0");
}

function geometry() {
  const arm = shape.arm;
  const stem = shape.stem;
  const lipY = 156;
  const neckY = 196;
  const baseY0 = 338;
  const baseY1 = 386;
  const wallL = 274;
  const wallR = wallL + 72 + stem * 70;
  const lipR = wallR + 30 + arm * 180;
  const baseL = 236;
  const baseR = Math.max(lipR + 24, 500 + arm * 200);
  const x0 = 250;
  const y0 = 118;
  const yArm = 176 + stem * 70;
  const yBot = 392;
  const xStem = 310 + stem * 120;
  const x1 = Math.max(xStem + 96, 500 + arm * 200);
  const d = `M ${x0} ${y0} H ${x1} V ${yArm} H ${xStem} V ${yBot} H ${x0} Z`;
  const handle = op === "mill" || op === "laser"
    ? { x: x1, y: yArm }
    : { x: lipR, y: (lipY + neckY) / 2 };
  return { lipY, neckY, baseY0, baseY1, wallL, wallR, lipR, baseL, baseR, x0, y0, x1, yArm, xStem, yBot, d, handle };
}

function segment(y, g) {
  if (y >= g.baseY0 && y <= g.baseY1) return [g.baseL, g.baseR];
  if (y >= g.neckY && y < g.baseY0) return [g.wallL, g.wallR];
  if (y >= g.lipY && y < g.neckY) return [g.wallL, g.lipR];
  return null;
}

function layers(g) {
  const list = [];
  for (let y = g.baseY1; y >= g.lipY; y -= 7) {
    const seg = segment(y, g);
    if (seg) list.push({ y, x1: seg[0], x2: seg[1] });
  }
  return list;
}

function driving() {
  return live && pointer.inside && !pointer.drag;
}

function nozzle(parent, x, y) {
  el("polygon", {
    points: `${x - 8},${y - 18} ${x + 8},${y - 18} ${x + 3.2},${y + 1} ${x - 3.2},${y + 1}`,
    fill: "#d5dbe3"
  }, parent);
  el("rect", { x: x - 18, y: y - 44, width: 36, height: 26, fill: "#141618" }, parent);
  el("rect", { x: x - 18, y: y - 34, width: 36, height: 7, fill: "#ff5a1f" }, parent);
  el("rect", { x: x - 7, y: y - 86, width: 14, height: 42, fill: "#9aa3af" }, parent);
  for (let i = 0; i < 5; i += 1) {
    el("rect", { x: x - 11, y: y - 82 + i * 8, width: 22, height: 2, fill: "#6d7682" }, parent);
  }
  if (y - 86 > 56) {
    el("line", { x1: x, x2: x, y1: 48, y2: y - 86, stroke: "#f3efe6", "stroke-width": 5 }, parent);
  }
}

function bed(parent) {
  el("ellipse", { cx: 450, cy: 430, rx: 250, ry: 22, fill: "#ff5a1f", opacity: "0.45" }, parent);
  el("rect", { x: 150, y: 398, width: 600, height: 26, fill: "#3a342c" }, parent);
  el("rect", { x: 150, y: 398, width: 600, height: 4, fill: "#ff8a4a" }, parent);
  el("line", { x1: 168, x2: 214, y1: 392, y2: 392, stroke: "#f3efe6", "stroke-width": 4 }, parent);
}

function drawTrail(parent, color, width) {
  const pts = trails[op];
  let d = "";
  let pen = false;
  pts.forEach((point) => {
    if (!point) {
      pen = false;
      return;
    }
    d += `${pen ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`;
    pen = true;
  });
  if (!d) return;
  el("path", {
    d,
    fill: "none",
    stroke: color,
    "stroke-width": width,
    "stroke-linejoin": "round",
    "stroke-linecap": "round"
  }, parent);
}

function spaghetti() {
  let count = 0;
  let length = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let prev = null;
  trails.print.forEach((point) => {
    if (!point) {
      prev = null;
      return;
    }
    count += 1;
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
    if (prev) length += Math.hypot(point.x - prev.x, point.y - prev.y);
    prev = point;
  });
  return count > 40 && length > 650 && maxX - minX > 140 && maxY - minY > 80;
}

function paintPrint(root, g) {
  bed(root);
  const all = layers(g);
  const count = Math.max(1, Math.round(t * all.length));
  const brim = all[0];
  el("line", {
    x1: brim.x1 - 16, x2: brim.x2 + 16, y1: brim.y + 4, y2: brim.y + 4,
    stroke: "#f3efe6", "stroke-width": 3, opacity: "0.85"
  }, root);
  all.slice(0, count).forEach((line) => {
    el("line", {
      x1: line.x1, x2: line.x2, y1: line.y, y2: line.y,
      stroke: "#f3efe6", "stroke-width": 5
    }, root);
  });
  const mess = spaghetti();
  drawTrail(root, mess ? "#ff5a1f" : "#f3efe6", 3.4);
  const cur = all[count - 1];
  const at = driving() && pointer.down
    ? { x: clamp(pointer.x, 160, 750), y: clamp(pointer.y, 80, 390) }
    : {
        x: clamp((driving() ? pointer.x : cur.x2) - 22, cur.x1 + 8, cur.x2 - 22),
        y: cur.y
      };
  nozzle(root, at.x, at.y);
  return mess
    ? "печать · лапша"
    : `печать · слой ${String(count).padStart(2, "0")} / ${all.length} · носик ${Math.round(shape.arm * 100)}`;
}

function paintScan(root, g) {
  bed(root);
  const sweep = driving() ? pointer.x : g.baseL + t * (g.baseR - g.baseL);
  for (let y = g.lipY; y <= g.baseY1; y += 9) {
    const seg = segment(y, g);
    if (!seg) continue;
    for (let x = seg[0]; x <= seg[1]; x += 9) {
      const seen = x <= sweep + 6;
      el("circle", {
        cx: x, cy: y, r: seen ? 2.15 : 1.15,
        fill: seen ? "#f3efe6" : "#343b44"
      }, root);
    }
  }
  el("rect", { x: sweep - 26, y: 120, width: 26, height: 280, fill: "#ff5a1f", opacity: "0.16" }, root);
  el("line", { x1: sweep, x2: sweep, y1: 110, y2: 400, stroke: "#ff5a1f", "stroke-width": 2 }, root);
  const pct = Math.round(clamp((sweep - g.baseL) / (g.baseR - g.baseL), 0, 1) * 100);
  return `скан · полоса ${pct}% · носик ${Math.round(shape.arm * 100)}`;
}

function toolAlong(path, amount) {
  const len = path.getTotalLength();
  const point = path.getPointAtLength(Math.max(0, Math.min(len, amount * len)));
  path.setAttribute("stroke-dasharray", String(len));
  path.setAttribute("stroke-dashoffset", String(len * (1 - amount)));
  return point;
}

function chips(parent, x, y, seed) {
  for (let i = 0; i < 3; i += 1) {
    const angle = seed + i * 1.8;
    el("line", {
      x1: x + Math.cos(angle) * 7,
      y1: y + Math.sin(angle) * 5,
      x2: x + Math.cos(angle) * 16,
      y2: y + Math.sin(angle) * 12,
      stroke: "#ffb089",
      "stroke-width": 1.2
    }, parent);
  }
}

function paintMill(root, g) {
  el("rect", { x: 168, y: 78, width: 580, height: 340, fill: "#171b20" }, root);
  el("path", { d: g.d, fill: "#d5dbe3" }, root);
  const holeX = (g.x0 + g.xStem) / 2;
  const holeR = Math.min(13, (g.xStem - g.x0) / 2 - 6);
  if (holeR > 6) {
    [168, 324].forEach((y) => {
      el("circle", { cx: holeX, cy: y, r: holeR, fill: "#171b20" }, root);
      el("circle", { cx: holeX, cy: y, r: holeR, fill: "none", stroke: "#ff5a1f", "stroke-width": 1.4 }, root);
    });
  }
  const path = el("path", {
    d: g.d,
    fill: "none",
    stroke: "#ff5a1f",
    "stroke-width": 3,
    "stroke-linejoin": "miter"
  }, root);
  const point = toolAlong(path, t);
  drawTrail(root, "#1a1814", 5);
  drawTrail(root, "#ff5a1f", 2);
  const moving = (driving() && pointer.down) || (!live && t < 0.98);
  const at = driving() && pointer.down ? pointer : point;
  if (moving) {
    chips(root, at.x, at.y, t * 9 + pointer.x);
    el("circle", { cx: at.x, cy: at.y, r: 8, fill: "none", stroke: "#f4f1ea", "stroke-width": 2 }, root);
    el("circle", { cx: at.x, cy: at.y, r: 2, fill: "#f4f1ea" }, root);
  }
  return `фреза · контур ${Math.round(t * 100)}% · носик ${Math.round(shape.arm * 100)}`;
}

function clipToPart(root, g) {
  const defs = el("defs", {}, root);
  const clip = el("clipPath", { id: "cut" }, defs);
  el("path", { d: g.d }, clip);
}

function glyphAdvance(ch, width) {
  if (ch === " ") return width * 0.42;
  let max = 0;
  FONT[ch].split(/[| ]/).forEach((token) => {
    if (token) max = Math.max(max, Number(token[0]));
  });
  return ((max + 1.45) / 5) * width;
}

function burnText(parent, g, text, color, opacity, reveal) {
  const chars = [...text.toUpperCase().replace(/Ё/g, "Е")].map((ch) => {
    if (ch === " ") return " ";
    if (FONT[ch]) return ch;
    return LOOKALIKE[ch] || "";
  }).filter((ch) => ch === " " || FONT[ch]);
  if (!chars.length) return null;
  let height = Math.min(32, g.yArm - g.y0 - 26);
  const unit = () => height * 0.8;
  let width = chars.reduce((sum, ch) => sum + glyphAdvance(ch, unit()), 0);
  const avail = Math.max(40, g.x1 - g.x0 - 36);
  if (width > avail) {
    height *= avail / width;
    width = avail;
  }
  const shown = Math.max(0, Math.ceil(chars.length * reveal));
  let x = g.x0 + 18 + Math.max(0, (avail - width) / 2);
  const y = g.y0 + (g.yArm - g.y0 - height) / 2;
  const group = el("g", { "clip-path": "url(#cut)" }, parent);
  let end = { x, y: y + height / 2 };
  chars.forEach((ch, index) => {
    const advance = glyphAdvance(ch, height * 0.8);
    if (index < shown && ch !== " ") {
      FONT[ch].split("|").forEach((stroke) => {
        const d = stroke.trim().split(/\s+/).map((token, i) => {
          const px = x + (Number(token[0]) / 5) * height * 0.8;
          const py = y + (Number(token[1]) / 6) * height;
          return `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`;
        }).join("");
        el("path", {
          d,
          fill: "none",
          stroke: color,
          "stroke-width": 2.4,
          "stroke-linejoin": "round",
          "stroke-linecap": "round",
          opacity: String(opacity)
        }, group);
      });
      end = { x: x + advance - 4, y: y + height * 0.45 };
    }
    x += advance;
  });
  return shown ? end : { x: g.x0 + 24, y: y + height / 2 };
}

function paintLaser(root, g) {
  el("rect", { x: 150, y: 64, width: 620, height: 360, fill: "#efe6d8" }, root);
  el("path", { d: g.d, fill: "#f7f1e6", stroke: "#1a1814", "stroke-width": 1 }, root);
  clipToPart(root, g);
  if (t > 0.62) {
    const hatch = el("g", { "clip-path": "url(#cut)" }, root);
    const alpha = Math.min(1, (t - 0.62) / 0.28);
    for (let i = 80; i < 820; i += 10) {
      el("line", {
        x1: i, y1: 60, x2: i - 120, y2: 460,
        stroke: "#1a1814", "stroke-width": 0.8, opacity: String(alpha)
      }, hatch);
    }
  }
  const path = el("path", {
    d: g.d,
    fill: "none",
    stroke: "#ff2d1f",
    "stroke-width": 2.4,
    "stroke-linejoin": "miter"
  }, root);
  const point = toolAlong(path, Math.min(1, t / 0.72));
  drawTrail(root, "#ff2d1f", 1.8);
  const typed = mark.trim();
  const reveal = typed ? clamp((t - 0.5) / 0.5, 0, 1) : 0;
  const written = typed
    ? burnText(root, g, typed, "#7a3418", 1, reveal)
    : (t > 0.72 ? burnText(root, g, "слово", "#8a7568", 0.45, 1) : null);
  const showHead = (driving() && pointer.down) || t < 0.98 || typed;
  const at = driving() && pointer.down ? pointer : (typed && written ? written : point);
  if (showHead) {
    el("circle", { cx: at.x, cy: at.y, r: 5, fill: "#ff2d1f" }, root);
    el("circle", { cx: at.x, cy: at.y - 16, r: 3, fill: "#ffb199", opacity: "0.8" }, root);
  }
  if (t < 0.72) return `лазер · рез ${Math.round((t / 0.72) * 100)}% · носик ${Math.round(shape.arm * 100)}`;
  return typed
    ? `лазер · гравюра ${typed.toUpperCase()}`
    : `лазер · гравировка · носик ${Math.round(shape.arm * 100)}`;
}

function crosshair(root) {
  if (!pointer.inside) return;
  el("line", { x1: pointer.x, x2: pointer.x, y1: 48, y2: 468, stroke: "#ff5a1f", "stroke-width": 0.7, opacity: "0.35" }, root);
  el("line", { x1: 110, x2: 790, y1: pointer.y, y2: pointer.y, stroke: "#ff5a1f", "stroke-width": 0.7, opacity: "0.35" }, root);
}

function drawHandle(root, g) {
  const { x, y } = g.handle;
  el("circle", { id: "handle", cx: x, cy: y, r: 18, fill: "rgba(255,90,31,0.14)", stroke: "#ff5a1f", "stroke-width": 1.6 }, root);
  el("circle", { cx: x, cy: y, r: 5, fill: "#ff5a1f" }, root);
  if (!shaped) {
    const label = el("text", {
      x: x + 22,
      y: y - 10,
      fill: "#ff5a1f",
      "font-size": "18",
      "font-family": "Alumni Sans, sans-serif"
    }, root);
    label.textContent = "тянуть";
  }
}

function paint() {
  const root = document.getElementById("draw");
  root.replaceChildren();
  const g = geometry();
  let dro = "";
  if (op === "print") dro = paintPrint(root, g);
  if (op === "scan") dro = paintScan(root, g);
  if (op === "mill") dro = paintMill(root, g);
  if (op === "laser") dro = paintLaser(root, g);
  crosshair(root);
  drawHandle(root, g);
  document.getElementById("scrub").value = String(Math.round(t * 1000));
  document.getElementById("dro").textContent = dro;
  document.getElementById("stage-title").textContent = COPY[op].title;
  document.getElementById("blurb").textContent = COPY[op].blurb;
  document.getElementById("hint").textContent = op === "print" && spaghetti()
    ? "Сопло уехало со слоя. Это и есть лапша — её потом срезают."
    : HINT[op];
  document.querySelectorAll(".op-link").forEach((button) => {
    if (button.dataset.op === op) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
}

function queuePaint() {
  if (paintQueued) return;
  paintQueued = true;
  requestAnimationFrame(() => {
    paintQueued = false;
    paint();
  });
}

function play(next, sound) {
  op = next;
  cancelAnimationFrame(raf);
  live = false;
  pointer.drag = null;
  document.querySelectorAll("[role='tab']").forEach((button) => {
    button.setAttribute("aria-selected", button.dataset.op === op ? "true" : "false");
  });
  const machine = document.querySelector(".machine");
  machine.classList.remove("is-running");
  if (!reduce) {
    void machine.offsetWidth;
    machine.classList.add("is-running");
  }
  if (sound) clickSound();
  const start = performance.now();
  const dur = reduce ? 0 : 2100;
  const tick = (now) => {
    const amount = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
    t = 1 - (1 - amount) ** 3;
    paint();
    if (amount < 1) raf = requestAnimationFrame(tick);
    else live = true;
  };
  raf = requestAnimationFrame(tick);
}

function clickSound() {
  try {
    const ctx = audioCtx || (audioCtx = new AudioContext());
    if (ctx.state === "suspended") ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = 150;
    gain.gain.setValueAtTime(0.02, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.045);
  } catch (error) {
    audioCtx = null;
  }
}

function svgPoint(event) {
  const svg = document.getElementById("stage");
  const matrix = svg.getScreenCTM();
  if (!matrix) return { x: pointer.x, y: pointer.y };
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const local = point.matrixTransform(matrix.inverse());
  return { x: local.x, y: local.y };
}

function nearHandle(point) {
  const handle = geometry().handle;
  return Math.hypot(point.x - handle.x, point.y - handle.y) < 38;
}

function updateXY() {
  const node = document.getElementById("xy");
  if (!pointer.inside) {
    node.textContent = "X —  Y —";
    return;
  }
  const x = Math.round(((pointer.x - 110) / 680) * 999);
  const y = Math.round(((468 - pointer.y) / 420) * 999);
  node.textContent = `X ${pad(x)}  Y ${pad(y)}`;
}

function trimTrail(name) {
  const trail = trails[name];
  while (trail.length > 260) trail.shift();
}

function bindStage() {
  const stage = document.getElementById("stage");
  stage.addEventListener("pointerdown", (event) => {
    const point = svgPoint(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    pointer.down = true;
    stage.setPointerCapture(event.pointerId);
    cancelAnimationFrame(raf);
    live = true;
    document.querySelector(".machine").classList.remove("is-running");
    if (nearHandle(point)) {
      pointer.drag = { x: point.x, y: point.y, arm: shape.arm, stem: shape.stem };
      t = 1;
    } else if (op !== "scan") {
      trails[op].push(null, { x: point.x, y: point.y });
      trimTrail(op);
    }
    updateXY();
    paint();
  });
  stage.addEventListener("pointermove", (event) => {
    const point = svgPoint(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    if (pointer.drag) {
      shape.arm = clamp(pointer.drag.arm + (point.x - pointer.drag.x) / 240, 0, 1);
      shape.stem = clamp(pointer.drag.stem + (point.y - pointer.drag.y) / 180, 0, 1);
      shaped = true;
      touchedShape = true;
    } else if (pointer.down && op !== "scan") {
      const last = trails[op][trails[op].length - 1];
      if (!last || Math.hypot(last.x - point.x, last.y - point.y) > 3.5) {
        trails[op].push({ x: point.x, y: point.y });
        trimTrail(op);
      }
    }
    updateXY();
    queuePaint();
  });
  const release = () => {
    pointer.down = false;
    pointer.drag = null;
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  stage.addEventListener("pointerleave", () => {
    if (pointer.down) return;
    pointer.inside = false;
    updateXY();
    queuePaint();
  });
  stage.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      shape.arm = clamp(shape.arm + (event.key === "ArrowRight" ? 0.06 : -0.06), 0, 1);
      shaped = true;
      touchedShape = true;
      live = true;
      t = 1;
      event.preventDefault();
      paint();
    }
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      shape.stem = clamp(shape.stem + (event.key === "ArrowUp" ? 0.06 : -0.06), 0, 1);
      shaped = true;
      touchedShape = true;
      live = true;
      t = 1;
      event.preventDefault();
      paint();
    }
    if (event.key === " ") {
      event.preventDefault();
      play(op, true);
    }
  });
}

function bindKeys() {
  const tabs = [...document.querySelectorAll("[role='tab']")];
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => play(tab.dataset.op, true));
    tab.addEventListener("keydown", (event) => {
      const next = event.key === "ArrowRight" || event.key === "ArrowDown";
      const prev = event.key === "ArrowLeft" || event.key === "ArrowUp";
      if (!next && !prev) return;
      event.preventDefault();
      const target = tabs[(index + (next ? 1 : tabs.length - 1)) % tabs.length];
      target.focus();
      play(target.dataset.op, true);
    });
  });
  document.querySelectorAll(".op-link").forEach((button) => {
    button.addEventListener("click", () => {
      document.getElementById("machine").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      play(button.dataset.op, true);
    });
  });
}

function bindConsole() {
  document.getElementById("scrub").addEventListener("input", (event) => {
    cancelAnimationFrame(raf);
    live = true;
    t = Number(event.target.value) / 1000;
    document.querySelector(".machine").classList.remove("is-running");
    paint();
  });
  document.getElementById("run").addEventListener("click", () => play(op, true));
  document.getElementById("wipe").addEventListener("click", () => {
    trails[op] = [];
    paint();
  });
  document.getElementById("engrave").addEventListener("input", (event) => {
    mark = event.target.value;
    if (op !== "laser") play("laser", true);
    else {
      cancelAnimationFrame(raf);
      live = true;
      t = 1;
      paint();
    }
  });
}

function tickClock() {
  document.getElementById("local-time").textContent = new Intl.DateTimeFormat("ru-BY", {
    timeZone: "Europe/Minsk",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());
}

function reach() {
  const slot = document.getElementById("reach");
  slot.replaceChildren();
  const bits = [];
  if (CONTACT.phone) {
    const link = document.createElement("a");
    link.href = `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;
    link.textContent = CONTACT.phone;
    bits.push(link);
  }
  if (CONTACT.telegram) {
    const link = document.createElement("a");
    link.href = `https://t.me/${CONTACT.telegram.replace(/^@/, "")}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Telegram";
    bits.push(link);
  }
  if (CONTACT.email) {
    const link = document.createElement("a");
    link.href = `mailto:${CONTACT.email}`;
    link.textContent = "Почта";
    bits.push(link);
  }
  if (!bits.length) {
    slot.textContent = "Гродно";
    return;
  }
  bits.forEach((node, index) => {
    if (index) slot.append(document.createTextNode(" · "));
    slot.append(node);
  });
}

function briefFrom(form) {
  const data = new FormData(form);
  const line = (label, key) => `${label}: ${String(data.get(key) || "").trim() || "—"}`;
  const lines = [
    "Заявка в мастерскую Шилай, Гродно",
    "ИП Шилай Николай Юрьевич, УНП 591979908",
    "",
    line("Имя", "name"),
    line("Связь", "contact"),
    line("Работа", "job"),
    line("Исходник", "source"),
    line("Материал", "material"),
    line("Габарит", "size"),
    line("Нагрузка", "note")
  ];
  if (touchedShape) {
    lines.push(`Модель на сайте: носик ${Math.round(shape.arm * 100)}%, стойка ${Math.round(shape.stem * 100)}%`);
  }
  if (mark.trim()) lines.push(`Гравюра: ${mark.trim()}`);
  return lines.join("\n");
}

function bindForm() {
  const form = document.getElementById("blank");
  const meter = document.getElementById("meter");
  const label = document.getElementById("meter-label");
  const status = document.getElementById("status");
  const total = [...form.elements].filter((field) => field.name).length;
  const refresh = () => {
    const count = [...form.elements].filter((field) => field.name && String(field.value || "").trim()).length;
    meter.style.setProperty("--p", String(Math.round((count / total) * 100)));
    label.textContent = `${count} из ${total}`;
  };
  form.addEventListener("input", refresh);
  refresh();

  const showSend = (text) => {
    const box = document.getElementById("send");
    box.replaceChildren();
    const note = document.createElement("p");
    note.textContent = "Текст заявки у вас. Передайте его Николаю.";
    box.append(note);
    if (CONTACT.telegram) {
      const link = document.createElement("a");
      link.href = `https://t.me/${CONTACT.telegram.replace(/^@/, "")}?text=${encodeURIComponent(text)}`;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Открыть Telegram с текстом";
      box.append(link);
    }
    if (CONTACT.email) {
      const link = document.createElement("a");
      link.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Заявка в мастерскую Шилай")}&body=${encodeURIComponent(text)}`;
      link.textContent = "Открыть письмо";
      box.append(link);
    }
    if (CONTACT.phone) {
      const link = document.createElement("a");
      link.href = `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;
      link.textContent = CONTACT.phone;
      box.append(link);
    }
    box.hidden = false;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = briefFrom(form);
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (error) {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.append(area);
      area.select();
      copied = document.execCommand("copy");
      area.remove();
    }
    status.textContent = copied ? "Заявка в буфере." : "Скопируйте текст из скачанного файла.";
    showSend(text);
    if (!copied) document.getElementById("download").click();
  });

  document.getElementById("download").addEventListener("click", () => {
    const text = briefFrom(form);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "zayavka-shilai.txt";
    link.click();
    URL.revokeObjectURL(url);
    showSend(text);
  });
}

document.getElementById("print").addEventListener("click", () => window.print());
bindKeys();
bindStage();
bindConsole();
bindForm();
reach();
tickClock();
setInterval(tickClock, 30000);
play("print");
