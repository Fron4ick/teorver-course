const sets = [
  [0, 6, 10, 14, 18],
  [2, 7, 13, 16, 19],
  [3, 8, 12, 17, 20],
  [5, 9, 15, 21, 22],
  [1, 4, 5, 7, 11],
  [12, 15, 17, 20, 23],
];
function submitTicket() {
  if (
    ticket.list.some((o) => !o.input?.trim()) &&
    !confirm("Есть пустые ответы. Завершить попытку?")
  )
    return;
  ticket.submitted = true;
  save();
  render();
}
function reference() {
  return `<h1>Справочник</h1>${guide()}<div class="pills">${groups.map((s, j) => btn(s, "document.getElementById('g" + j + "').scrollIntoView()", "tiny")).join("")}</div>${groups
    .map(
      (g, j) =>
        `<section id="g${j}"><h2>${g}</h2><div class="grid">${topics
          .slice(j * 6, j * 6 + 6)
          .map((t, k) =>
            link(
              "topic/" + (j * 6 + k),
              `<b>${code(j * 6 + k)} · ${t[0]}</b><div class="formula">${math(t[3], true)}</div><p>${t[2]}</p><small>${t[4]}</small>`,
              "card",
            ),
          )
          .join("")}</div></section>`,
    )
    .join(
      "",
    )}<section class="panel"><h2>Ещё формулы из лекций</h2>${extra.map(([name, eq, d, k], n) => `<article class="prose supplement"><h3>${link("read/" + d + "/" + k, name + " ↗", "")}</h3><div class="formula">${math(eq, true)}</div><p>${inline(extraGuide[n])}</p></article>`).join("")}</section>`;
}
const extra = [
  ["Размещения", "A_n^k=\\frac{n!}{(n-k)!}", 1, 9],
  ["Гипергеометрический закон", "P(X=k)=\\frac{C_M^k\\,C_{N-M}^{n-k}}{C_N^n}", 9, 24],
  [
    "Геометрический закон",
    "\\begin{gathered}P(X=k)=q^{k-1}p\\\\[5pt] M[X]=\\frac{1}{p},\\quad D[X]=\\frac{q}{p^2}\\end{gathered}",
    9,
    23,
  ],
  ["Показательный закон", "F(x)=1-e^{-\\lambda x},\\quad x\\ge0", 9, 28],
  [
    "Неравенство Чебышёва",
    "P(|X-M[X]|\\ge\\varepsilon)\\le \\frac{D[X]}{\\varepsilon^2}",
    11,
    5,
  ],
  ["Эмпирическая функция", "F^*(x)=\\frac{n_x}{n}", 14, 19],
  ["Интервал Стьюдента", "\\bar x\\pm t_\\gamma\\,\\frac{S}{\\sqrt{n}}", 14, 52],
  ["Критерий Колмогорова", "\\lambda=\\sqrt{n}\\sup_x|F^*(x)-F(x)|", 15, 26],
];
function md(s) {
  let parts = [];
  s = s
    .replace(
      /\$([^$\n]+)\$/g,
      (_, x) => "KATEXPLACE" + (parts.push(x) - 1) + "END",
    )
    .replace(/\[\[Практика 1.*?Слайд (\d+)\|([^\]]+)\]\]/g, "[$2](#read/2/$1)");
  return marked
    .parse(s, { breaks: true })
    .replace(/<p>KATEXPLACE(\d+)END<\/p>/g, (_, n) => '<div class="formula equation">'+math(parts[n],true)+'</div>')
    .replace(/KATEXPLACE(\d+)END/g, (_, n) => math(parts[n]));
}
function shelf(q = "") {
  let out = [],
    n = 0,
    term = q.trim().toLowerCase();
  books.forEach((b, i) => {
    if (!term) {
      out.push(
        link(
          "read/" + (i + 1) + "/1",
          `<div class="spread"><span class="tag">Занятие ${pad(i + 1)}</span><small>${b.slides.length} слайдов ↗</small></div><h3>${b.title}</h3><small>${b.toc
            .slice(0, 4)
            .map((t) => t[0])
            .join(" · ")}</small>`,
          "card",
        ),
      );
      return;
    }
    b.slides.forEach((s, k) => {
      let a = s.toLowerCase().indexOf(term);
      if (a < 0 && !b.title.toLowerCase().includes(term)) return;
      n++;
      out.push(
        link(
          "read/" + (i + 1) + "/" + (k + 1),
          `<b>${b.title} · ${k + 1}</b><small>${esc(s.slice(Math.max(a - 45, 0), a + 125))}</small>`,
          "card entry searchhit",
        ),
      );
    });
  });
  return term
    ? "<p>Найдено слайдов: " + n + "</p>" + out.join("")
    : '<div class="grid">' + out.join("") + "</div>";
}
function library() {
  return `<div class="spread"><h1>Библиотека</h1>${link("errors", "Проверка расчётов · " + corrections.length)}</div><p>Все занятия по порядку. Откройте слайд, чтобы сверить конспект с рукописным оригиналом.</p><input type="search" value="${esc(query)}" aria-label="Поиск" placeholder="Поиск по 467 слайдам, например «дисперсия»" oninput="query=this.value;$('#shelf').innerHTML=shelf(query)"><div id="shelf">${shelf(query)}</div>`;
}
function errors() {
  return (
    link("library", "← Библиотека", "crumb") +
    "<h1>Проверка расчётов</h1><p>Замечания к записям и пересчёты. Открывайте исходный слайд, чтобы видеть условие и запись преподавателя.</p>" +
    corrections
      .map(
        ([d, k, t]) =>
          `<div class="panel slide entry"><b>${link("read/" + d + "/" + k, books[d - 1].title + " · " + k + " ↗", "")}</b>${md(t)}</div>`,
      )
      .join("")
  );
}
function read(d, k) {
  let b = books[d - 1],
    key = pad(d) + pad(k),
    s = b.slides[k - 1];
  return `<div class="narrow">${link("library", "← Библиотека", "crumb")}<h2>${b.title}</h2><div class="row">${b.pdf ? `<a class="btn tiny" href="${b.pdf}" target="_blank">PDF ↗</a><a class="btn tiny" href="${b.orig}" download>PowerPoint ↓</a><small>Файлы из папки курса</small>` : `<a class="btn tiny" href="pics/${key}.webp" download>Скачать слайд ↓</a>`}</div><details><summary>Содержание занятия</summary><div class="pills">${b.toc.map(([t, n]) => link("read/" + d + "/" + n, n + " · " + t, "")).join("")}</div></details><div class="toolbar">${k > 1 ? link("read/" + d + "/" + (k - 1), "← Назад") : ""}<select aria-label="Слайд" onchange="location.hash='read/${d}/'+this.value">${b.slides.map((_, j) => `<option value="${j + 1}" ${j + 1 === k ? "selected" : ""}>Слайд ${j + 1} из ${b.slides.length}</option>`).join("")}</select>${k < b.slides.length ? link("read/" + d + "/" + (k + 1), "Далее →", "btn primary") : d < 16 ? link("read/" + (d + 1) + "/1", "Следующее занятие →") : link("library", "В библиотеку")}</div><div class="stack"><article class="panel slide">${md(s)}${charts[key] ? '<img alt="График" src="' + charts[key] + '">' : ""}<details ontoggle="if(this.open)this.querySelector('img').src=pics['${key}']"><summary>Оригинал слайда · нажмите на изображение для увеличения</summary><img class="full" alt="Слайд ${k}" onclick="this.classList.toggle('zoom')"></details></article>${note("read/" + d + "/" + k)}</div></div>`;
}
function notes() {
  let a = Object.entries(state.notes).filter(([k, v]) => v.trim());
  return `<h1>Заметки</h1><p>Записи к темам и слайдам, отметки и билеты хранятся в этом браузере. Для переноса сохраните копию.</p><div class="actions">${btn("Скачать прогресс", "dump()", "primary")}<label class="btn">Восстановить из файла<input hidden type="file" accept=".json" onchange="restore(this.files[0])"></label></div><section>${
    a.length
      ? a
          .map(([id, v]) => {
            let [kind, i, k] = id.split("/");
            return link(
              id,
              `<b>${kind === "topic" ? title(+i) : books[i - 1].title + " · " + k}</b><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(v)}</p>`,
              "card entry",
            );
          })
          .join("")
      : link(
          "topic/" + state.last,
          "Откройте тему, чтобы добавить первую заметку →",
          "card",
        )
  }</section>`;
}
function dump() {
  let a = document.createElement("a");
  a.download = "ТеорВер-прогресс.json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function render() {
  let [page, x, y] = location.hash.slice(1).split("/");
  tab = page || "home";
  let i = Number(x),
    k = Number(y);
  let view = {
    home,
    plan,
    practice,
    quiz,
    exam: () => exam(i),
    ref: reference,
    notes,
    errors,
    library,
    topic: () => topic(i),
    read: () => read(i, k),
  };
  if (
    !Object.hasOwn(view, tab) ||
    (tab === "topic" && !topics[i]) ||
    (tab === "read" && !books[i - 1]?.slides[k - 1]) ||
    (tab === "exam" && x && !sets[i - 1])
  )
    tab = "home";
  cancelAnimationFrame(heroFrame);
  heroObserver?.disconnect();
  redraw = null;
  paletteMenu(false);
  app.dataset.page = tab;
  app.dataset.hard = String(state.advanced);
  app.innerHTML = view[tab]();
  initGraph();
  window.refreshPwa?.();
  window.mountTutor?.();
  document.querySelectorAll("nav a").forEach((a) =>
    a.classList.toggle(
      "on",
      a.hash.slice(1) ===
        ({
          read: "library",
          errors: "library",
          quiz: "practice",
          topic: "home",
          plan: "home",
        }[tab] || tab),
    ),
  );
  scrollTo(0, 0);
}
addEventListener("hashchange", render);
addEventListener("keydown", (e) => {
  if (
    tab === "read" &&
    !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
    !e.altKey
  ) {
    let [_, d, k] = location.hash.split("/"),
      n = +k + (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0);
    if (n !== +k && books[d - 1].slides[n - 1])
      location.hash = "read/" + d + "/" + n;
  }
});
headerUI();
try {
  const raw = localStorage.getItem(key);
  if (raw) state = hydrate(JSON.parse(raw));
} catch {
  $("#warn").textContent =
    "Не удалось прочитать прогресс. Загрузите сохранённую копию в заметках.";
}
theme();
render();
