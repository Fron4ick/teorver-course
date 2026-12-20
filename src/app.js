const $ = (s) => document.querySelector(s),
  app = $("main"),
  key = "prob-urfu-v1",
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  fmt = (x) => String(+x.toFixed(6)).replace(".", ","),
  C = (n, k) => (k ? (C(n - 1, k - 1) * n) / k : 1);
let state = initial(),
  current,
  tab,
  query = "",
  ticket,
  idx = 0;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    $("#warn").textContent =
      "В этом браузере сохранение недоступно. Скачайте копию прогресса в заметках.";
  }
}
const math = (s, block = false) =>
    katex.renderToString(typeset(s), {
      displayMode: block,
      throwOnError: false,
      strict: false,
      trust: false,
    }),
  code = (i) => letters[Math.floor(i / 6)] + ((i % 6) + 1),
  link = (url, title, cl = "btn") =>
    `<a class="${cl}" href="#${url}">${title}</a>`,
  btn = (title, fn, cl = "") =>
    `<button class="${cl}" onclick="${fn}">${title}</button>`,
  back = () => link("home", "← Карта курса", "crumb"),
  pad = (n) => String(n).padStart(2, "0"),
  title = (i) => topics[i][0];
function refs(i) {
  return (
    '<div class="stack refs">' +
    topics[i][1]
      .split(" ")
      .map((r) => {
        let [d, k] = r.split(".");
        return link(
          "read/" + d + "/" + k,
          books[d - 1].title + " · слайд " + k + " ↗",
          "listlink",
        );
      })
      .join("") +
    "</div>"
  );
}
function item(i) {
  return link(
    "topic/" + i,
    `<span class="code ${state.done[i] ? "done" : ""}">${state.done[i] ? icon("check", 16) : code(i)}</span><span>${title(i)}</span>${icon("right", 15)}`,
    "listlink",
  );
}
function plan() {
  return (
    back() +
    `<h1>План на два дня</h1><p>Каждый день пройдите два раздела. Сначала решите пример без подсказок, затем откройте разбор. В конце дня проверьте себя по билету.</p><div class="grid">${[
      0, 1,
    ]
      .map(
        (j) =>
          `<div class="panel"><div class="tag">День 0${j + 1}</div><h2>${j ? "Величины и статистика" : "События и испытания"}</h2>${[
            0, 1, 2, 3,
          ]
            .map((k) => {
              let i = j * 12 + k * 3;
              return `<label class="tick"><input type="checkbox" onchange="state.plan[${i}]=this.checked;save()" ${state.plan[i] ? "checked" : ""}>Блок ${k + 1} · 45 минут</label>${[0, 1, 2].map((h) => item(i + h)).join("")}<br>`;
            })
            .join(
              "",
            )}${link("exam/" + (j + 5), "Проверить день " + (j + 1) + " →", "btn primary")}</div>`,
      )
      .join("")}</div>`
  );
}
function note(id) {
  return `<div class="panel"><div class="spread"><h3>Мои заметки</h3><small id="saved">В этом браузере</small></div><textarea placeholder="Что запомнить или повторить…" oninput="state.notes['${id}']=this.value;save();$('#saved').textContent='Сохранено'">${esc(state.notes[id] || "")}</textarea></div>`;
}
function examples(i) {
  return topics[i][1]
    .split(" ")
    .map((id, j) => {
      let [d, k] = id.split("."),
        b = books[d - 1],
        s = b.slides[k - 1],
        key = pad(d) + pad(k);
      return (
        '<details class="panel slide"><summary>' +
        (j ? "Разбор по материалам курса" : "Подробнее по лекции") +
        " · слайд " +
        k +
        "</summary>" +
        md(s) +
        (charts[key] ? '<img alt="График" src="' + charts[key] + '">' : "") +
        link("read/" + d + "/" + k, "Открыть с оригиналом ↗", "") +
        "</details>"
      );
    })
    .join("");
}
function topic(i) {
  let t = topics[i];
  state.last = i;
  current = bucket()[i] || randomTask(i);
  save();
  const [why, how, question, work, checkQ, answer] = lessons[i].map(inline);
  return (
    back() +
    `<div class="tag">${groups[Math.floor(i / 6)]}　/　${code(i)}</div><h1>${title(i)}</h1>
  <div class="jump">${["Теория", "График", "Пример", "Задачи"].map((name, k) => btn(name, `document.getElementById('${["theory", "lab", "worked", "drill"][k]}').scrollIntoView()`, "tiny")).join("")}</div>
  <div class="lesson">
   <article id="theory" class="panel prose"><div class="tag">Когда применять</div><p class="lead">${why}</p><h3>Как это работает</h3><p>${how}</p><div class="formula">${math(t[3], true)}</div><p class="notation">${inline(notation[i])}</p><p>${t[2]}</p><aside>${t[4]}</aside></article>
   ${labPanel(i)}
   <article id="worked" class="panel prose"><div class="tag">Разбор примера</div><p class="lead">${question}</p><h3>Решение</h3><p>${work}</p><div class="recall"><h3>Проверьте себя</h3><p>${checkQ}</p><details><summary>Сверить ответ</summary><p>${answer}</p></details></div></article>
   <div id="drill">${levelPicker("topic")}${exercise(current)}</div>
   <div class="stack support"><div class="panel"><h3>По материалам курса</h3>${refs(i)}<div class="spacer"></div>${btn(state.done[i] ? "✓ Умею · отменить" : "Отметить «Умею»", "toggle(" + i + ",this)", state.done[i] ? "done" : "wash")}</div>${note("topic/" + i)}</div>
   <div class="stack source">${examples(i)}</div>
  </div><section class="spread">${link(i ? "topic/" + (i - 1) : "home", "← Назад")}${link(i < 23 ? "topic/" + (i + 1) : "exam", i < 23 ? "Далее · " + title(i + 1) + " →" : "Пробный билет →", "btn primary")}</section>`
  );
}
function toggle(i, b) {
  state.done[i] = !state.done[i];
  save();
  b.className = state.done[i] ? "done" : "wash";
  b.textContent = state.done[i] ? "✓ Умею · отменить" : "Отметить «Умею»";
}
function number(v) {
  let a = v.trim().replaceAll(",", ".").replaceAll("−", "-").split("/");
  if (
    a.length > 2 ||
    !a.every((x) => /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(x.trim()))
  )
    return NaN;
  return +a[0] / (a.length === 2 ? +a[1] : 1);
}
function right(o) {
  let v = number(o.input || "");
  return Number.isFinite(v) && Math.abs(v - o.a) <= 0.000050001;
}
function feedback(o) {
  return right(o)
    ? '<span class="good">✓ Верно</span>'
    : !Number.isFinite(number(o.input || ""))
      ? '<span class="bad">Введите число или дробь с ненулевым знаменателем.</span>'
      : '<span class="bad">Пока не сходится. Проверьте вычисления.</span>';
}
function paper() {
  let pages = [2, 4, 6, 8, 10, 13];
  return (
    '<section><h2>Задачи из практик</h2><p class="muted">Выберите занятие и номер слайда для разбора по записям преподавателя.</p>' +
    pages
      .map((d) => {
        let b = books[d - 1];
        return (
          '<details class="panel entry"><summary>' +
          b.title +
          '</summary><div class="pills">' +
          b.slides
            .map((s, j) =>
              link("read/" + d + "/" + (j + 1), "Слайд " + (j + 1), ""),
            )
            .join("") +
          "</div></details>"
        );
      })
      .join("") +
    "</section>"
  );
}
function practice() {
  return `<h1>Тренировка</h1><p>Выберите тему или получите случайную задачу. Каждый пример можно решить заново с другими числами.</p>${levelPicker("practice")}<div class="actions">${btn("Случайная задача →", "surprise()", "primary")}${link("quiz", "Выбор метода")}</div><section class="grid">${groups
    .map(
      (g, j) =>
        `<div class="panel m${j}"><h3>${g}</h3>${topics
          .slice(6 * j, 6 * j + 6)
          .map((t, k) => item(6 * j + k))
          .join("")}</div>`,
    )
    .join("")}</section>${paper()}`;
}
function surprise() {
  let i = Math.floor(Math.random() * 24);
  randomTask(i);
  location.hash = "topic/" + i;
}
function quiz() {
  idx = Math.floor(Math.random() * 24);
  let a = [idx];
  while (a.length < 4) {
    let i = Math.floor(Math.random() * 24);
    if (!a.includes(i)) a.push(i);
  }
  return (
    link("practice", "← Тренировка", "crumb") +
    `<div class="narrow panel"><div class="tag">Выбор метода</div><h2>Какая формула подойдёт?</h2><p>${inline(task(idx, 8, state.advanced ? Math.floor(Math.random() * 2) : -1).q)}</p><div class="grid">${a
      .sort(() => Math.random() - 0.5)
      .map((i) => btn(math(topics[i][3], true), "pick(" + i + ",this)", "formula"))
      .join(
        "",
      )}</div><p id="why"></p>${btn("Следующий вопрос →", "render()")}</div>`
  );
}
function pick(i, b) {
  b.classList.add(i === idx ? "good" : "bad");
  $("#why").innerHTML =
    i === idx
      ? "Верно. " + topics[i][2] + " " + link("topic/" + i, "К теме", "")
      : "Эта формула относится к теме «" + title(i) + "». Попробуйте ещё раз.";
}

// Only replace unambiguous fractions. Preserve raw text in the slide archive.
function typeset(s) {
  const exact = {
    "m/n": String.raw`\frac{m}{n}`,
    "A_n^m/P_m": String.raw`\frac{A_n^m}{P_m}`,
    "P_n/P_{n-m}": String.raw`\frac{P_n}{P_{n-m}}`,
    "P_n/(P_mP_{n-m})": String.raw`\frac{P_n}{P_m P_{n-m}}`,
    "n!/(n-m)!": String.raw`\frac{n!}{(n-m)!}`,
    "n!/[m!(n-m)!]": String.raw`\frac{n!}{m!(n-m)!}`,
    "1/p": String.raw`\frac{1}{p}`,
    "q/p^2": String.raw`\frac{q}{p^2}`,
    "1/n": String.raw`\frac{1}{n}`,
    "n/(n-1)": String.raw`\frac{n}{n-1}`,
  };
  if(!s.includes('/')) return s;
  return s.split(/(=|\\approx\s*|\\le\s*|\\ge\s*)/).map(piece=>{
    const term=piece.trim();
    if(Object.hasOwn(exact,term))return piece.replace(term,exact[term]);
    return piece.replace(/(^|[+\-(\s])(\d+)\/(\d+)(?=$|[+\-)\s]|,(?!\d)|\\(?:cdot|times|approx)\b)/g,
      (_,before,a,b)=>before+'\\frac{'+a+'}{'+b+'}');
  }).join('');
}

