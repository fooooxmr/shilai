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
    dro: "скан",
    blurb: "Лазерная полоса снимает облако точек с живой детали. Чертежа нет — есть образец."
  },
  print: {
    title: "Печать кронштейна",
    dro: "печать",
    blurb: "Сопло кладёт пластик слой за слоем. Сначала юбка, потом основание, стойка и носик."
  },
  mill: {
    title: "Фрезеровка кронштейна",
    dro: "фреза",
    blurb: "Фреза обходит контур в заготовке. Так делают кромку, которую слой пластика уже не держит."
  },
  laser: {
    title: "Лазерный рез кронштейна",
    dro: "лазер",
    blurb: "Луч режет контур и штрихует плоскость. Табличка, шильда или тонкий лист."
  }
};

const ns = "http://www.w3.org/2000/svg";
const L = "M 250 118 H 690 V 214 H 392 V 392 H 250 Z";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let raf = 0;

function el(name, attrs, parent) {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.append(node);
  return node;
}

function segment(y) {
  if (y >= 338) return [236, 676];
  if (y >= 196) return [274, 368];
  if (y >= 146) return [274, 548];
  return null;
}

function layers() {
  const list = [];
  for (let y = 386; y >= 150; y -= 7) {
    const seg = segment(y);
    if (seg) list.push({ y, x1: seg[0], x2: seg[1] });
  }
  return list;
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
  el("line", { x1: x, x2: x, y1: 48, y2: y - 86, stroke: "#f3efe6", "stroke-width": 5 }, parent);
}

function bed(parent) {
  el("ellipse", { cx: 450, cy: 430, rx: 250, ry: 22, fill: "#ff5a1f", opacity: "0.45" }, parent);
  el("rect", { x: 150, y: 398, width: 600, height: 26, fill: "#3a342c" }, parent);
  el("rect", { x: 150, y: 398, width: 600, height: 4, fill: "#ff8a4a" }, parent);
  el("line", { x1: 168, x2: 214, y1: 392, y2: 392, stroke: "#f3efe6", "stroke-width": 4 }, parent);
}

function paintPrint(root, t) {
  bed(root);
  const all = layers();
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
  const cur = all[count - 1];
  nozzle(root, cur.x2 - 2, cur.y);
  return `печать · слой ${String(count).padStart(2, "0")} / ${all.length}`;
}

function paintScan(root, t) {
  bed(root);
  const sweep = 236 + t * 432;
  for (let y = 150; y <= 386; y += 9) {
    const seg = segment(y);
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
  return `скан · полоса ${Math.round(t * 100)}%`;
}

function toolAlong(path, t, color) {
  const len = path.getTotalLength();
  const point = path.getPointAtLength(Math.max(0, Math.min(len, t * len)));
  path.setAttribute("stroke-dasharray", String(len));
  path.setAttribute("stroke-dashoffset", String(len * (1 - t)));
  return point;
}

function paintMill(root, t) {
  el("rect", { x: 168, y: 78, width: 580, height: 340, fill: "#171b20" }, root);
  el("path", { d: L, fill: "#d5dbe3" }, root);
  [[312, 166], [312, 324]].forEach(([x, y]) => {
    el("circle", { cx: x, cy: y, r: 16, fill: "#171b20" }, root);
    el("circle", { cx: x, cy: y, r: 16, fill: "none", stroke: "#ff5a1f", "stroke-width": 1.4 }, root);
  });
  const path = el("path", {
    d: L,
    fill: "none",
    stroke: "#ff5a1f",
    "stroke-width": 3,
    "stroke-linejoin": "miter"
  }, root);
  const point = toolAlong(path, t, "#ff5a1f");
  el("circle", { cx: point.x, cy: point.y, r: 8, fill: "none", stroke: "#f4f1ea", "stroke-width": 2 }, root);
  el("circle", { cx: point.x, cy: point.y, r: 2, fill: "#f4f1ea" }, root);
  return `фреза · контур ${Math.round(t * 100)}%`;
}

function paintLaser(root, t) {
  el("rect", { x: 150, y: 64, width: 620, height: 360, fill: "#efe6d8" }, root);
  el("path", { d: L, fill: "#f7f1e6", stroke: "#1a1814", "stroke-width": 1 }, root);
  if (t > 0.62) {
    const hatch = el("g", { "clip-path": "url(#cut)" }, root);
    let clip = document.getElementById("cut");
    if (!clip) {
      const defs = el("defs", {}, root);
      clip = el("clipPath", { id: "cut" }, defs);
      el("path", { d: L }, clip);
    }
    for (let i = 80; i < 820; i += 10) {
      el("line", {
        x1: i, y1: 60, x2: i - 120, y2: 460,
        stroke: "#1a1814", "stroke-width": 0.8, opacity: String(Math.min(1, (t - 0.62) / 0.28))
      }, hatch);
    }
  }
  const path = el("path", {
    d: L,
    fill: "none",
    stroke: "#ff2d1f",
    "stroke-width": 2.4,
    "stroke-linejoin": "miter"
  }, root);
  const point = toolAlong(path, Math.min(1, t / 0.72), "#ff2d1f");
  el("circle", { cx: point.x, cy: point.y, r: 5, fill: "#ff2d1f" }, root);
  el("circle", { cx: point.x, cy: point.y - 18, r: 3, fill: "#ffb199", opacity: "0.8" }, root);
  return t < 0.72 ? `лазер · рез ${Math.round((t / 0.72) * 100)}%` : "лазер · гравировка";
}

function paint(op, t) {
  const root = document.getElementById("draw");
  root.replaceChildren();
  let dro = COPY[op].dro;
  if (op === "print") dro = paintPrint(root, t);
  if (op === "scan") dro = paintScan(root, t);
  if (op === "mill") dro = paintMill(root, t);
  if (op === "laser") dro = paintLaser(root, t);
  document.getElementById("dro").textContent = dro;
  document.getElementById("stage-title").textContent = COPY[op].title;
  document.getElementById("blurb").textContent = COPY[op].blurb;
}

function play(op) {
  cancelAnimationFrame(raf);
  document.querySelectorAll("[data-op]").forEach((button) => {
    button.setAttribute("aria-selected", button.dataset.op === op ? "true" : "false");
  });
  const start = performance.now();
  const dur = reduce ? 0 : 2100;
  const tick = (now) => {
    const t = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
    const eased = 1 - (1 - t) ** 3;
    paint(op, eased);
    if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function bindKeys() {
  const tabs = [...document.querySelectorAll("[role='tab']")];
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => play(tab.dataset.op));
    tab.addEventListener("keydown", (event) => {
      const next = event.key === "ArrowRight" || event.key === "ArrowDown";
      const prev = event.key === "ArrowLeft" || event.key === "ArrowUp";
      if (!next && !prev) return;
      event.preventDefault();
      const target = tabs[(index + (next ? 1 : tabs.length - 1)) % tabs.length];
      target.focus();
      play(target.dataset.op);
    });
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
  return [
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
  ].join("\n");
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
bindForm();
reach();
tickClock();
setInterval(tickClock, 30000);
play("print");
