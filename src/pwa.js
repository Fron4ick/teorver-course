(() => {
  if (
    !("serviceWorker" in navigator) ||
    !isSecureContext ||
    location.protocol === "file:"
  )
    return;
  let promptEvent,
    busy = false,
    ready = false,
    message = "Подготовка офлайн-версии…";
  const paths = Object.values(pics).map(
    (x) => new URL(x, location.href).pathname,
  );
  function update() {
    const slot = document.getElementById("offlineStatus");
    if (!slot) return;
    slot.textContent = message;
    const download = document.getElementById("downloadSlides");
    download.disabled = !ready || busy;
    download.hidden = message.startsWith("Все слайды");
    const installed = matchMedia("(display-mode: standalone)").matches;
    document.getElementById("installCourse").hidden = installed || !promptEvent;
    document.getElementById("installHelp").hidden = installed || !!promptEvent;
  }
  async function countSlides() {
    const cache = await caches.open("tv-slides-v1");
    const saved = new Set(
      (await cache.keys()).map((r) => new URL(r.url).pathname),
    );
    const pending = paths.filter((path) => !saved.has(path));
    message = pending.length
      ? "Курс доступен офлайн. Сохранено слайдов " +
        (paths.length - pending.length) +
        " из " +
        paths.length +
        "."
      : "Все слайды и курс доступны офлайн.";
    update();
    return pending;
  }
  window.refreshPwa = () => {
    update();
    if (ready && !busy) countSlides().catch(() => {});
  };
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    promptEvent = e;
    update();
  });
  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    update();
  });
  document.addEventListener("click", async (e) => {
    if (e.target.id === "installCourse" && promptEvent) {
      const event = promptEvent;
      promptEvent = null;
      await event.prompt();
      update();
    }
    if (e.target.id !== "downloadSlides" || busy || !ready) return;
    busy = true;
    update();
    try {
      const pending = await countSlides();
      let done = paths.length - pending.length,
        failed = false;
      await Promise.all(
        Array.from({ length: 5 }, async () => {
          while (pending.length && !failed) {
            try {
              const response = await fetch(pending.pop());
              if (
                !response.ok ||
                !response.headers.get("content-type")?.includes("image/webp")
              )
                throw Error();
              await response.arrayBuffer();
              message =
                "Загружено " +
                ++done +
                " из " +
                paths.length +
                ". Оставьте приложение открытым.";
              update();
            } catch {
              failed = true;
            }
          }
        }),
      );
      if ((await countSlides()).length) throw Error();
    } catch {
      message =
        "Загрузка прервалась. Проверьте сеть и свободное место. Нажмите ещё раз, чтобы продолжить.";
    } finally {
      busy = false;
      update();
    }
  });
  document.addEventListener(
    "error",
    (e) => {
      if (e.target.matches?.("img.full"))
        e.target.alt =
          "Подключитесь к сети, чтобы загрузить этот слайд впервые.";
    },
    true,
  );
  update();
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then(() => navigator.serviceWorker.ready)
    .then(async () => {
      if (!navigator.serviceWorker.controller)
        await new Promise((resolve) =>
          navigator.serviceWorker.addEventListener(
            "controllerchange",
            resolve,
            { once: true },
          ),
        );
      ready = true;
      await countSlides();
    })
    .catch(() => {
      message = "Офлайн-хранилище недоступно в этом браузере.";
      update();
    });
})();
