function seqId(o) {
  return o.i + ":" + o.variant + ":" + o.n;
}
function remember(o) {
  state.answers[seqId(o)] = {
    input: o.input,
    checked: o.checked,
    solved: (right(o) && o.checked) || !!state.answers[seqId(o)]?.solved,
  };
}
function fromHistory(i, n, variant) {
  const o = task(i, n, variant);
  const draft = state.answers[seqId(o)];
  if (draft) {
    o.input = draft.input;
    o.checked = draft.checked;
  }
  return o;
}
function variantPanel(o, open = false) {
  const active = o.variant * 10 + o.n - 6,
    counts = Array.from(
      { length: 20 },
      (_, k) =>
        !!state.answers[
          seqId({ i: o.i, variant: Math.floor(k / 10), n: (k % 10) + 6 })
        ]?.solved,
    );
  return `<details class="variants" ${open ? "open" : ""}><summary>Все варианты <small>Решено ${counts.filter(Boolean).length} из 20</small></summary>
 ${[0, 1].map((j) => `<div class="varline"><small>Тип ${j + 1}</small><div class="numbers">${Array.from({ length: 10 }, (_, k) => `<button type="button" class="${counts[10 * j + k] ? "passed" : ""}" aria-pressed="${10 * j + k === active}" title="Тип ${j + 1}, вариант ${k + 1}${counts[10 * j + k] ? ", решён" : ""}" onclick="goVariant(${j},${k + 6})">${k + 1}</button>`).join("")}</div></div>`).join("")}</details>`;
}
function goVariant(variant, n) {
  const i = current.i;
  current = state.hardTasks[i] = fromHistory(i, n, variant);
  save();
  $("#e-1").outerHTML = exercise(current, -1, true);
  $("#e-1 .numbers button[aria-pressed=true]").focus({ preventScroll: true });
}
