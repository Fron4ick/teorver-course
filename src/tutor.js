(() => {
  const panel = document.createElement("dialog");
  panel.className = "tutor";
  panel.setAttribute("aria-label", "Ассистент курса");
  panel.innerHTML = `<div class="spread"><div><div class="tag">ТеорВер</div><h2>Ассистент курса</h2></div><button id="tClose" aria-label="Закрыть">×</button></div>
<div class="tRow"><select id="engine" aria-label="Источник ответа"><option value="book">По материалам</option><option value="pc">Модель на ПК</option><option value="cloud">Облачный API</option></select>
<select id="tMode" aria-label="Стиль"><option>Простыми словами</option><option>Как на лекции</option><option>Строго</option><option>К экзамену</option></select></div>
<div id="connect" hidden><small id="tNote"></small><input type="password" id="tKey" autocomplete="off" placeholder="Код доступа к помощнику"></div>
<div id="chat" aria-live="polite"></div><div id="actions"></div>
<form id="ask"><input id="question" autocomplete="off" maxlength="900" aria-label="Вопрос" placeholder="Спросите по теме…" required><button class="primary" aria-label="Отправить">↑</button></form>
<small id="tPrivacy">Ответы из конспекта · без запросов к ИИ</small>`;
  document.body.append(panel);
  const el = (id) => panel.querySelector("#" + id),
    chat = el("chat"),
    engine = el("engine"),
    question = el("question");
  let page,
    seq = 0,
    lastTopic;
  const words = (s) =>
    s
      .toLowerCase()
      .replaceAll("ё", "е")
      .match(/[а-яa-z0-9]+/g) || [];
  let prior = "";
  const clean = (s) =>
    s
      .replace(/\\\((.*?)\\\)/gs, (_, v) => "$" + v + "$")
      .replace(/\\\[(.*?)\\\]/gs, (_, v) => "$" + v + "$")
      .replaceAll("$$", "$");
  const stems = (s) => [
    ...new Set(
      words(s)
        .filter(
          (w) =>
            w.length >= 3 &&
            ![
              "как",
              "чем",
              "что",
              "почему",
              "для",
              "при",
              "это",
              "дай",
              "про",
              "или",
              "объясни",
              "пример",
              "формулу",
              "задачу",
              "такое",
              "зачем",
              "покажи",
              "подскажи",
              "метод",
            ].includes(w),
        )
        .map((w) => w.slice(0, 5)),
    ),
  ];
  const data = topics.map((t, i) => [
    t[0],
    methodGoals[i],
    t[2],
    notation[i],
    ...lessons[i],
  ]);
  const pages = books.flatMap((b, d) =>
    b.slides.map((body, j) => ({
      body,
      route: "read/" + (d + 1) + "/" + (j + 1),
      name: b.title + " · " + (j + 1),
    })),
  );
  const match = (s, keys) => {
    const a = words(s);
    return keys.reduce((n, k) => n + Number(a.some((w) => w.startsWith(k))), 0);
  };
  function append(html, kind = "") {
    const e = document.createElement("div");
    e.className = "turn " + kind;
    e.innerHTML = html;
    chat.append(e);
    chat.scrollTop = chat.scrollHeight;
    return e;
  }
  function active() {
    return tab === "topic" ? Number(location.hash.split("/")[1]) : null;
  }
  function open() {
    const id = location.hash + (tab === "topic" ? current.q : "");
    if (page !== id) {
      seq++;
      page = id;
      lastTopic = active();
      prior = "";
      chat.replaceChildren();
      const place =
        lastTopic !== null
          ? title(lastTopic)
          : tab === "read"
            ? "Текущий слайд"
            : "Весь курс";
      append(
        "<b>" +
          esc(place) +
          "</b><p>Могу найти формулу, объяснить метод или показать пример.</p>",
      );
      el("actions").innerHTML = (
        lastTopic !== null
          ? [
              "Объясни метод",
              "Формула",
              "Пример",
              "Подсказка",
              "Проверь ответ",
              "Разбор задачи",
              "Что повторить?",
              "Ещё задача",
            ]
          : tab === "read"
            ? ["Разбери слайд", "Объясни метод"]
            : ["Формула Байеса", "Пример Бернулли", "Дисперсия"]
      )
        .map((s) => '<button type="button">' + s + "</button>")
        .join("");
    }
    panel.showModal();
    if (innerWidth > 700) question.focus();
  }
  window.mountTutor = () => {
    const btn = document.createElement("button");
    btn.className = "tOpen";
    btn.textContent = "✦ Ассистент";
    btn.onclick = open;
    const host =
      app.querySelector(".intro .actions") || app.querySelector(".jump");
    if (host?.matches(".actions")) host.append(btn);
    else if (host) host.after(btn);
    else app.prepend(btn);
  };
  window.mountTutor();
  panel.addEventListener("click", (e) => {
    if (e.target.closest("a")) panel.close();
  });
  el("tClose").onclick = () => panel.close();
  engine.onchange = () => {
    prior = "";
    seq++;
    el("connect").hidden = engine.value === "book";
    el("tKey").value = "";
    el("tNote").textContent =
      engine.value === "cloud"
        ? "Требуется настройка владельцем. В облако уйдут вопрос и учебный контекст. Не вводите API-ключ."
        : "Запустите локальный помощник на этом ПК и вставьте код из его окна.";
    el("tPrivacy").textContent =
      engine.value === "book"
        ? "Ответы из конспекта · без запросов к ИИ"
        : "Код хранится только до закрытия страницы. Проверяйте ответы ИИ.";
  };
  function choose(q) {
    const keys = stems(q);
    const scores = data
      .map((a, i) => ({
        i,
        score:
          match(a[0], keys) * 6 +
          match(a[1], keys) * 2 +
          match(a.slice(2).join(" "), keys),
      }))
      .sort((a, b) => b.score - a.score);
    let i = scores[0].score >= 5 ? scores[0].i : lastTopic;
    const slide =
      tab === "read"
        ? pages.find((s) => s.route === location.hash.slice(1))
        : null;
    if (slide && i === null)
      i = topics.findIndex((t) =>
        t[1].split(" ").includes(location.hash.slice(6).replace("/", ".")),
      );
    if (i === -1) i = null;
    const hit = keys.length
      ? pages
          .map((p) => ({ p, n: match(p.body, keys) }))
          .sort((a, b) => b.n - a.n)[0]
      : null;
    const source =
      slide ||
      (i === null && hit?.n >= Math.max(1, Math.ceil(keys.length * 0.6))
        ? hit.p
        : null);
    return { i, source };
  }
  async function ask(q) {
    q = q.trim();
    if (!q) return;
    const id = ++seq;
    question.value = "";
    append(esc(q), "user");
    const mode = el("tMode").value;
    if (active() !== null && q === "Ещё задача") {
      panel.close();
      fresh();
      return;
    }
    if (q === "Что повторить?") {
      const stats = topics
        .map((t, i) => {
          const list = Object.entries(state.answers || {}).filter(
            ([id, o]) =>
              id.split(":")[0] === String(i) && (o.checked || o.solved),
          );
          const unresolved = list.filter(([, a]) => !a.solved).length;
          return { i, n: list.length, unresolved };
        })
        .filter((s) => s.n)
        .sort((a, b) => b.unresolved - a.unresolved);
      return append(
        stats.length
          ? "Проверенные варианты в этом браузере" +
              stats
                .slice(0, 4)
                .map(
                  (s) =>
                    "<p>" +
                    link("topic/" + s.i, esc(title(s.i)), "") +
                    " · решено " +
                    (s.n - s.unresolved) +
                    " из " +
                    s.n +
                    "</p>",
                )
                .join("")
          : "Сначала проверьте ответ в тренажёре. Здесь появятся темы с нерешёнными вариантами.",
      );
    }
    let { i, source } = choose(q);
    const task =
      active() !== null &&
      /задач|подсказ|ответ|решени|провер/i.test(q.toLowerCase());
    if (task) {
      i = active();
      source = null;
    }
    const t = topics[i],
      l = lessons[i],
      links = [];
    if (t) {
      lastTopic = i;
      links.push(link("topic/" + i, esc(t[0]), ""));
      for (const r of t[1].split(" ").slice(0, 2))
        links.push(link("read/" + r.replace(".", "/"), "Слайд " + r, ""));
    }
    if (source) links.push(link(source.route, esc(source.name), ""));
    const foot = '<div class="tSources">' + links.join("") + "</div>";
    const formula = t
      ? '<div class="formula">' + math(t[3], true) + "</div>"
      : "";
    let plain = "",
      html = "";
    if (task) {
      const ans =
        q
          .match(/(?:ответ|проверь)\s*[=:]?\s*([+\d.,−-][\d.,/ −-]*)/iu)?.[1]
          ?.trim() || current.input;
      if (/провер|мой ответ/iu.test(q)) {
        return append(
          ans
            ? feedback({ ...current, input: ans }) +
                "<p>" +
                inline(current.h) +
                "</p>" +
                foot
            : "Введите число в задаче или напишите «Проверь ответ 1/2».",
        );
      }
      if (/подсказ/iu.test(q)) plain = current.h;
      else {
        const { general, def, result } = formulaSolution(current);
        const lines = [general, def, result].filter(Boolean);
        plain = lines.map((x) => "$" + x + "$").join("\n");
        if (engine.value === "book")
          return append(
            lines
              .map((x) => '<div class="formula">' + math(x, true) + "</div>")
              .join("") + foot,
          );
      }
    } else if (source && (!t || /слайд/iu.test(q)))
      html = '<article class="slide">' + md(source.body) + "</article>";
    else if (t) {
      if (/пример/iu.test(q)) plain = l[2] + "\n" + l[3];
      else if (/формул|обознач/iu.test(q)) {
        html = formula;
        plain = notation[i];
      } else if (/ошиб/iu.test(q)) plain = t[4];
      else if (mode === "К экзамену") {
        html = formula;
        plain = t[2] + "\n" + t[4];
      } else if (mode === "Простыми словами") plain = l[0] + "\n" + l[1];
      else {
        html = formula;
        plain = [t[2], notation[i], l[1], t[4]].join("\n");
      }
    }
    if (engine.value === "book") {
      return append(
        (html + inline(plain) ||
          "Уточните тему, например «условная вероятность». Для свободного диалога подключите модель.") +
          foot,
      );
    }
    if (!el("tKey").value.trim())
      return append("Введите код подключения или выберите «По материалам».");
    const pending = append("Готовлю ответ…");
    const context = [
      prior,
      t ? [t[0], t[2], t[3], notation[i], ...l.slice(0, 4)].join("\n") : "",
      task ? current.q + "\n" + plain : "",
      source?.body || "",
    ]
      .join("\n")
      .slice(0, 3200);
    try {
      const r = await fetch(
        engine.value === "pc" ? "http://127.0.0.1:18482/ask" : "/api/ask",
        {
          method: "POST",
          redirect: "error",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + el("tKey").value.trim(),
          },
          body: JSON.stringify({ question: q, topic: i, context, mode }),
          signal: AbortSignal.timeout(120000),
        },
      );
      const result = await r.json();
      if (!r.ok || !result.answer)
        throw Error(result.error || "Проверьте код и локальный сервер.");
      if (seq === id)
        prior =
          "Предыдущий вопрос и ответ (кратко) " +
          q.slice(0, 200) +
          " / " +
          result.answer.slice(0, 460);
      if (seq === id)
        append(
          "<small>Ответ модели · материалы для сверки ниже</small><p>" +
            clean(result.answer)
              .replace(/^---+\s*$/gm, "")
              .split(/(\*\*[\s\S]+?\*\*)/g)
              .map((part, k) =>
                k % 2
                  ? "<strong>" + inline(part.slice(2, -2)) + "</strong>"
                  : inline(part),
              )
              .join("") +
            "</p>" +
            foot,
        );
    } catch (e) {
      if (seq === id)
        append(
          "Модель недоступна. " +
            esc(e.message) +
            " Выберите «По материалам» для работы без сети.",
        );
    } finally {
      pending.remove();
    }
  }
  el("ask").onsubmit = (e) => {
    e.preventDefault();
    ask(question.value);
  };
  el("actions").onclick = (e) => {
    if (e.target.matches("button")) ask(e.target.textContent);
  };
})();
