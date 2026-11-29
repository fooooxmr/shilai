/* Контакты мастерской. Пустая строка — кнопки не показываем.
   phone: "+375291112233"
   telegram: "username"   без @
   email: "name@domain"
*/
const CONTACT = {
  phone: "",
  telegram: "",
  email: ""
};

const OPS = {
  scan: {
    caption: "T01 · скан · облако точек по контуру",
    title: "Скан контура Ш"
  },
  print: {
    caption: "T02 · печать · слои снизу вверх",
    title: "Печать контура Ш слоями"
  },
  mill: {
    caption: "T03 · фрезер · зигзаг внутри контура",
    title: "Фрезеровка кармана в контуре Ш"
  },
  laser: {
    caption: "T04 · лазер · рез контура и штриховка",
    title: "Лазерный рез и гравировка контура Ш"
  }
};

const GEO = {
  stems: [[28, 104], [142, 218], [256, 332]],
  top: 22,
  mid: 158,
  bot: 214,
  left: 28,
  right: 332
};

const ns = "http://www.w3.org/2000/svg";

function el(name, attrs) {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function inside(x, y) {
  if (y < GEO.top || y > GEO.bot || x < GEO.left || x > GEO.right) return false;
  if (y >= GEO.mid) return true;
  return GEO.stems.some(([a, b]) => x >= a && x <= b);
}

function outline() {
  const [a, b, c] = GEO.stems;
  return [
    `M ${a[0]} ${GEO.top}`,
    `H ${a[1]} V ${GEO.mid}`,
    `H ${b[0]} V ${GEO.top}`,
    `H ${b[1]} V ${GEO.mid}`,
    `H ${c[0]} V ${GEO.top}`,
    `H ${c[1]} V ${GEO.bot}`,
    `H ${a[0]} Z`
  ].join(" ");
}

function draw(op) {
  const root = document.getElementById("stage-draw");
  root.replaceChildren();
  const paper = "#efe6d4";
  const kerf = "#e23b12";

  if (op === "scan") {
    root.append(el("path", {
      d: outline(),
      fill: "none",
      stroke: paper,
      "stroke-width": 0.6,
      opacity: "0.35"
    }));
    for (let y = GEO.top + 5; y <= GEO.bot; y += 8) {
      for (let x = GEO.left + 5; x <= GEO.right; x += 8) {
        if (!inside(x, y)) continue;
        root.append(el("circle", { cx: x, cy: y, r: 1.7, fill: paper }));
      }
    }
    [[18, 46], [344, 40], [20, 190], [348, 200], [180, 16], [170, 228]].forEach(([x, y]) => {
      root.append(el("circle", { cx: x, cy: y, r: 1.1, fill: paper, opacity: "0.45" }));
    });
  }

  if (op === "print") {
    for (let y = GEO.bot - 2; y >= GEO.top; y -= 6) {
      if (y >= GEO.mid) {
        root.append(el("line", {
          x1: GEO.left, x2: GEO.right, y1: y, y2: y,
          stroke: paper, "stroke-width": 2.4
        }));
      } else {
        GEO.stems.forEach(([a, b]) => {
          root.append(el("line", {
            x1: a, x2: b, y1: y, y2: y,
            stroke: paper, "stroke-width": 2.4
          }));
        });
      }
    }
  }

  if (op === "mill") {
    root.append(el("path", {
      d: outline(),
      fill: "none",
      stroke: paper,
      "stroke-width": 0.8,
      opacity: "0.55"
    }));
    const pockets = [[GEO.left + 8, GEO.right - 8, GEO.mid + 6, GEO.bot - 8]];
    GEO.stems.forEach(([a, b]) => pockets.push([a + 8, b - 8, GEO.top + 8, GEO.mid - 6]));
    let end = null;
    pockets.forEach(([x1, x2, yTop, yBot]) => {
      const path = [];
      let flip = false;
      for (let y = yBot; y >= yTop; y -= 7) {
        path.push(`${flip ? x2 : x1} ${y}`);
        path.push(`${flip ? x1 : x2} ${y}`);
        flip = !flip;
        end = path[path.length - 1];
      }
      root.append(el("polyline", {
        points: path.join(" "),
        fill: "none",
        stroke: kerf,
        "stroke-width": 1.15,
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }));
    });
    const [cx, cy] = end.split(" ");
    root.append(el("circle", {
      cx, cy, r: 3.2,
      fill: "none", stroke: paper, "stroke-width": 1
    }));
  }

  if (op === "laser") {
    let clip = document.getElementById("sha-clip");
    if (!clip) {
      clip = el("clipPath", { id: "sha-clip" });
      clip.append(el("path", { d: outline() }));
      document.getElementById("stage").append(clip);
    }
    const hatch = el("g", { "clip-path": "url(#sha-clip)" });
    for (let i = -40; i < 420; i += 7) {
      hatch.append(el("line", {
        x1: i, y1: 0, x2: i - 80, y2: 240,
        stroke: paper, "stroke-width": 0.7, opacity: "0.75"
      }));
    }
    root.append(hatch);
    root.append(el("path", {
      d: `M 8 12 L ${GEO.left} ${GEO.top}`,
      fill: "none",
      stroke: kerf,
      "stroke-width": 1,
      "stroke-dasharray": "2 3"
    }));
    root.append(el("path", {
      d: outline(),
      fill: "none",
      stroke: kerf,
      "stroke-width": 1.5
    }));
  }

  document.getElementById("stage-caption").textContent = OPS[op].caption;
  document.getElementById("stage-title").textContent = OPS[op].title;
}

function selectOp(op) {
  document.querySelectorAll("[data-op]").forEach((button) => {
    button.setAttribute("aria-selected", button.dataset.op === op ? "true" : "false");
  });
  draw(op);
}

function bindJobs() {
  const tabs = [...document.querySelectorAll("[role='tab']")];
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectOp(tab.dataset.op));
    tab.addEventListener("keydown", (event) => {
      const index = tabs.indexOf(tab);
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        tabs[(index + 1) % tabs.length].focus();
        selectOp(tabs[(index + 1) % tabs.length].dataset.op);
      }
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        tabs[(index - 1 + tabs.length) % tabs.length].focus();
        selectOp(tabs[(index - 1 + tabs.length) % tabs.length].dataset.op);
      }
    });
  });
  document.querySelectorAll("[data-jump]").forEach((link) => {
    link.addEventListener("click", () => selectOp(link.dataset.jump));
  });
}

function tickClock() {
  const text = new Intl.DateTimeFormat("ru-BY", {
    timeZone: "Europe/Minsk",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());
  document.getElementById("local-time").textContent = text;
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
  const line = (label, key) => `${label}: ${String(data.get(key) || "—").trim() || "—"}`;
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

function filledCount(form) {
  return [...form.elements].filter((field) => field.name && String(field.value || "").trim()).length;
}

function bindForm() {
  const form = document.getElementById("blank");
  const meter = document.getElementById("meter");
  const label = document.getElementById("meter-label");
  const status = document.getElementById("status");
  const total = [...form.elements].filter((field) => field.name).length;

  const refresh = () => {
    const count = filledCount(form);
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
      link.className = "text-link";
      link.href = `https://t.me/${CONTACT.telegram.replace(/^@/, "")}?text=${encodeURIComponent(text)}`;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Открыть Telegram с текстом";
      box.append(link);
    }
    if (CONTACT.email) {
      const link = document.createElement("a");
      link.className = "text-link";
      link.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Заявка в мастерскую Шилай")}&body=${encodeURIComponent(text)}`;
      link.textContent = "Открыть письмо";
      box.append(link);
    }
    if (CONTACT.phone) {
      const link = document.createElement("a");
      link.className = "text-link";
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

selectOp("scan");
bindJobs();
tickClock();
setInterval(tickClock, 30000);
reach();
bindForm();
