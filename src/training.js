function inline(s) {
  return s
    .split("$")
    .map((x, k) => (k % 2 ? math(x) : esc(x)))
    .join("");
}
function levelPicker(context) {
  const hi = state.advanced;
  return `<div class="levelbar"><div class="seg" role="group" aria-label="Сложность">${["Базовый", "Сложный"].map((s, i) => `<button class="${i ? "hard" : "base"}" aria-pressed="${hi === !!i}" onclick="level(${i})">${icon(i ? "hard" : "base", 15)}${s}</button>`).join("")}</div><small>${context === "topic" ? (hi ? "Два типа задач · 20 вариантов" : "10 вариантов") : context === "exam" ? (hi ? "Пять многошаговых задач в билете" : "Пять базовых задач в билете") : hi ? "48 типов задач · 480 вариантов" : "24 типа задач · 240 вариантов"}</small></div>`;
}
function level(i) {
  if (state.advanced === !!i) return;
  let y = scrollY;
  state.advanced = !!i;
  save();
  render();
  window.scrollTo(0, y);
}
function bucket() {
  return state.advanced ? state.hardTasks : state.tasks;
}
function results() {
  return state.advanced ? state.hardResults : state.results;
}
function task(i, n, variant = -1) {
  const [q, a, h, ...steps] = (variant < 0 ? topics[i][5] : hard[i][variant])(
    n,
  );
  return { i, n, variant, q, a, h, steps, input: "" };
}
function randomTask(i, kind) {
  const old = bucket()[i];
  let variant = state.advanced
    ? (kind ?? (old ? 1 - old.variant : Math.floor(Math.random() * 2)))
    : -1;
  let n = 6 + Math.floor(Math.random() * 10);
  if (old && n === old.n)
    n = 6 + ((n - 6 + 1 + Math.floor(Math.random() * 9)) % 10);
  if (variant >= 0) {
    let free = Array.from({ length: 10 }, (_, j) => 6 + j).filter(
      (k) =>
        !state.answers[seqId({ i, n: k, variant })]?.solved &&
        (old?.variant !== variant || old.n !== k),
    );
    if (free.length) n = free[Math.floor(Math.random() * free.length)];
  }
  bucket()[i] = fromHistory(i, n, variant);
  save();
  return bucket()[i];
}
function exercise(o, j = -1, open = false) {
  const drill = j < 0;
  return `<div class="panel exercise" id="e${j}"><div class="spread sectionhead"><span class="tag">${drill ? "Тренажёр" : "Задача " + (j + 1)}${drill && o.variant >= 0 ? " · " + (o.variant + 1) + "." + (o.n - 5) : ""}</span>${drill ? btn(icon("reset", 15) + "Другой пример", "fresh()", "tiny") : ""}</div>
 <div class="q">${inline(o.q)}</div>
 <form class="row" onsubmit="event.preventDefault();check(${j})"><input aria-label="Ответ" placeholder="Число или дробь" autocomplete="off" value="${esc(o.input || "")}" oninput="edit(${j},this.value)">${drill ? '<button class="primary">Проверить</button>' : ""}</form>
 <small>Можно ввести дробь или округлить до 4 знаков после запятой.</small>
 <div aria-live="polite" class="feedback">${drill && o.checked ? feedback(o) : ""}</div>
 ${drill ? `<details><summary>Подсказка</summary><div class="hint">${inline(o.h)}</div></details>${solution(o)}${o.variant >= 0 ? `${variantPanel(o, open)}<div class="row nextkind">${btn("Новые числа", "fresh(" + o.variant + ")", "tiny")}${btn("Задача другого типа →", "fresh()", "tiny")}</div>` : ""}` : ""}</div>`;
}
function solution(o) {
  let steps = o.variant < 0 ? [o.h, ...o.steps] : o.steps;
  return `<details class="solution"><summary>Пошаговое решение</summary><ol>${steps.map((s) => "<li>" + inline(s) + "</li>").join("")}</ol><b>Ответ ${Number.isInteger(o.a) ? "" : "≈ "}${fmt(o.a)}</b></details>`;
}
function fresh(kind) {
  current = randomTask(current.i, kind);
  $("#e-1").outerHTML = exercise(current);
  $("#e-1 input").focus({ preventScroll: true });
  $("#e-1").scrollIntoView({ block: "nearest" });
}
function edit(j, v) {
  if (j < 0) {
    current.input = v;
    current.checked = false;
    remember(current);
    $("#e-1 .feedback").innerHTML = "";
  } else ticket.list[j].input = v;
  save();
}
function check(j) {
  if (j < 0) {
    current.checked = true;
    remember(current);
    save();
    const picker = $(".variants");
    if (picker) picker.outerHTML = variantPanel(current, picker.open);
    $("#e-1 .feedback").innerHTML = feedback(current);
    return;
  }
  const el = $("#e" + (j + 1) + " input");
  if (el) el.focus();
  else $("#e" + j + " input").blur();
}
function exam(j) {
  const pool = results();
  const examTitle = (k) => (k < 4 ? "Билет 0" + (k + 1) : "День " + (k - 3));
  if (!j)
    return `<h1>Пробные билеты</h1><p>Учебные варианты по темам курса. В каждом пять задач. Решения откроются после сдачи, ответы сохраняются при переходе между разделами.</p>${levelPicker("exam")}
 <div class="grid papers">${sets
   .map((s, k) => {
     let r = pool[k + 1];
     return link(
       "exam/" + (k + 1),
       `<div class="spread"><span class="tag">${k < 4 ? "Смешанный вариант" : "По плану подготовки"}</span>${icon("exam", 24)}</div><h2>${examTitle(k)} →</h2><small>${r?.submitted ? "Результат " + r.list.filter(right).length + " / 5" : r ? "Продолжить · " + r.list.filter((o) => o.input.trim()).length + " из 5 заполнено" : "5 задач · около " + (state.advanced ? 50 : 25) + " минут"}</small>`,
       "card m" + (k % 4),
     );
   })
   .join("")}</div>`;
  ticket = pool[j] ??= {
    list: sets[j - 1].map((i, k) =>
      task(i, 6 + ((j * 3 + k * 7) % 10), state.advanced ? (j + k) % 2 : -1),
    ),
  };
  save();
  return (
    link("exam", "← Все билеты", "crumb") +
    `<div class="narrow stack"><h1>${examTitle(j - 1)}</h1>${levelPicker("exam")}
 ${ticket.submitted ? `<div class="panel spread"><span class="result">Результат · ${ticket.list.filter(right).length} из 5</span>${btn("Новый вариант", "again(" + j + ")")}</div>` : ""}
 ${ticket.list.map((o, k) => (ticket.submitted ? `<div class="panel"><div class="tag">Задача ${k + 1}</div><div class="q">${inline(o.q)}</div><p class="yourinput">Ваш ответ: ${esc(o.input || "—")} · <b class="${right(o) ? "good" : "bad"}">${right(o) ? "Верно" : "Правильный ответ " + fmt(o.a)}</b></p>${solution(o)}${link("topic/" + o.i, "Повторить · " + title(o.i), "")}</div>` : exercise(o, k))).join("")}
 ${ticket.submitted ? link("exam", "Вернуться к билетам") : btn("Завершить и проверить", "submitTicket()", "primary")}</div>`
  );
}
function again(j) {
  ticket.list = ticket.list.map((o) =>
    task(
      o.i,
      6 + ((o.n - 6 + 1 + Math.floor(Math.random() * 9)) % 10),
      o.variant < 0 ? -1 : 1 - o.variant,
    ),
  );
  ticket.submitted = false;
  save();
  render();
}
function initial() {
  return {
    answers: {},
    done: {},
    notes: {},
    plan: {},
    results: {},
    tasks: {},
    hardResults: {},
    hardTasks: {},
    last: 0,
    advanced: false,
  };
}
function hydrate(o) {
  if (!o || !o.notes || !o.done || !o.tasks || !o.plan || !o.results)
    throw Error("Недопустимый файл");
  const a = initial();
  a.advanced = !!o.advanced;
  for (let f of ["dark", "paused"]) if (typeof o[f] === "boolean") a[f] = o[f];
  if (Number.isInteger(o.last) && topics[o.last]) a.last = o.last;
  if (Number.isInteger(o.palette) && schemes[o.palette]) a.palette = o.palette;
  for (let [k, v] of Object.entries(o.notes)) {
    let [kind, i, n] = k.split("/");
    if (!(
      /^(topic\/\d+|read\/\d+\/\d+)$/.test(k) &&
      (kind === "topic" ? topics[i] : books[i - 1]?.slides[n - 1]) &&
      typeof v === "string"
    ))
      throw Error();
    a.notes[k] = v;
  }
  function rebuild(v, i, hi) {
    if (
      !Number.isInteger(v.n) ||
      v.n < 6 ||
      v.n > 15 ||
      v.i !== i ||
      (hi && ![0, 1].includes(v.variant))
    )
      throw Error();
    return {
      ...task(i, v.n, hi ? v.variant : -1),
      input: String(v.input ?? ""),
      checked: !!v.checked,
    };
  }
  for (let [id, z] of Object.entries(o.answers || {})) {
    if (!/^(?:[0-9]|1[0-9]|2[0-3]):(?:0|1|-1):(?:[6-9]|1[0-5])$/.test(id))
      continue;
    a.answers[id] = {
      input: String(z.input || ""),
      checked: !!z.checked,
      solved: !!z.solved,
    };
  }
  topics.forEach((_, i) => {
    a.done[i] = !!o.done[i];
    a.plan[i] = !!o.plan[i];
    if (o.tasks[i]) a.tasks[i] = rebuild(o.tasks[i], i, false);
    if (o.hardTasks?.[i]) a.hardTasks[i] = rebuild(o.hardTasks[i], i, true);
  });
  for (let bucket of ["results", "hardResults"])
    sets.forEach((indices, k) => {
      let r = o[bucket]?.[k + 1];
      if (!r) return;
      if (!Array.isArray(r.list) || r.list.length !== indices.length)
        throw Error();
      a[bucket][k + 1] = {
        list: r.list.map((v, j) =>
          rebuild(v, indices[j], bucket === "hardResults"),
        ),
        submitted: !!r.submitted,
      };
    });
  return a;
}
function restore(f) {
  if (!f) return;
  f.text().then((t) => {
    try {
      let a = hydrate(JSON.parse(t));
      if (confirm("Заменить текущий прогресс сохранённой копией?")) {
        state = a;
        save();
        theme();
        render();
      }
    } catch {
      alert("Не удалось прочитать файл прогресса.");
    }
  });
}
