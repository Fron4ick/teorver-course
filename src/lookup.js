(() => {
  const { h, render, Component } = preact;
  const dialog = document.createElement("dialog");
  dialog.className = "lookup";
  dialog.setAttribute("aria-label", "Поиск по курсу");
  document.body.append(dialog);
  const trigger = document.createElement("button");
  trigger.setAttribute("aria-label", "Поиск по курсу");
  trigger.title = "Поиск по курсу · Ctrl K";
  trigger.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>';
  $(".tools").prepend(trigger);
  const clean = (s) =>
    s.toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ");
  const index = [];
  function add(route, name, tag, body, target) {
    const content = body.replace(/[$*#\\{}]/g, "").replace(/\s+/g, " ");
    index.push({
      route,
      name,
      tag,
      content,
      target,
      text: clean(name + " " + content),
    });
  }
  topics.forEach((t, i) => {
    add(
      "topic/" + i,
      t[0],
      code(i) + " · Теория",
      [t[2], notation[i], ...lessons[i].slice(0, 2)].join(" "),
      "theory",
    );
    add(
      "topic/" + i,
      t[0],
      code(i) + " · Пример",
      lessons[i].slice(2).join(" "),
      "worked",
    );
    add(
      "topic/" + i,
      t[0],
      code(i) + " · График",
      experiments[i][0] + " " + experiments[i][5],
      "lab",
    );
  });
  books.forEach((b, j) =>
    b.slides.forEach((s, k) =>
      add("read/" + (j + 1) + "/" + (k + 1), b.title, "Слайд " + (k + 1), s),
    ),
  );
  class Search extends Component {
    state = { q: "", limit: 10 };
    render(_, { q, limit }) {
      const words = clean(q.trim()).split(" ");
      const hits = index
        .filter((e) => words.every((w) => e.text.includes(w)))
        .sort(
          (a, b) =>
            Number(clean(b.name).includes(words[0])) -
            Number(clean(a.name).includes(words[0])),
        );
      return h(
        "div",
        {},
        h(
          "form",
          {
            method: "dialog",
            onSubmit: (e) => {
              e.preventDefault();
              dialog.querySelector("a")?.click();
            },
          },
          h("input", {
            type: "search",
            placeholder: "Найти тему, пример или слайд",
            "aria-label": "Поиск",
            value: q,
            onInput: (e) => {
              this.setState({ q: e.target.value, limit: 10 });
              dialog.querySelector("section").scrollTop = 0;
            },
          }),
          h(
            "button",
            {
              type: "button",
              "aria-label": "Закрыть",
              onClick: () => dialog.close(),
            },
            "×",
          ),
        ),
        h(
          "small",
          { "aria-live": "polite" },
          q.trim()
            ? "Найдено · " + hits.length
            : "24 темы  /  24 эксперимента  /  467 слайдов",
        ),
        h(
          "section",
          {},
          !hits.length &&
            h("p", {}, "Попробуйте часть слова, например «дисперс»."),
          hits.slice(0, limit).map((e) => {
            const offset = Math.max(0, clean(e.content).indexOf(words[0]) - 34);
            return h(
              "a",
              {
                href: "#" + e.route,
                onClick: (ev) => {
                  ev.preventDefault();
                  dialog.close();
                  const scroll = () =>
                    document.getElementById(e.target)?.scrollIntoView();
                  if (location.hash === "#" + e.route) scroll();
                  else {
                    window.addEventListener("hashchange", scroll, {
                      once: true,
                    });
                    location.hash = e.route;
                  }
                },
              },
              h("span", { class: "tag" }, e.tag),
              h("b", {}, e.name),
              h(
                "small",
                {},
                (offset ? "…" : "") +
                  e.content.slice(offset, offset + 120) +
                  (e.content.length > offset + 120 ? "…" : ""),
              ),
            );
          }),
          hits.length > limit &&
            h(
              "button",
              { onClick: () => this.setState({ limit: limit + 15 }) },
              "Показать ещё",
            ),
        ),
      );
    }
  }
  trigger.onclick = () => {
    render(h(Search), dialog);
    dialog.showModal();
    dialog.querySelector("input").select();
  };
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
      e.preventDefault();
      trigger.click();
    }
  });
})();
