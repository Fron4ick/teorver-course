const symbols = {
  home: "M3 4.5A13 13 0 0 1 12 6.4a13 13 0 0 1 9-1.9v15a13 13 0 0 0-9 1.5 13 13 0 0 0-9-1.5z M12 6.4V21",
  practice: "M13 2 3 14h8l-1 8 11-13h-9z",
  exam: "M4 4h16a1 1 0 0 1 1 1v4a3 3 0 0 0 0 6v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a3 3 0 0 0 0-6V5a1 1 0 0 1 1-1z M14 5v2m0 4v2m0 4v2",
  ref: "M19 7V4H5l7 8-7 8h14v-3",
  library: "M4 4v16M8 4v16M12 7v13M16 4l5 15",
  notes:
    "M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8 M9 15l1-4L19 2l3 3-9 9z",
  day: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  night: "M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  right: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  pause: "M8 5v14M16 5v14",
  play: "M6 4v16l14-8z",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zm2-2v4m10-4v4M3 10h18M7 14h2m3 0h2m-7 3h2",
  layers: "M2 7l10-5 10 5-10 5zm1 5 9 5 9-5M3 17l9 5 9-5",
  check: "M4 12l5 5L20 6",
  close: "M6 6l12 12M6 18 18 6",
  reset: "M3 5v6h6M3 11A9 9 0 1 1 5 18",
  hard: "M2 17h4v4H2zm8-6h4v10h-4zm8-7h4v17h-4z",
  base: "M2 17h4v4H2zm8 0h4v4h-4zm8 0h4v4h-4z",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
};
function icon(name, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[name]}"/></svg>`;
}
const schemes = [
  [
    "Спектр",
    ["#b59aff", "#58e2ea", "#ffac6f", "#ff82c0"],
    ["#6841c6", "#00777f", "#ac4e0e", "#b42a75"],
  ],
  [
    "Лагуна",
    ["#49e4d0", "#7bb8ff", "#a1ed95", "#8f97ff"],
    ["#00796d", "#2364b3", "#3b760f", "#5455ba"],
  ],
  [
    "Закат",
    ["#ff9073", "#ffbb50", "#f884d8", "#c99afd"],
    ["#b0391e", "#975500", "#a72386", "#7730af"],
  ],
  [
    "Лайм",
    ["#c1ef6d", "#6ae4bc", "#ffbd55", "#e6ea85"],
    ["#557106", "#057456", "#a8540a", "#736300"],
  ],
  [
    "Ультрамарин",
    ["#81abff", "#b399ff", "#5ad7ff", "#99cff5"],
    ["#2458bb", "#683aca", "#006f90", "#196694"],
  ],
  [
    "Графит",
    ["#d7ddea", "#d7ddea", "#d7ddea", "#d7ddea"],
    ["#354052", "#354052", "#354052", "#354052"],
  ],
];
const hues = [
  [0, 0, 0, 0],
  [-100, 33, 74, -90],
  [122, -140, -87, -55],
  [-176, -30, 9, 83],
  [-42, 73, 175, -121],
  [0, 0, 0, 0],
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let heroFrame,
  heroObserver,
  rangeSD = 1,
  redraw,
  visibleHero = true;
function headerUI() {
  $("header").innerHTML =
    `<div class="bar"><a href="#home" class="brand"><svg width="41" height="40" viewBox="0 0 42 40" fill="none" aria-hidden="true"><path d="M2 30C10 30 9 8 17 8S23 30 30 30H39" stroke="var(--ac)" stroke-width="5.5" stroke-linecap="round"/><path d="M3 30H13C21 30 21 8 29 8S34 30 40 30" stroke="var(--c1)" stroke-width="4.3" stroke-linecap="round" opacity=".8"/></svg>ТеорВер</a>
 <nav aria-label="Разделы курса">${Object.entries({
   home: "Курс",
   practice: "Тренировка",
   exam: "Билеты",
   ref: "Формулы",
   library: "Библиотека",
   notes: "Заметки",
 })
   .map(([r, t]) =>
     link(
       r,
       icon(r, 17) +
         (["practice", "library"].includes(r)
           ? `<span class="full-label">${t}</span><span class="compact-label">${r === "practice" ? "Задачи" : "Слайды"}</span>`
           : t),
       "",
     ),
   )
   .join("")}</nav>
 <div class="tools"><button id="mode" class="ico" onclick="state.dark=!state.dark;theme();save()"></button>
 <button id="appearance" aria-haspopup="true" aria-expanded="false" aria-controls="picker" title="Выбрать палитру" aria-label="Выбрать палитру" onclick="paletteMenu()"><span class="wheel"></span>${icon("down", 15)}</button>
 <div id="picker" hidden></div></div></div>`;
}
function paletteMenu(show = $("#picker").hidden) {
  $("#picker").hidden = !show;
  $("#appearance").setAttribute("aria-expanded", String(show));
}
addEventListener("click", (e) => {
  if (!e.target.closest(".tools")) paletteMenu(false);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#picker").hidden) {
    paletteMenu(false);
    $("#appearance").focus();
  }
});
function choose(i) {
  state.palette = i;
  theme();
  save();
  $("#picker .selected").focus();
}
function motion() {
  state.paused = !state.paused;
  save();
  theme();
}
function theme() {
  const root = document.documentElement;
  if (typeof state.dark !== "boolean") state.dark = true;
  if (typeof state.paused !== "boolean") state.paused = reduced.matches;
  let i =
    Number.isInteger(state.palette) && schemes[state.palette]
      ? state.palette
      : 0;
  state.palette = i;
  root.toggleAttribute("data-dark", state.dark);
  root.toggleAttribute("data-still", state.paused);
  root.toggleAttribute("data-mono", i === 5);
  const pal = schemes[i][state.dark ? 1 : 2];
  pal.forEach((c, j) => {
    root.style.setProperty("--c" + j, c);
    root.style.setProperty("--h" + j, hues[i][j] + "deg");
  });
  const b = $("#mode");
  b.innerHTML = icon(state.dark ? "day" : "night", 21);
  b.title = state.dark ? "Включить светлую тему" : "Включить тёмную тему";
  b.setAttribute("aria-label", b.title);
  $("#picker").innerHTML =
    `<div class="spread"><strong>Оформление</strong><button class="unbox" onclick="paletteMenu(false)" aria-label="Закрыть">${icon("close")}</button></div><div class="seg">${["Светлая", "Тёмная"].map((v, j) => `<button aria-pressed="${state.dark === !!j}" onclick="state.dark=!!${j};theme();save()">${icon(j ? "night" : "day", 15)}${v}</button>`).join("")}</div><span class="tag">Палитра</span>${schemes.map(([name, ds, ls], j) => `<button class="choice ${i === j ? "selected" : ""}" aria-pressed="${j === i}" onclick="choose(${j})"><span class="swatches">${(state.dark ? ds : ls).map((c) => `<i style="background:${c}"></i>`).join("")}</span>${name}${i === j ? icon("check", 16) : ""}</button>`).join("")}<button class="choice anim" aria-pressed="${!state.paused}" onclick="motion()">Анимация<i class="switch"></i></button>`;
  if ($("#motion")) {
    $("#motion").innerHTML = icon(state.paused ? "play" : "pause", 15);
    $("#motion").title = state.paused
      ? "Включить анимацию"
      : "Остановить анимацию";
    $("#motion").setAttribute("aria-label", $("#motion").title);
  }
  if (redraw) redraw();
}
function curve() {
  return `<div class="plot" role="group" aria-label="Нормальное распределение. Вероятность отклонения от среднего не более чем на выбранное число стандартных отклонений">
 <canvas id="surface" width="1320" height="760" aria-hidden="true"></canvas><canvas id="lights" width="1320" height="760" aria-hidden="true"></canvas>
 <div class="bubble"><div class="plotval" aria-live="polite"></div><div class="stepper"><button class="unbox" title="Сузить интервал" aria-label="Сузить интервал" onclick="changeSD(-.5)">${icon("minus", 14)}</button><span id="deviation"></span><button class="unbox" aria-label="Расширить интервал" title="Расширить интервал" onclick="changeSD(.5)">${icon("plus", 14)}</button></div></div>
 <button id="motion" aria-label="Анимация графика" onclick="motion()"></button></div>`;
}
function changeSD(delta) {
  rangeSD = Math.max(0.5, Math.min(3, rangeSD + delta));
  redraw?.();
}
function initGraph() {
  const canvas = $("#surface");
  if (!canvas) return;
  const ctx = canvas.getContext("2d"),
    fx = $("#lights").getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  fx.setTransform(2, 0, 0, 2, 0, 0);
  const pi = Math.PI,
    exp = Math.exp,
    mu = 312,
    s = 81,
    base = 305;
  const y = (x, z = 0) =>
    base +
    z * 49 -
    (233 - 77 * z * z) *
      exp(-0.5 * ((x - mu - 106 * z) / (s * (1 + 0.25 * z * z))) ** 2);
  let seed = 6442;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const particles = Array.from({ length: 640 }, () => [
    rand() * 690,
    rand() * 2 - 1,
    rand(),
    rand(),
    rand(),
  ]);
  function path(points, color, width = 1, alpha = 1, fill = false) {
    ctx.beginPath();
    for (let p of points) ctx.lineTo(...p);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = width;
    if (fill) ctx.fill();
    else ctx.stroke();
  }
  function dot(c, x, v, r, col, a = 1) {
    c.globalAlpha = a;
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, v, r, 0, 2 * pi);
    c.fill();
  }
  const seq = (from, to, step, fn) =>
    Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) =>
      fn(from + step * i),
    );
  let colors, dark;
  const time = performance.now();
  function animate(t) {
    fx.clearRect(0, 0, 660, 380);
    let v = (t - time) / 1000;
    fx.globalCompositeOperation = dark ? "lighter" : "source-over";
    for (let [u, z, r, w, ph] of particles) {
      const x = ((u + v * (5 + w * 13)) % 710) - 25,
        h = y(x, z) - 7 - Math.pow(r, 3) * 122;
      const opacity =
        (0.4 + 0.3 * Math.cos(6.28 * ph + v * 1.2)) * (1 - r * 0.62);
      dot(fx, x, h, 0.4 + w ** 4 * 1.15, colors[w > 0.75 ? 1 : 0], opacity);
    }
    let x = mu + 220 * Math.sin(v * 0.55);
    fx.shadowBlur = 18;
    fx.shadowColor = colors[1];
    dot(fx, x, y(x), 3.25, dark ? "white" : colors[1], 0.93);
    fx.shadowBlur = 0;
    if (!state.paused && visibleHero)
      heroFrame = requestAnimationFrame(animate);
  }
  function draw() {
    cancelAnimationFrame(heroFrame);
    dark = state.dark;
    colors = schemes[state.palette][dark ? 1 : 2];
    let [a, b, c, d] = colors;
    let line = ctx.createLinearGradient(60, 260, 560, 180);
    line.addColorStop(0, a);
    line.addColorStop(0.43, a);
    line.addColorStop(1, b);
    const l = mu - s * rangeSD,
      r = mu + s * rangeSD;
    ctx.clearRect(0, 0, 660, 380);
    ctx.globalCompositeOperation = "source-over";
    ctx.setLineDash([]);
    for (let j = -12; j < 12; j++) {
      let x = mu + (j * s) / 2;
      path(
        [
          [x - 143, 242],
          [x + 125, 362],
        ],
        line,
        0.75,
        0.26,
      );
    }
    for (let j = 0; j < 9; j++)
      path(
        [
          [0, 242 + 15 * j],
          [660, 242 + 15 * j],
        ],
        line,
        0.8,
        0.22,
      );
    let haze = ctx.createRadialGradient(mu, 169, 8, mu, 169, 258);
    haze.addColorStop(0, a + (dark ? "41" : "22"));
    haze.addColorStop(1, a + "00");
    ctx.globalAlpha = 1;
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, 660, 380);
    const trace = (z) => seq(-50, 710, 4, (x) => [x, y(x, z)]);
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    for (let j = -40; j <= 40; j++) {
      let z = j / 40;
      path(
        trace(z),
        line,
        j % 5 === 0 ? 1.08 : 0.74,
        (dark ? 0.28 : 0.37) * (1 - 0.56 * Math.abs(z)),
      );
    }
    for (let j = -46; j <= 46; j++) {
      let u = j * 7;
      path(
        seq(-1, 1, 0.04, (z) => {
          let x = mu + u + 106 * z;
          return [x, y(x, z)];
        }),
        line,
        0.65,
        dark ? 0.23 : 0.21,
      );
    }
    ctx.globalCompositeOperation = "source-over";
    const fill = ctx.createLinearGradient(0, 62, 0, base);
    fill.addColorStop(0, a + "cc");
    fill.addColorStop(1, a + "11");
    path(
      [[l, base], ...seq(l, r, 1, (x) => [x, y(x)]), [r, base]],
      fill,
      1,
      dark ? 0.57 : 0.35,
      true,
    );
    let ink = dark ? "#ffffff" : "#191930";
    path(
      [
        [33, base],
        [600, base],
      ],
      ink,
      1,
      0.53,
    );
    ctx.setLineDash([4, 5]);
    for (let x of [l, mu, r])
      path(
        [
          [x, base],
          [x, y(x)],
        ],
        ink,
        1.25,
        0.76,
      );
    ctx.setLineDash([]);
    let tip = mu + 32;
    path(
      [
        [tip, y(tip)],
        [tip + 36, 55],
        [510, 55],
      ],
      ink,
      1,
      0.57,
    );
    ctx.shadowBlur = dark ? 20 : 9;
    ctx.shadowColor = a;
    path(trace(0), line, 4, 1);
    path(trace(0), dark ? "#fff" : a, 1.65, 0.95);
    ctx.shadowBlur = 0;
    for (let x of [l, mu, r]) {
      dot(ctx, x, y(x), 10, a, 0.32);
      dot(ctx, x, y(x), 5.25, ink);
      dot(ctx, x, y(x), 3, x === r ? b : a);
    }
    let sd = (rangeSD === 1 ? "" : fmt(rangeSD)) + "σ";
    ctx.textAlign = "center";
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.95;
    ctx.font =
      canvas.clientWidth < 460 ? "italic 21px Georgia" : "italic 18px Georgia";
    for (let [x, label] of [
      [l, "μ − " + sd],
      [mu, "μ"],
      [r, "μ + " + sd],
    ]) {
      ctx.fillText(label, x, base + (rangeSD === 0.5 && x !== mu ? 45 : 25));
    }
    $("#deviation").textContent = "± " + sd;
    $(".stepper button:first-child").disabled = rangeSD === 0.5;
    $(".stepper button:last-child").disabled = rangeSD === 3;
    $(".plotval").textContent =
      "P ≈ " +
      ["0,383", "0,683", "0,866", "0,954", "0,988", "0,997"][2 * rangeSD - 1];
    animate(performance.now());
  }
  redraw = draw;
  heroObserver = new IntersectionObserver(([entry]) => {
    visibleHero = entry.isIntersecting;
    cancelAnimationFrame(heroFrame);
    if (visibleHero) draw();
  });
  heroObserver.observe(canvas);
  visibleHero = true;
  theme();
}
function moduleCard(j) {
  let count = topics
    .slice(6 * j, 6 * j + 6)
    .filter((_, k) => state.done[j * 6 + k]).length;
  return `<section class="panel module m${j}"><div class="mod-head"><img class="object" aria-hidden="true" src="${forms[j]}" alt=""><div class="tag">Раздел ${pad(j + 1)}</div><h3>${groups[j].replace(/ (\S+)$/, "<br>$1")}</h3></div>
 <div class="mod-list">${topics
   .slice(j * 6, j * 6 + 6)
   .map((t, k) => item(j * 6 + k))
   .join(
     "",
   )}</div><div class="spread modfoot"><div class="dots">${Array.from({ length: 6 }, (_, k) => `<i class="${state.done[j * 6 + k] ? "lit" : ""}"></i>`).join("")}</div><small>${count} / 6</small></div></section>`;
}
function home() {
  let next = topics.findIndex((t, i) => !state.done[i]),
    num = topics.filter((_, i) => state.done[i]).length;
  return `<div class="hero">
 <div class="intro"><div class="eyebrow"><i></i>УрФУ <span>/</span> По материалам Н. В. Чуксиной</div>
 <h1>Теория вероятностей<br><em>и матстатистика</em></h1>
 <div class="facts"><span>${icon("layers")}24 темы</span><i></i><span>${icon("home")}16 занятий</span><i></i><span>${icon("library")}467 слайдов</span></div>
 <div class="actions">${link("topic/" + (next < 0 ? 0 : next), (next < 0 ? "Повторить курс" : num ? "Продолжить · " + code(next) : "Начать с А1") + icon("arrow", 20), "btn primary")}${link("plan", icon("calendar") + "План на 2 дня", "btn ghost")}</div></div>${curve()}</div>
 <details class="panel finder" id="offlinePanel"><summary>Установка и доступ без интернета</summary>
 <p id="installHelp">На Android откройте сайт в Chrome. В меню ⋮ выберите «Добавить на главный экран», затем «Установить».</p>
 <button class="primary" id="installCourse" hidden>Установить ТеорВер</button>
 <p id="offlineStatus" role="status"></p>
 <button id="downloadSlides" disabled>Скачать слайды · до 48 МБ</button>
 <p><small>Тексты, графики и задачи сохраняются автоматически. Оригиналы слайдов можно скачать заранее или открывать по одному. Очистка данных сайта удалит загрузки и прогресс.</small></p></details>
 <section><div class="spread sectionhead"><h2>Карта курса</h2><div class="row progress"><span>Умею <b>${num} из 24</b></span><div class="track"><div style="width:${(num / 24) * 100}%"></div></div><strong>${Math.round((100 * num) / 24)}%</strong></div></div><div class="map">${groups.map((_, j) => moduleCard(j)).join("")}</div></section>
 ${guide()}<section class="grid extras">${link("exam", icon("exam", 30) + '<div><span class="tag">Самопроверка</span><h2>Пробный билет</h2>Пять задач с проверкой и разбором.</div>' + icon("arrow", 22), "card")}${link("library", icon("library", 30) + '<div><span class="tag">Первоисточники</span><h2>Библиотека занятий</h2>Конспекты, рукописные слайды и проверка расчётов.</div>' + icon("arrow", 22), "card")}</section>`;
}
