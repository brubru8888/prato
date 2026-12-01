const FEE = 6;

const restaurants = [
  {
    id: "caldo",
    name: "Casa do Caldo",
    kind: "Caldos e sopas",
    time: "30 a 40 min",
    items: [
      { id: "abobora", alt: "Tigela de creme de abóbora com gengibre, vista de cima", name: "Caldo de abóbora", desc: "Creme de abóbora batido de textura lisa e homogênea, sem pedaços. Finalizado com fio de creme branco, sementes de abóbora inteiras e folhas de tomilho fresco por cima.", price: 28 },
      { id: "lentilha", alt: "Tigela de sopa de lentilha com legumes", name: "Sopa de lentilha", desc: "Sopa de caldo leve, não batido, com grãos inteiros de lentilha cozida e cubos pequenos de cenoura, salsão e tomate. Finalizada com salsinha.", price: 26 },
      { id: "verde", alt: "Tigela de caldo verde com couve e batata", name: "Caldo verde", desc: "Caldo cremoso de batata com folhas de couve picadas misturadas. Finalizado com rodelas de linguiça calabresa grelhada no centro e um fio de azeite.", price: 24 }
    ]
  },
  {
    id: "massa",
    name: "Massa da Vila",
    kind: "Massas",
    time: "40 a 50 min",
    items: [
      { id: "sugo", alt: "Prato de espaguete ao molho de tomate com folhas de manjericão", name: "Espaguete ao sugo", desc: "Massa de espaguete já misturada ao molho de tomate com pedaços. Finalizado com queijo ralado fino e folhas inteiras de manjericão fresco por cima.", price: 32 },
      { id: "lasanha", alt: "Porção de lasanha com carne e molho branco gratinado", name: "Lasanha", desc: "Camadas de massa, molho bolonhesa e queijo, assada até gratinar. Interior macio com cobertura de queijo derretido e bordas firmes, finalizada com folhas inteiras de manjericão.", price: 36 },
      { id: "nhoque", alt: "Prato de nhoque de batata com molho", name: "Nhoque", desc: "Nhoque de batata de textura macia, envolvido em molho de tomate com pedaços. Finalizado com queijo ralado fino e folhas inteiras de manjericão fresco por cima.", price: 30 }
    ]
  },
  {
    id: "folha",
    name: "Verde Folha",
    kind: "Saladas",
    time: "25 a 35 min",
    items: [
      { id: "salada", alt: "Salada de folhas verdes com fatias de limão", name: "Salada verde", desc: "Folhas frescas de alface romana e rúcula com rodelas finas de pepino com casca e gomos de limão siciliano.", price: 22 },
      { id: "grao", alt: "Bowl de grão-de-bico com legumes", name: "Bowl de grão", desc: "Bowl de grão-de-bico inteiro cozido, cubos de batata-doce assada, folhas de espinafre fresco, tiras de cebola roxa crua, abobrinha e pimentão vermelho grelhados. Finalizado com sementes de abóbora crocantes e molho Caesar por cima. ", price: 26 },
      { id: "quinoa", alt: "Salada de quinoa com tomate", name: "Salada de quinoa", desc: "Grãos soltos de quinoa cozida misturados com tomate-cereja cortado ao meio, cubos de pepino cru, cebola roxa picada e salsinha fresca.", price: 28 }
    ]
  }
];

const payments = ["Cartão final 4291", "Pix"];
const stepNames = ["Onde pedir", "O que pedir", "Conferir", "Confirmado"];

const state = {
  step: "home",
  query: "",
  calm: localStorage.getItem("prato-calmo") !== "0",
  restaurantId: null,
  itemId: null,
  address: "Rua das Acácias, 120",
  payment: payments[0],
  editing: null,
  code: "",
  error: "",
  scale: Number(localStorage.getItem("prato-fonte")) || 1,
  contrast: localStorage.getItem("prato-contraste") === "1"
};

const SCALES = [0.875, 1, 1.125, 1.25, 1.5];

function applyPrefs() {
  document.documentElement.style.setProperty("--scale", state.scale);
  document.documentElement.classList.toggle("contrast", state.contrast);
}
applyPrefs();

const app = document.querySelector("#app");
let previousStep = state.step;

function money(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function restaurant() {
  return restaurants.find((item) => item.id === state.restaurantId) || null;
}

function dish() {
  const place = restaurant();
  if (!place) return null;
  return place.items.find((item) => item.id === state.itemId) || null;
}

function total() {
  const item = dish();
  return item ? item.price + FEE : 0;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function stepIndex() {
  if (state.step === "menu") return 2;
  if (state.step === "review") return 3;
  if (state.step === "done") return 4;
  return 1;
}

function tools() {
  return `
    <div class="tools" role="group" aria-label="Recursos de acessibilidade">
      <p class="tools-label">Acessibilidade:</p>
      <button type="button" class="tool" data-action="font-down" aria-label="Diminuir tamanho da fonte"${state.scale <= SCALES[0] ? " disabled" : ""}>A−</button>
      <button type="button" class="tool" data-action="font-up" aria-label="Aumentar tamanho da fonte"${state.scale >= SCALES[SCALES.length - 1] ? " disabled" : ""}>A+</button>
      <button type="button" class="tool" data-action="contrast" aria-pressed="${state.contrast}">Alto contraste</button>
    </div>`;
}

function footer() {
  return `
    <footer class="foot" id="rodape-info" tabindex="-1">
      <p><strong>Prato</strong> · Protótipo acadêmico de acessibilidade para pessoas idosas e autistas.</p>
      <p>Imagens dos pratos: geradas por inteligência artificial para este projeto.</p>
      <p>Libras: tradução automática pelo <a href="https://vlibras.gov.br" target="_blank" rel="noopener">VLibras<span class="sr-only"> (abre em nova aba)</span></a>, botão azul no canto da tela.</p>
    </footer>`;
}

function dishPhoto(item) {
  return `
    <figure class="photo">
      <img src="img/${item.id}.jpg" alt="${escapeHtml(item.alt)}" width="400" height="300" loading="lazy">
      <figcaption>Imagem gerada por IA</figcaption>
    </figure>`;
}

function shell(body) {
  const current = stepIndex();
  const steps = stepNames.map((name, index) => {
    const number = index + 1;
    const on = number <= current ? "on" : "";
    const here = number === current ? ' aria-current="step"' : "";
    return `<li class="${on}"${here}>${number}. ${escapeHtml(name)}</li>`;
  }).join("");

  return `
    <div class="utility">${tools()}</div>
    <header class="bar">
      <div class="bar-top">
        <div class="brand-wrap">
          <span class="mark" aria-hidden="true">P</span>
          <p class="brand">Prato</p>
        </div>
        <ol class="steps" aria-label="Etapas do pedido">${steps}</ol>
        <p class="now">Passo ${current} de 4 · ${escapeHtml(stepNames[current - 1])}</p>
        <p class="total" role="status" aria-live="polite"><span>Total</span><strong>${money(total())}</strong></p>
      </div>
      <div class="bar-sub">
        <nav class="mainnav" aria-label="Principal">
          <a href="#conteudo">Conteúdo</a>
          <a href="#rodape-info" data-nav="foot">Sobre as imagens</a>
        </nav>
        <p class="chip">Entregar em <strong>${escapeHtml(state.address)}</strong></p>
        <button type="button" class="switch" role="switch" aria-checked="${state.calm}" data-action="calm">
          <span>
            <strong>Menos estímulos</strong>
            <small>${state.calm ? "Ligado para as próximas vezes" : "Desligado. A tela continua sem avisos piscando."}</small>
          </span>
          <span class="knob" aria-hidden="true"><span></span></span>
        </button>
      </div>
    </header>
    <main class="page" id="conteudo">${body}</main>
    ${footer()}`;
}

function home() {
  const q = state.query.trim().toLocaleLowerCase("pt-BR");
  const list = restaurants.filter((item) => item.name.toLocaleLowerCase("pt-BR").includes(q));
  const cards = list.length
    ? `<div class="grid">${list.map((item) => `
        <button type="button" class="restaurant" data-restaurant="${item.id}">
          <span class="mono" aria-hidden="true">${escapeHtml(item.name[0])}</span>
          <span class="grow">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.kind)}</span>
            <span>${escapeHtml(item.time)}</span>
          </span>
          <span class="chev" aria-hidden="true">›</span>
        </button>`).join("")}</div>`
    : `<p class="empty" role="status">Nenhum restaurante com esse nome.</p>`;

  return shell(`
    <h1 tabindex="-1">Onde você quer pedir?</h1>
    <p class="lead">Escolha um restaurante. O pedido leva um item por vez.</p>
    <div class="toolbar">
      <div class="search">
        <label for="busca">Buscar restaurante</label>
        <input id="busca" type="search" placeholder="Nome do restaurante" value="${escapeHtml(state.query)}" autocomplete="off">
      </div>
    </div>
    ${cards}
  `);
}

function menu() {
  const place = restaurant();
  const cards = place.items.map((item) => `
    <article class="dish">
      ${dishPhoto(item)}
      <h2>${escapeHtml(item.name)}</h2>
      <p class="desc">${escapeHtml(item.desc)}</p>
      <p class="price">${money(item.price)}</p>
      <button type="button" class="btn" data-item="${item.id}">
        Adicionar ${escapeHtml(item.name.toLocaleLowerCase("pt-BR"))} ao carrinho
      </button>
    </article>`).join("");

  return shell(`
    <button type="button" class="btn ghost back" data-action="home">← Voltar para restaurantes</button>
    <h1 tabindex="-1">Escolha o pedido</h1>
    <p class="help">${escapeHtml(place.name)} · ${escapeHtml(place.kind)} · ${escapeHtml(place.time)} · um item por vez</p>
    <div class="grid">${cards}</div>
  `);
}

function review() {
  const item = dish();
  const addressField = state.editing === "address"
    ? `<input id="endereco" type="text" value="${escapeHtml(state.address)}" aria-label="Endereço de entrega" placeholder="Rua, número" autocomplete="street-address"${state.error ? ' aria-invalid="true" aria-describedby="erro-endereco"' : ""}>${state.error ? `<p class="field-error" id="erro-endereco" role="alert">${escapeHtml(state.error)}</p>` : ""}`
    : `<strong>${escapeHtml(state.address)}</strong>`;
  const paymentField = state.editing === "payment"
    ? `<div class="choices">${payments.map((option) => `
        <label><input type="radio" name="pagamento" value="${escapeHtml(option)}" ${option === state.payment ? "checked" : ""}> ${escapeHtml(option)}</label>
      `).join("")}</div>`
    : `<strong>${escapeHtml(state.payment)}</strong>`;

  return shell(`
    <button type="button" class="btn ghost back" data-action="menu">← Voltar para o cardápio</button>
    <h1 tabindex="-1">Confira antes de pagar</h1>
    <div class="grid" style="grid-template-columns:minmax(200px,320px)">${dishPhoto(item)}</div>
    <div class="split">
      <div class="summary card">
        <div class="line"><div><small>Pedido</small><strong>${escapeHtml(item.name)}</strong></div>
          <button type="button" class="btn ghost" data-action="menu">Alterar</button></div>
        <div class="line"><div><small>Valor do item</small><strong>${money(item.price)}</strong></div></div>
        <div class="line"><div><small>Entrega</small><strong>${money(FEE)}</strong></div></div>
        <div class="line"><div><small>Total</small><strong>${money(total())}</strong></div></div>
        <div class="line"><div><small>Endereço</small>${addressField}</div>
          <button type="button" class="btn ghost" data-action="address">Alterar</button></div>
        <div class="line"><div><small>Pagamento</small>${paymentField}</div>
          <button type="button" class="btn ghost" data-action="payment">Alterar</button></div>
      </div>
      <aside class="card aside">
        <p class="help" id="cobranca">Finalizar pedido cobra ${money(total())} em ${escapeHtml(state.payment)}.</p>
        <button type="button" class="btn" data-action="finish">Finalizar pedido</button>
      </aside>
    </div>
  `);
}

function done() {
  const place = restaurant();
  const item = dish();
  return shell(`
    <section class="done">
      <span class="ok" aria-hidden="true">OK</span>
      <h1 tabindex="-1">Pedido enviado</h1>
      <p>${escapeHtml(place.name)} vai preparar ${escapeHtml(item.name.toLocaleLowerCase("pt-BR"))}. Nada mais será cobrado.</p>
      <div class="summary card">
        <div class="line"><span>Pedido</span><strong>${escapeHtml(item.name)}</strong></div>
        <div class="line"><span>Total pago</span><strong>${money(total())}</strong></div>
        <div class="line"><span>Pagamento</span><strong>${escapeHtml(state.payment)}</strong></div>
        <div class="line"><span>Entrega</span><strong>${escapeHtml(state.address)}</strong></div>
        <div class="line"><span>Previsão</span><strong>${escapeHtml(place.time)}</strong></div>
        <div class="line"><span>Código</span><strong>${escapeHtml(state.code)}</strong></div>
      </div>
      <button type="button" class="btn" data-action="reset">Voltar ao início</button>
    </section>
  `);
}

function render(options = {}) {
  app.classList.toggle("calm", state.calm);
  const stepChanged = previousStep !== state.step;
  previousStep = state.step;
  const view = state.step === "menu" ? menu()
    : state.step === "review" ? review()
    : state.step === "done" ? done()
    : home();
  app.innerHTML = view;

  const field = app.querySelector("#busca, #endereco");
  if (field && state.editing === "address") {
    field.focus();
    return;
  }
  if (field && state.step === "home" && state.query) {
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    return;
  }
  if (options.focus) {
    const target = app.querySelector(`[data-action=${options.focus}]`);
    (target && !target.disabled ? target : app.querySelector("[data-action=contrast]"))?.focus();
    return;
  }
  if (stepChanged) app.querySelector("h1")?.focus();
}

app.addEventListener("click", (event) => {
  const restaurantButton = event.target.closest("[data-restaurant]");
  if (restaurantButton) {
    state.restaurantId = restaurantButton.dataset.restaurant;
    state.itemId = null;
    state.step = "menu";
    render();
    return;
  }

  const itemButton = event.target.closest("[data-item]");
  if (itemButton) {
    state.itemId = itemButton.dataset.item;
    state.editing = null;
    state.step = "review";
    render();
    return;
  }

  const action = event.target.closest("[data-action]");
  if (!action) return;
  const typed = app.querySelector("#endereco");
  if (typed) {
    const value = typed.value.trim();
    if (value.length < 5) {
      state.address = typed.value;
      state.error = "Informe o endereço completo, por exemplo: Rua das Acácias, 120.";
      render();
      return;
    }
    state.address = value;
    state.error = "";
  }
  const chosen = app.querySelector("input[name=pagamento]:checked");
  if (chosen) state.payment = chosen.value;
  const name = action.dataset.action;

  if (name === "font-up" || name === "font-down") {
    const i = SCALES.indexOf(state.scale);
    const at = i < 0 ? 1 : i;
    state.scale = SCALES[Math.max(0, Math.min(SCALES.length - 1, at + (name === "font-up" ? 1 : -1)))];
    localStorage.setItem("prato-fonte", state.scale);
    applyPrefs();
    render({ focus: name });
    return;
  }
  if (name === "contrast") {
    state.contrast = !state.contrast;
    localStorage.setItem("prato-contraste", state.contrast ? "1" : "0");
    applyPrefs();
    render({ focus: name });
    return;
  }
  if (name === "calm") {
    state.calm = !state.calm;
    localStorage.setItem("prato-calmo", state.calm ? "1" : "0");
    render({ focus: "calm" });
    return;
  }
  if (name === "home" || name === "menu") {
    state.step = name === "home" ? "home" : "menu";
    state.editing = null;
  } else if (name === "address") {
    state.editing = state.editing === "address" ? null : "address";
  } else if (name === "payment") {
    state.editing = state.editing === "payment" ? null : "payment";
  } else if (name === "finish") {
    state.code = String(1000 + Math.floor(Math.random() * 9000));
    state.editing = null;
    state.step = "done";
  } else if (name === "reset") {
    state.step = "home";
    state.restaurantId = null;
    state.itemId = null;
    state.query = "";
    state.editing = null;
    state.code = "";
  }
  render();
});

app.addEventListener("input", (event) => {
  if (event.target.id === "busca") {
    state.query = event.target.value;
    render();
  }
  if (event.target.id === "endereco") {
    state.address = event.target.value;
    const chip = app.querySelector(".chip strong");
    if (chip) chip.textContent = state.address;
  }
  if (event.target.name === "pagamento") {
    state.payment = event.target.value;
    const charge = app.querySelector("#cobranca");
    if (charge) charge.textContent = `Finalizar pedido cobra ${money(total())} em ${state.payment}.`;
  }
});

app.addEventListener("keydown", (event) => {
  const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
  if (!keys.includes(event.key)) return;
  const t = event.target;
  if (t.tagName !== "BUTTON" && t.tagName !== "A") return;
  const group = t.closest(".tools, .grid, .mainnav");
  if (!group) return;
  const items = [...group.querySelectorAll("button:not([disabled]), a[href]")];
  const i = items.indexOf(t);
  if (i < 0) return;
  const next = (event.key === "ArrowRight" || event.key === "ArrowDown") ? 1 : -1;
  event.preventDefault();
  items[(i + next + items.length) % items.length].focus();
});

// Estado inicial por endereço (usado nos testes com capturas de tela):
// ?tela=menu|review|done&contraste=1&fonte=1.5
(function fromQuery() {
  const q = new URLSearchParams(location.search);
  if (["menu", "review", "done"].includes(q.get("tela"))) {
    state.step = q.get("tela");
    state.restaurantId = "caldo";
    if (state.step !== "menu") state.itemId = "abobora";
    if (state.step === "done") state.code = "4821";
  }
  if (q.get("contraste")) { state.contrast = q.get("contraste") === "1"; applyPrefs(); }
  if (q.get("fonte")) { state.scale = Number(q.get("fonte")) || 1; applyPrefs(); }
  previousStep = state.step;
})();

render();
