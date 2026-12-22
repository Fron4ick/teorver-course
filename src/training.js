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
// Each entry gives the symbolic identity and the same calculation for this task.
function formulaPair({ i, n, variant }) {
  const f = (x) => fmt(x).replace(",", "{,}"),
    T = String.raw;
  const z = 1 + (n % 3),
    h = 2 * n * n;
  if (variant < 0) {
    const value = [
      T`C_{${n}}^3=\frac{${n}\cdot ${n - 1}\cdot ${n - 2}}{3!}`,
      T`P(A)=\frac{${n}}{${n}+5}`,
      T`P(A\cup B)=\frac{${n}+12-4}{30}`,
      T`P(A\mid B)=\frac{3/30}{${n}/30}`,
      T`P(A)=1-\frac{(60-${n})^2}{60^2}`,
      T`P(H_1\mid A)=\frac{0{,}5\cdot ${f(n / 100)}}{0{,}5\cdot ${f(n / 100)}+0{,}5\cdot0{,}2}`,
      T`P(X\ge1)=1-(1-0{,}2)^{${n}}`,
      T`P_{${n}}(2)=C_{${n}}^2\left(\frac12\right)^2\left(\frac12\right)^{${n - 2}}`,
      T`m_0\in[${f(n - 0.5)};${f(n + 0.5)}]\cap\mathbb Z`,
      T`P(X=0)\approx e^{-${100 * n}\cdot0{,}002}`,
      T`P_{${2 * h}}(${h})\approx\frac{1}{${n}}\varphi\!\left(\frac{${h}-${h}}{${n}}\right)`,
      T`\Phi\!\left(\frac{${h + z * n}-${h}}{${n}}\right)-\Phi\!\left(\frac{${h - z * n}-${h}}{${n}}\right)=2\Phi(${z})`,
      T`M[X]=0\cdot0{,}5+${n}\cdot0{,}3+20\cdot0{,}2`,
      T`D[X]=\frac{${n}^2}{2}-\left(\frac{${n}}2\right)^2`,
      T`F(4)=P(X<4)=\frac{3}{${n}}`,
      T`c=\left(\int_0^{${n}}x\,dx\right)^{-1}=\frac{2}{${n}^2}`,
      T`Z=\frac{${2 * n}-${n}}{\sqrt9}`,
      T`r=\frac{${n}-2\cdot3}{2\cdot5}`,
      T`\bar x=\frac{2\cdot ${n}+8\cdot3}{${n}+3}`,
      T`S^2=\frac{${n}}{${n}-1}\cdot4`,
      T`U=20+1{,}96\cdot\frac{5}{\sqrt{${n * n}}}`,
      T`\chi^2=\frac{(${50 - n}-50)^2}{50}+\frac{(${50 + n}-50)^2}{50}`,
      T`a=0{,}6\cdot\frac{${n}}{3}`,
      T`t=0{,}6\sqrt{\frac{${n * n + 2}-2}{1-0{,}6^2}}`,
    ][i];
    const special = {
      4: T`P=1-\frac{(T-t)^2}{T^2}`,
      9: T`P(X=0)\approx e^{-np}`,
      11: T`P(a\le X\le b)\approx\Phi\left(\frac{b-np}{\sqrt{npq}}\right)-\Phi\left(\frac{a-np}{\sqrt{npq}}\right)`,
      15: T`\int_a^b c\,x\,dx=1\quad\Longrightarrow\quad c=\frac{2}{b^2-a^2}`,
      20: T`U=\bar x+z\frac{\sigma}{\sqrt n}`,
      22: T`a=r\frac{\sigma_Y}{\sigma_X}`,
    };
    return [special[i] || topics[i][3], value];
  }
  const d = n - 1,
    N = n + 16,
    m = n + 36,
    r = -n / 20,
    t = [
      2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145,
      2.131,
    ][n - 6 + variant];
  if (variant === 0) {
    const L = 120 + 41 * n,
      F = (k) => Math.floor(L / k),
      D = n - 4,
      g = 144 - D * D,
      A = n + 2,
      B = 2 * n - 3,
      J = 2 * n + 22,
      x = 6 * n + 64,
      y = 20 * J,
      xx = 26 * n + 222,
      xy = 10 * n + 110 + 3 * 270 + 5 * (60 + 30 * n),
      p = (103 - n) / 200;
    const chi = (o, e) =>
      o.map((v, j) => T`\frac{(${v}-${f(e[j])})^2}{${f(e[j])}}`).join("+");
    return [
      [
        T`(C_n^2-1)C_6^3+(C_n^3-(n-2))C_6^2`,
        T`(C_{${n}}^2-1)20+(C_{${n}}^3-${n - 2})15`,
      ],
      [
        T`P=\frac{n C_{n-1}^3\,2^3}{C_{2n}^5}`,
        T`\frac{${n}\cdot C_{${n - 1}}^3\cdot 8}{C_{${2 * n}}^5}`,
      ],
      [
        T`P=\frac{S_1-2S_2+3S_3}{N}`,
        T`\frac{${F(4) + F(5) + F(6)}-2\cdot ${F(20) + F(12) + F(30)}+3\cdot ${F(60)}}{${L}}`,
      ],
      [
        T`P=\frac{C_n^2\cdot6\cdot4}{C_{n+10}^4-C_{n+4}^4-C_{n+6}^4+C_n^4}`,
        T`\frac{${24 * C(n, 2)}}{${C(n + 10, 4)}-${C(n + 4, 4)}-${C(n + 6, 4)}+${C(n, 4)}}`,
      ],
      [
        T`P=\frac1{24^2}\int_{x_1}^{x_2}\left(24-x-\frac{c}{x}\right)dx`,
        T`\frac{${24 * D}-${g}\ln(${12 + D}/${12 - D})}{576}`,
      ],
      [
        topics[5][3],
        T`\frac{${5 * n}\cdot20}{10\cdot20+${5 * n}\cdot20+${C(n, 2)}\cdot18}`,
      ],
      [
        T`k_{\min}=\left\lceil\frac{\ln(1-\gamma)}{\ln((1-p_1)(1-p_2))}\right\rceil`,
        T`\left\lceil\frac{\ln(0{,}0001)}{\ln(${f((1 - n / 100) * 0.97)})}\right\rceil`,
      ],
      [
        T`P=\frac{\sum_{k=2}^3 C_{n+1-k}^k p^k q^{n-k}}{1-q^n}`,
        T`\frac{C_{${n - 1}}^2\,0{,}25^2\,0{,}75^{${n - 2}}+C_{${n - 2}}^3\,0{,}25^3\,0{,}75^{${n - 3}}}{1-0{,}75^{${n}}}`,
      ],
      [
        T`m=\left\lfloor(N+1)\frac{m_{\rm max}}{n+1}\right\rfloor`,
        T`\left\lfloor41\cdot\frac{${n + 1}}{27}\right\rfloor`,
      ],
      [
        T`P=\frac{3\lambda_1^2\lambda_2}{(\lambda_1+\lambda_2)^3}`,
        T`\frac{3\cdot ${f(n / 10)}^2\cdot3}{(${f(n / 10)}+3)^3}`,
      ],
      [
        T`P=\frac{p_A L_A(m)}{p_A L_A(m)+p_B L_B(m)}`,
        T`\frac{0{,}4L_A(${m})}{0{,}4L_A(${m})+0{,}6L_B(${m})}`,
        T`L_A(k)=\frac{\varphi((k-40)/\sqrt{24})}{\sqrt{24}},\quad L_B(k)=\frac{\varphi((k-50)/5)}5`,
      ],
      [
        T`P\approx\frac{\Phi(z_b)-\Phi(z_c)}{\Phi(z_b)-\Phi(z_a)}`,
        T`\frac{\Phi(${f(1 + n / 10)})-\Phi(0{,}5)}{\Phi(${f(1 + n / 10)})-\Phi(-2)}`,
      ],
      [
        T`M[Y]=5\sum_{k=1}^4\frac{C_n^k}{C_{n+3}^k}+12\frac{C_n^4}{C_{n+3}^4}-8`,
        T`5\sum_{k=1}^4\frac{C_{${n}}^k}{C_{${n + 3}}^k}+12\frac{C_{${n}}^4}{C_{${n + 3}}^4}-8`,
      ],
      [
        T`\sigma_Y=5\sqrt{4p(1-p)\frac{N-4}{N-1}}`,
        T`5\sqrt{4\cdot\frac{${n}}{${n + 5}}\cdot\frac5{${n + 5}}\cdot\frac{${n + 1}}{${n + 4}}}`,
      ],
      [
        T`F(4)=\frac{d+2\sum_{k=1}^3(d-k)}{d^2}`,
        T`\frac{${d}+2(${d - 1}+${d - 2}+${d - 3})}{${d}^2}`,
      ],
      [
        T`u=b-\sqrt{(1-p)b(b-a)}`,
        T`${n}-\sqrt{0{,}25\cdot ${n}\cdot ${n - 2}}`,
      ],
      [
        T`P=\frac{\Phi(z_b)-\Phi(z_a)}{1/2-\Phi(z_a)}`,
        T`\frac{\Phi(${f(n / 10)})+0{,}341345}{0{,}841345}`,
      ],
      [
        topics[17][3],
        T`\frac{${n - 2}\cdot ${N}-${n + 6}\cdot ${n - 4}}{\sqrt{${n + 6}\cdot10\cdot(${n + 10}\cdot ${N}-${n - 4}^2)}}`,
      ],
      [
        T`\bar x'=\frac{N\bar x-12-2n_{14}}{N-2}`,
        T`\frac{${12 * (6 * n + 16)}-12-2\cdot ${(12 * (6 * n + 16) - 6 * n - 110 - 10 * (5 * n + 11)) / 4}}{${6 * n + 14}}`,
      ],
      [
        T`S^2=\frac{(a-1)S_1^2+(b-1)S_2^2+\frac{ab}{a+b}(\bar x_1-\bar x_2)^2}{a+b-1}`,
        T`\frac{${A - 1}\cdot9+${B - 1}\cdot16+\frac{${A * B}}{${A + B}}\cdot36}{${A + B - 1}}`,
      ],
      [
        T`L=\bar x-t\sqrt{\frac{S^2}{n}}`,
        T`${20 + n}-${f(t)}\sqrt{\frac{${25 + 2 * n}}{${n}}}`,
      ],
      [
        topics[21][3],
        chi(
          [14 + n, 69 - n, 17],
          [100 * (1 - p) ** 2, 200 * p * (1 - p), 100 * p * p],
        ),
      ],
      [
        T`\hat y=\bar y+\frac{N\sum xy-\sum x\sum y}{N\sum x^2-(\sum x)^2}(x_0-\bar x)`,
        T`20+\frac{${J * xy - x * y}}{${J * xx - x * x}}\left(4{,}5-\frac{${x}}{${J}}\right)`,
      ],
      [topics[23][3], T`${f(r)}\sqrt{\frac{18}{1-${f(-r)}^2}}`],
    ][i];
  }

  const c = n - 10,
    b = 3 * n + 6,
    q = 1 - n / 50,
    one =
      n * 0.15 * 0.85 ** (n - 1) * 0.75 ** 5 + 5 * 0.25 * 0.75 ** 4 * 0.85 ** n;
  const weights = [2, 5, 3].map(
    (w, k) => w * [n, 20, 36][k] * (100 - [n, 20, 36][k]) ** 2,
  );
  const [u, v, w] = weights;
  return [
    [T`C_{N-4}^4+C_{N-5}^3`, T`C_{${n + 1}}^4+C_{${n}}^3`],
    [T`P=\frac{2(N-5)}{C_N^3}`, T`\frac{2\cdot ${n - 2}}{C_{${n + 3}}^3}`],
    [
      T`P=p_Ap_B+p_Bp_C+p_Cp_D-p_Ap_Bp_C-p_Bp_Cp_D`,
      T`${f(0.8 * (0.6 + n / 100))}+${f(0.9 * (0.6 + n / 100))}+0{,}63-${f(0.72 * (0.6 + n / 100))}-${f(0.63 * (0.6 + n / 100))}`,
    ],
    [
      T`P=\frac{2(n-1)}{n(n+1)/2-\lceil n/2\rceil}`,
      T`\frac{2\cdot ${d}}{${(n * (n + 1)) / 2}-${Math.ceil(n / 2)}}`,
    ],
    [
      T`P=\frac{(L-3a)^2-3(L/2-2a)^2}{L^2}`,
      T`\frac{${60 - 3 * n}^2-3\cdot ${30 - 2 * n}^2}{60^2}`,
    ],
    [
      T`P=\frac{\sum_i w_i p_i}{\sum_i w_i},\quad w_i=P(H_i)p_i(1-p_i)^2`,
      T`\frac{${u}\cdot ${n}+${v}\cdot20+${w}\cdot36}{100\cdot ${u + v + w}}`,
    ],
    [
      T`P=\frac{(1-a)(1-b)}{1-ab-P(X+Y=1)}`,
      T`\frac{(1-0{,}85^{${n}})(1-0{,}75^5)}{1-0{,}85^{${n}}\cdot0{,}75^5-${f(one)}}`,
      T`a=P(X=0),\quad b=P(Y=0)`,
    ],
    [
      T`P=\frac{B_{n,p}(2)B_{m,r}(2)}{\sum_{k=0}^4 B_{n,p}(k)B_{m,r}(4-k)}`,
      T`\frac{B_{${n};0{,}3}(2)B_{6;0{,}6}(2)}{\sum_{k=0}^4 B_{${n};0{,}3}(k)B_{6;0{,}6}(4-k)}`,
      T`B_{n,p}(k)=C_n^kp^k(1-p)^{n-k}`,
    ],
    [
      T`\Delta N=\lfloor m/p\rfloor-N_0`,
      T`\left\lfloor\frac{${n}}{0{,}4}\right\rfloor-8`,
    ],
    [
      T`P=3(\lambda e^{-\lambda})^2[1-(1+\lambda)e^{-\lambda}]`,
      T`3(${f(0.2 * n)}e^{-${f(0.2 * n)}})^2(1-${f(1 + 0.2 * n)}e^{-${f(0.2 * n)}})`,
    ],
    [
      T`P\approx u(a)v(b)+u(b)v(a)`,
      T`u(${n + 41})v(${n + 47})+u(${n + 47})v(${n + 41})`,
      T`u(k)=\frac{\varphi((k-50)/5)}5,\quad v(k)=\frac{\varphi((k-60)/\sqrt{24})}{\sqrt{24}}`,
    ],
    [
      T`N_{\min}=\left\lceil\left(\frac{z\sqrt{pq}+\sqrt{z^2pq+4pk}}{2p}\right)^2\right\rceil`,
      T`\left\lceil\left(\frac{0{,}7896+\sqrt{0{,}7896^2+2{,}56\cdot ${100 + 5 * n}}}{1{,}28}\right)^2\right\rceil`,
    ],
    [
      T`M[Y]=\frac{2\sum_{k=1}^{n-1}k(n-k)-4n}{n^2}`,
      T`\frac{${n}^2-1}{3\cdot ${n}}-\frac4{${n}}`,
    ],
    [
      T`D[X]=\frac{v_1+v_2}{2}+\frac{(m_1-m_2)^2}{4}`,
      T`0{,}17\cdot ${n}+0{,}04\cdot ${n}^2`,
      T`m_i=np_i,\quad v_i=np_i(1-p_i)`,
    ],
    [
      T`P=\frac{q-q^6}{1-q^{10}},\quad q=1-p`,
      T`\frac{${f(q)}-${f(q)}^6}{1-${f(q)}^{10}}`,
    ],
    [
      T`M[X\mid X>3]=\frac{\int_3^b xf(x)\,dx}{\int_3^b f(x)\,dx}`,
      T`\frac{${n}^4/12-9\cdot ${n}+81/4}{${n}^3/6-4{,}5\cdot ${n}+9}`,
    ],
    [
      T`R=3M[X]-M[Y]+z\sqrt{9D[X]+D[Y]}`,
      T`3\cdot ${n}-5+1{,}96\sqrt{36+${4 * n}}`,
    ],
    [
      T`r_{UV}=\frac{5c-6}{\sqrt{(40+4c)(45-6c)}}`,
      T`\frac{${5 * c - 6}}{\sqrt{${40 + 4 * c}\cdot ${45 - 6 * c}}}`,
      T`c=\operatorname{cov}(X,Y)=\frac{25-D[2X-Y]}4=${c}`,
    ],
    [
      T`\bar x=\frac{\sum T_i-\sum T_{ij}+T_{123}}{\sum N_i-\sum N_{ij}+N_{123}}`,
      T`\frac{${18 * 3 * n + 20 * (2 * n + 5) + 25 * (2 * n + 3)}-114-88-85+21}{${7 * n + 8}-6-4-5+1}`,
    ],
    [
      T`S^2=\frac{Q'-{T'}^2/N'}{N'-1}`,
      T`\frac{${36 * (b - 1) + 400 * b - 997}-${20 * b - 31}^2/${b - 1}}{${b - 2}}`,
      T`T'=\sum x_i',\quad Q'=\sum (x_i')^2`,
    ],
    [
      T`\Delta N=\left\lceil(2z\sigma/w)^2\right\rceil-N_0`,
      T`\left\lceil\left(\frac{2\cdot 2{,}576\cdot5}{${f(n / 10)}}\right)^2\right\rceil-100`,
    ],
    [
      topics[21][3],
      T`\frac{(${27 + n}-31{,}74)^2+(${25 + n}-31{,}74)^2}{31{,}74}+\frac{(${72 - n}-68{,}26)^2+(${76 - n}-68{,}26)^2}{68{,}26}`,
    ],
    [
      T`\hat X=\frac{\bar U+(r^2/a)(V-\bar V)-5}{2}`,
      T`\frac{25+\frac{${f(-r)}^2}{-0{,}6}(32-26)-5}{2}`,
    ],
    [
      T`\sum xy=N\bar x\bar y-(N-1)S_XS_Y\frac{t_*}{\sqrt{N-2+t_*^2}}`,
      T`${(n + 2) * 96}-${24 * (n + 1)}\frac{${f(t)}}{\sqrt{${n}+${f(t)}^2}}`,
    ],
  ][i];
}
function formulaSolution(o) {
  const [general, sub, def] = formulaPair(o);
  const rounded = fmt(o.a);
  const approx =
    Math.abs(Number(rounded.replace(",", ".")) - o.a) > 1e-11 ||
    (o.i === 9 || o.i === 10 || (o.i === 11 && o.variant !== 1)) ||
    (o.i === 6 && o.variant === 1);
  const sign =
    o.i === 8 && o.variant < 0 ? "\\Rightarrow m_0=" : approx ? "\\approx" : "=";
  return {
    general,
    def,
    sub,
    answer: sign + " " + rounded.replace(",", "{,}"),
    result: sub + " " + sign + " " + rounded.replace(",", "{,}"),
  };
}
function solution(o) {
  const { general, def, sub, answer } = formulaSolution(o);
  const equation = (s) => '<div class="formula">' + math(s, true) + "</div>";
  return `<details class="solution"><summary>Решение по формуле</summary><div class="tag">Общая формула</div>${equation(general)}${def ? equation(def) : ""}<div class="tag">Подстановка и ответ</div><div class="formula substituted"><div>${math(sub, true)}</div><div>${math(answer, true)}</div></div><details class="derivation"><summary>Откуда взялись значения?</summary>${o.steps.map((s) => "<p>" + inline(s) + "</p>").join("")}</details></details>`;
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
