(function () {
  const KEY = "lfm-cart";
  const ACCESS = "lfm-access";
  const shop = window.LUK || {};
  const settings = window.LUK_SETTINGS || {};
  const FREE_FROM = Number(settings.freight && settings.freight.freeFromCents) || 80000;
  const SHIP = Number(settings.freight && settings.freight.shipCents) || 2800;

  const STAGE = {
    aberto: "Aguardando pagamento",
    pago: "Pago",
    receita: "Aguardando receita",
    "receita-ok": "Receita recebida",
    lente: "Lente pronta para pagar",
    "lente-paga": "Lente paga",
    "sem-lente": "Sem lente",
    laboratorio: "No laboratório",
    envio: "Enviado",
    retirada: "Pronto para retirar",
    entregue: "Entregue"
  };

  function brl(cents) {
    return (Number(cents || 0) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function money(value) {
    return Math.round(Number(value || 0) * 100);
  }

  function fresh() {
    const id = window.crypto && crypto.randomUUID ? crypto.randomUUID() : `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    return { id, loja: [], contato: [] };
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "");
      if (!data || typeof data.id !== "string") return fresh();
      data.loja = Array.isArray(data.loja) ? data.loja : [];
      data.contato = Array.isArray(data.contato) ? data.contato : [];
      return data;
    } catch {
      return fresh();
    }
  }

  function save(cart) {
    localStorage.setItem(KEY, JSON.stringify(cart));
    paintCount();
    clearTimeout(save.timer);
    save.timer = setTimeout(() => sync(cart), 400);
  }

  function sync(cart) {
    fetch("/api/carrinho", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(cart)
    }).catch(() => {});
  }

  function countPieces(cart) {
    return cart.loja.reduce((sum, item) => sum + item.qty, 0) + cart.contato.reduce((sum, item) => sum + item.qty, 0);
  }

  function paintCount() {
    const cart = load();
    const total = countPieces(cart);
    document.querySelectorAll("[data-cart-count]").forEach((node) => {
      node.textContent = String(total);
      node.hidden = total < 1;
    });
  }

  function icon(markup) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = markup;
    return svg;
  }

  function mountHeader() {
    const header = document.querySelector(".site-header");
    if (!header || header.querySelector("[data-cart-link]")) return;
    const cart = el("a", "header-cart");
    cart.href = "/carrinho";
    cart.dataset.cartLink = "";
    cart.setAttribute("aria-label", "Carrinho");
    cart.append(icon('<path d="M6.5 8h11l-1 12h-9l-1-12z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>'));
    const count = el("b", "", "0");
    count.dataset.cartCount = "";
    cart.append(count);
    const account = el("a", "header-account");
    account.href = "/conta";
    account.setAttribute("aria-label", "Conta");
    account.append(icon('<circle cx="12" cy="8" r="3"/><path d="M5.5 19.2c1.3-2.8 3.5-4.2 6.5-4.2s5.2 1.4 6.5 4.2"/>'));
    const wa = header.querySelector(".header-wa");
    header.insertBefore(account, wa);
    header.insertBefore(cart, account);
    paintCount();
  }

  function productOf(code) {
    return shop.findProduct ? shop.findProduct(code) : null;
  }

  function unitCents(product, color) {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const variant = color ? variants.find((item) => item.name === color) : null;
    if (shop.payableFor) return money(shop.payableFor(product, variant));
    return money(shop.payable ? shop.payable(product) : product.price);
  }

  function addProduct(product) {
    if (!product) return;
    const variant = shop.selectedVariant ? shop.selectedVariant(product) : null;
    const color = variant ? variant.name : "";
    const cart = load();
    const found = cart.loja.find((item) => item.code === product.code && item.color === color);
    if (found) found.qty = Math.min(3, found.qty + 1);
    else cart.loja.push({ code: product.code, color, qty: 1, degree: false });
    save(cart);
  }

  function addContact(brand, name, cents) {
    const cart = load();
    const found = cart.contato.find((item) => item.brand === brand && item.name === name);
    if (found) found.qty = Math.min(12, found.qty + 1);
    else cart.contato.push({ brand, name, qty: 1, cents: Number(cents) || 0 });
    save(cart);
  }

  function goods(cart, lane) {
    if (lane === "contato") {
      return cart.contato.reduce((sum, item) => sum + (Number(item.cents) || contactCents(item)) * item.qty, 0);
    }
    return cart.loja.reduce((sum, item) => {
      const product = productOf(item.code);
      return sum + (product ? unitCents(product) * item.qty : 0);
    }, 0);
  }

  function contactCents(item) {
    const row = [...document.querySelectorAll(".contact-row")].find((node) => {
      const brand = node.closest(".contact-block")?.querySelector("h3")?.textContent?.trim();
      return node.querySelector("span")?.textContent?.trim() === item.name && brand === item.brand;
    });
    if (!row) return 0;
    const raw = row.querySelector("b")?.textContent || "";
    const clean = raw.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
    return Math.round(Number(clean) * 100) || 0;
  }

  function lineTitle(item, lane) {
    if (lane === "contato") return `${item.brand} · ${item.name}`;
    const product = productOf(item.code);
    const name = product && shop.displayName ? shop.displayName(product) : item.code;
    return `${name} ${item.code}${item.color ? ` · ${item.color}` : ""}`;
  }

  function paintCartPage() {
    const host = document.querySelector("[data-cart-page]");
    if (!host) return;
    const cart = load();
    host.replaceChildren();
    if (!countPieces(cart)) {
      host.append(el("p", "lede", "O carrinho está vazio."));
      const link = el("a", "btn btn-dark", "Ver a Lista");
      link.href = "/lista";
      host.append(link);
      return;
    }
    host.append(laneBlock(cart, "loja", "Armações e acessórios", "A lente de grau não entra neste valor."));
    host.append(laneBlock(cart, "contato", "Lentes de contato e acessórios", "O grau da lente de contato é confirmado depois, no WhatsApp."));
    const more = el("a", "btn btn-line", "Continuar na Lista");
    more.href = "/lista";
    host.append(more);
  }

  function laneBlock(cart, lane, title, note) {
    const items = cart[lane];
    const block = el("section", "buy-block");
    if (!items.length) return block;
    block.append(el("h2", "", title), el("p", "", note));
    items.forEach((item, index) => {
      const row = el("div", "buy-line");
      const copy = el("div");
      copy.append(el("strong", "", lineTitle(item, lane)));
      const unit = lane === "contato" ? (Number(item.cents) || contactCents(item)) : unitCents(productOf(item.code) || { price: 0 }, item.color);
      copy.append(el("span", "", brl(unit)));
      if (lane === "loja" && /^solar/i.test((productOf(item.code) || {}).category || "")) {
        const label = el("label", "buy-check");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = item.degree === true;
        input.addEventListener("change", () => {
          cart.loja[index].degree = input.checked;
          save(cart);
        });
        label.append(input, document.createTextNode(" Quero lente de grau neste solar"));
        copy.append(label);
      }
      if (lane === "loja" && /^grau/i.test((productOf(item.code) || {}).category || "")) {
        copy.append(el("span", "", "Lente a orçar"));
      }
      if (lane === "loja") {
        const product = productOf(item.code) || {};
        const variant = (product.variants || []).find((entry) => entry.name === item.color);
        if (product.note || (variant && variant.availability === "encomenda")) {
          copy.append(el("span", "", "Sob encomenda · receber em casa ou retirar na loja"));
        }
      }
      const qty = document.createElement("input");
      qty.type = "number";
      qty.min = "1";
      qty.max = lane === "contato" ? "12" : "3";
      qty.value = String(item.qty);
      qty.setAttribute("aria-label", "Quantidade");
      qty.addEventListener("change", () => {
        const next = Math.max(1, Math.min(Number(qty.max), Math.round(Number(qty.value) || 1)));
        cart[lane][index].qty = next;
        save(cart);
        paintCartPage();
      });
      const remove = el("button", "linkish", "Tirar");
      remove.type = "button";
      remove.addEventListener("click", () => {
        cart[lane].splice(index, 1);
        save(cart);
        paintCartPage();
      });
      row.append(copy, qty, remove);
      block.append(row);
    });
    const total = goods(cart, lane);
    block.append(el("p", "buy-total", `Subtotal ${brl(total)}`));
    const go = el("a", "btn btn-dark", "Fechar este pedido");
    go.href = `/checkout?lane=${lane}`;
    block.append(go);
    return block;
  }

  function queryLane() {
    const lane = new URLSearchParams(location.search).get("lane");
    return lane === "contato" ? "contato" : "loja";
  }

  function paintCheckout() {
    const host = document.querySelector("[data-checkout-page]");
    if (!host) return;
    const lane = queryLane();
    const cart = load();
    host.replaceChildren();
    if (!cart[lane].length) {
      host.append(el("p", "lede", "Não há peças neste pedido."));
      const back = el("a", "btn btn-line", "Voltar ao carrinho");
      back.href = "/carrinho";
      const shopLink = el("a", "btn btn-dark", "Ver a Lista");
      shopLink.href = "/lista";
      host.append(shopLink, back);
      return;
    }
    const form = el("form", "buy-form");
    form.append(el("h2", "", lane === "contato" ? "Lentes de contato e acessórios" : "Armações e acessórios"));
    const status = el("p", "buy-status", "");
    const summary = el("div", "buy-summary");
    form.append(fields(), deliveryFields(), prescriptionFields(cart, lane), summary, status, submitRow());
    form.addEventListener("submit", (event) => pay(event, form, lane, status));
    form.addEventListener("change", () => refreshSummary(form, lane, summary));
    host.append(form);
    refreshSummary(form, lane, summary);
    fetch("/api/conta", { credentials: "same-origin" }).then((response) => response.json()).then((data) => {
      if (!data.customer) return;
      fillAccount(form, data.customer);
      refreshSummary(form, lane, summary);
    }).catch(() => {});
  }

  function field(label, input) {
    const wrap = el("label", "buy-field");
    wrap.append(el("span", "", label), input);
    return wrap;
  }

  function inputOf(name, type, autocomplete) {
    const input = document.createElement("input");
    input.name = name;
    input.type = type || "text";
    if (autocomplete) input.autocomplete = autocomplete;
    return input;
  }

  function fields() {
    const box = el("fieldset", "buy-set");
    box.append(el("legend", "", "Seus dados"));
    const grid = el("div", "buy-grid");
    grid.append(
      field("Nome", inputOf("name", "text", "name")),
      field("WhatsApp", inputOf("whatsapp", "tel", "tel")),
      field("E-mail", inputOf("email", "email", "email")),
      field("CPF", inputOf("cpf", "text", "off"))
    );
    const password = inputOf("password", "password", "new-password");
    password.minLength = 6;
    password.placeholder = "Opcional, mínimo de 6 caracteres";
    const passWrap = field("Senha da conta", password);
    passWrap.dataset.passwordField = "";
    grid.append(passWrap);
    box.append(grid, el("p", "", "A conta nasce neste pedido. A senha pode ficar para a confirmação."));
    return box;
  }

  function deliveryFields() {
    const box = el("fieldset", "buy-set");
    box.append(el("legend", "", "Entrega"));
    const pickup = document.createElement("input");
    pickup.type = "radio";
    pickup.name = "mode";
    pickup.value = "pickup";
    pickup.checked = true;
    const ship = document.createElement("input");
    ship.type = "radio";
    ship.name = "mode";
    ship.value = "ship";
    const modes = el("div", "buy-modes");
    modes.append(radioLabel(pickup, "Retirar na loja"), radioLabel(ship, "Receber em casa"));
    const address = el("div", "buy-grid");
    address.dataset.address = "";
    address.hidden = true;
    address.append(
      field("CEP", inputOf("cep", "text", "postal-code")),
      field("Rua", inputOf("street", "text", "address-line1")),
      field("Número", inputOf("number", "text", "off")),
      field("Complemento", inputOf("complement", "text", "off")),
      field("Bairro", inputOf("district", "text", "off")),
      field("Cidade", inputOf("city", "text", "address-level2")),
      field("UF", inputOf("state", "text", "address-level1"))
    );
    box.append(modes, address, el("p", "", `Entrega ${brl(SHIP)} abaixo de ${brl(FREE_FROM)}. Grátis a partir desse valor, só sobre o que está sendo pago agora. Retirada não tem frete.`));
    box.addEventListener("change", () => {
      address.hidden = !ship.checked;
    });
    return box;
  }

  function radioLabel(input, text) {
    const label = el("label", "buy-check");
    label.append(input, document.createTextNode(` ${text}`));
    return label;
  }

  function needsLens(cart, lane, form) {
    if (lane !== "loja") return false;
    return cart.loja.some((item) => {
      const product = productOf(item.code);
      if (!product) return false;
      if (/^grau/i.test(product.category || "")) return true;
      if (!/^solar/i.test(product.category || "")) return false;
      return item.degree === true;
    });
  }

  function prescriptionFields(cart, lane) {
    const box = el("fieldset", "buy-set");
    box.dataset.recipe = "";
    box.append(el("legend", "", "Receita"));
    const later = document.createElement("input");
    later.type = "radio";
    later.name = "prescription";
    later.value = "later";
    later.checked = true;
    const now = document.createElement("input");
    now.type = "radio";
    now.name = "prescription";
    now.value = "now";
    const file = document.createElement("input");
    file.type = "file";
    file.name = "receipt";
    file.accept = "image/jpeg,image/png,image/webp";
    const modes = el("div", "buy-modes");
    modes.append(radioLabel(later, "Enviar a receita depois"), radioLabel(now, "Enviar a foto agora"));
    box.append(modes, field("Foto da receita", file), el("p", "", "No grau, a lente é orçada depois. Solar e acessório seguem sem receita, salvo o solar marcado com lente de grau."));
    box.hidden = !needsLens(cart, lane);
    return box;
  }

  function submitRow() {
    const row = el("div", "buy-actions");
    const button = el("button", "btn btn-dark", "Pagar");
    button.type = "submit";
    const back = el("a", "btn btn-line", "Voltar ao carrinho");
    back.href = "/carrinho";
    row.append(button, back);
    return row;
  }

  function formValue(form, name) {
    const field = form.elements[name];
    return field ? String(field.value || "").trim() : "";
  }

  function fillAccount(form, customer) {
    ["name", "whatsapp", "email", "cpf"].forEach((name) => {
      if (form.elements[name] && customer[name]) form.elements[name].value = customer[name];
    });
    if (customer.hasPassword) {
      const wrap = form.querySelector("[data-password-field]");
      if (wrap) wrap.hidden = true;
    }
    const address = customer.address;
    if (address && address.mode === "ship") {
      const ship = form.querySelector('input[name="mode"][value="ship"]');
      if (ship) ship.checked = true;
      const box = form.querySelector("[data-address]");
      if (box) box.hidden = false;
      ["cep", "street", "number", "complement", "district", "city", "state"].forEach((name) => {
        if (form.elements[name] && address[name]) form.elements[name].value = address[name];
      });
    }
  }

  function payloadOf(form, lane) {
    const cart = load();
    const mode = formValue(form, "mode") === "ship" ? "ship" : "pickup";
    return {
      lane,
      items: cart[lane],
      customer: {
        name: formValue(form, "name"),
        whatsapp: formValue(form, "whatsapp"),
        email: formValue(form, "email"),
        cpf: formValue(form, "cpf")
      },
      delivery: {
        mode,
        cep: formValue(form, "cep"),
        street: formValue(form, "street"),
        number: formValue(form, "number"),
        complement: formValue(form, "complement"),
        district: formValue(form, "district"),
        city: formValue(form, "city"),
        state: formValue(form, "state")
      },
      prescription: formValue(form, "prescription") || "later",
      password: formValue(form, "password")
    };
  }

  async function refreshSummary(form, lane, summary) {
    const recipe = form.querySelector("[data-recipe]");
    if (recipe) recipe.hidden = !needsLens(load(), lane);
    try {
      const response = await fetch("/api/checkout/resumo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadOf(form, lane))
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        summary.textContent = data.error || "Confira os dados para ver o total.";
        return;
      }
      const freight = data.freightCents ? `Entrega ${brl(data.freightCents)}` : (payloadOf(form, lane).delivery.mode === "ship" ? "Entrega grátis" : "Retirada na loja");
      const lens = data.lensLater ? " A lente de grau fica para o orçamento." : "";
      summary.textContent = `${brl(data.goodsCents)} · ${freight} · Total ${brl(data.totalCents)}.${lens}`;
    } catch {
      summary.textContent = "";
    }
  }

  async function pay(event, form, lane, status) {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Abrindo o pagamento…";
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payloadOf(form, lane))
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401 && data.needPassword) {
        const wrap = form.querySelector("[data-password-field]");
        if (wrap) {
          wrap.hidden = false;
          const input = wrap.querySelector("input");
          if (input) {
            input.autocomplete = "current-password";
            input.placeholder = "Senha desta conta";
            input.focus();
          }
        }
        status.textContent = data.error || "Entre com a senha deste e-mail.";
        button.disabled = false;
        return;
      }
      if (!response.ok || !data.url) {
        status.textContent = data.error || "Não foi possível abrir o pagamento.";
        button.disabled = false;
        return;
      }
      rememberAccess(data.orderNsu, data.access);
      if (data.needsPassword) sessionStorage.setItem("lfm-set-password", data.orderNsu);
      const file = form.elements.receipt && form.elements.receipt.files && form.elements.receipt.files[0];
      if (file && formValue(form, "prescription") === "now") await sendReceipt(data.orderNsu, data.access, file);
      const cart = load();
      cart[lane] = [];
      save(cart);
      location.href = data.url;
    } catch {
      status.textContent = "Sem conexão com o pagamento. Tente de novo.";
      button.disabled = false;
    }
  }

  function rememberAccess(orderNsu, access) {
    const map = JSON.parse(sessionStorage.getItem(ACCESS) || "{}");
    map[orderNsu] = access;
    sessionStorage.setItem(ACCESS, JSON.stringify(map));
  }

  function accessFor(orderNsu) {
    try {
      return (JSON.parse(sessionStorage.getItem(ACCESS) || "{}"))[orderNsu] || "";
    } catch {
      return "";
    }
  }

  function fileToData(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("foto"));
      reader.readAsDataURL(file);
    });
  }

  async function sendReceipt(orderNsu, access, file) {
    const data = await fileToData(file);
    await fetch("/api/pedido/receita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ orderNsu, access, data })
    });
  }

  async function paintAccount() {
    const host = document.querySelector("[data-account-page]");
    if (!host) return;
    host.replaceChildren(el("p", "", "Abrindo a conta…"));
    let data = { customer: null, orders: [] };
    try {
      const response = await fetch("/api/conta", { credentials: "same-origin" });
      data = await response.json();
    } catch {
      data = { customer: null, orders: [] };
    }
    host.replaceChildren();
    if (!data.customer) {
      host.append(loginForm(host));
      return;
    }
    host.append(el("h2", "", data.customer.name));
    host.append(el("p", "", [data.customer.email, data.customer.whatsapp].filter(Boolean).join(" · ")));
    if (!data.customer.hasPassword) host.append(passwordForm(host));
    host.append(el("h2", "", "Pedidos"));
    if (!data.orders.length) host.append(el("p", "", "Nenhum pedido nesta conta ainda."));
    data.orders.forEach((order) => host.append(orderCard(order)));
    const out = el("button", "btn btn-line", "Sair");
    out.type = "button";
    out.addEventListener("click", async () => {
      await fetch("/api/conta/sair", { method: "POST", credentials: "same-origin", body: "{}" });
      paintAccount();
    });
    host.append(out);
  }

  function loginForm(host) {
    const form = el("form", "buy-form");
    form.append(el("h2", "", "Entrar"), el("p", "", "Use o e-mail e a senha do checkout. Sem senha, o próximo pedido cria a entrada."));
    const grid = el("div", "buy-grid");
    grid.append(field("E-mail", inputOf("email", "email", "username")), field("Senha", inputOf("password", "password", "current-password")));
    const status = el("p", "buy-status", "");
    const button = el("button", "btn btn-dark", "Entrar");
    button.type = "submit";
    form.append(grid, status, button);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      status.textContent = "";
      try {
        const response = await fetch("/api/conta/entrar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ email: formValue(form, "email"), password: formValue(form, "password") })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          status.textContent = data.error || "Não consegui entrar.";
          button.disabled = false;
          return;
        }
        paintAccount();
      } catch {
        status.textContent = "Sem conexão.";
        button.disabled = false;
      }
    });
    return form;
  }

  function passwordForm(host) {
    const form = el("form", "buy-form");
    form.append(el("h2", "", "Criar senha"), el("p", "", "Com a senha, a conta guarda os próximos pedidos."));
    const grid = el("div", "buy-grid");
    const password = inputOf("password", "password", "new-password");
    password.minLength = 6;
    grid.append(field("Senha", password));
    const status = el("p", "buy-status", "");
    const button = el("button", "btn btn-dark", "Guardar senha");
    button.type = "submit";
    form.append(grid, status, button);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const response = await fetch("/api/conta/senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: formValue(form, "password") })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        status.textContent = data.error || "Não consegui guardar a senha.";
        return;
      }
      sessionStorage.removeItem("lfm-set-password");
      if (document.querySelector("[data-account-page]")) paintAccount();
      else status.textContent = "Senha guardada.";
    });
    return form;
  }

  function orderCard(order) {
    const card = el("article", "buy-block");
    card.append(el("h3", "", order.code || "Pedido"), el("p", "", `${STAGE[order.stage] || order.stageLabel || ""} · ${brl(order.cents)}`));
    (order.items || []).forEach((item) => {
      const label = [item.brand, item.name, item.code, item.color].filter(Boolean).join(" ");
      card.append(el("p", "", `${item.qty}× ${label}${item.lensLater ? " · lente a orçar" : ""}`));
    });
    if (order.deliveryLine) card.append(el("p", "", order.deliveryLine));
    if (order.deadline) card.append(el("p", "", `Prazo do laboratório: ${order.deadline}`));
    if (order.tracking) card.append(el("p", "", `Rastreio: ${order.tracking}`));
    if (order.warrantyUntil) card.append(el("p", "", `Garantia da armação até ${order.warrantyUntil}.`));
    if (order.stage === "lente" && !order.lensPaid && order.lensCents) {
      const pay = el("button", "btn btn-dark", `Pagar a lente · ${brl(order.lensCents)}`);
      pay.type = "button";
      pay.addEventListener("click", () => payLens(order, pay));
      card.append(pay);
    }
    const params = new URLSearchParams({ order_nsu: order.orderNsu });
    const link = el("a", "btn btn-line", "Abrir pedido");
    link.href = `/pedido?${params}`;
    card.append(link);
    return card;
  }

  async function payLens(order, button) {
    button.disabled = true;
    const response = await fetch("/api/checkout/lente", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ orderNsu: order.orderNsu, access: accessFor(order.orderNsu) })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.url) {
      button.disabled = false;
      button.textContent = data.error || "Não abriu o pagamento";
      return;
    }
    location.href = data.url;
  }

  async function paintOrderExtra() {
    const host = document.querySelector("[data-order-extra]");
    if (!host) return;
    const params = new URLSearchParams(location.search);
    const orderNsu = params.get("order_nsu") || "";
    if (!orderNsu) return;
    const access = accessFor(orderNsu);
    const response = await fetch(`/api/pedido?orderNsu=${encodeURIComponent(orderNsu)}&access=${encodeURIComponent(access)}`, { credentials: "same-origin" });
    if (!response.ok) return;
    const data = await response.json();
    const order = data.order;
    if (!order) return;
    host.replaceChildren();
    host.append(el("p", "", STAGE[order.stage] || order.stageLabel || ""));
    (order.items || []).forEach((item) => {
      host.append(el("p", "", `${item.qty}× ${[item.name, item.code, item.color].filter(Boolean).join(" ")}${item.lensLater ? " · lente a orçar" : ""}`));
    });
    if (order.deliveryLine) host.append(el("p", "", order.deliveryLine));
    if (order.deadline) host.append(el("p", "", `Prazo do laboratório: ${order.deadline}`));
    if (order.tracking) host.append(el("p", "", `Rastreio: ${order.tracking}`));
    if (order.warrantyUntil) host.append(el("p", "", `Garantia da armação até ${order.warrantyUntil}. O certificado está na página Garantia.`));
    if (order.stage === "receita") host.append(receiptForm(order, access));
    if (order.stage === "lente" && !order.lensPaid) {
      const pay = el("button", "btn btn-dark", `Pagar a lente · ${brl(order.lensCents)}`);
      pay.type = "button";
      pay.addEventListener("click", () => payLens(order, pay));
      host.append(pay);
    }
    if (sessionStorage.getItem("lfm-set-password") === order.orderNsu) host.append(passwordForm(host));
  }

  function receiptForm(order, access) {
    const form = el("form", "buy-form");
    form.append(el("h2", "", "Enviar a receita"));
    const file = document.createElement("input");
    file.type = "file";
    file.accept = "image/jpeg,image/png,image/webp";
    file.required = true;
    const status = el("p", "buy-status", "");
    const button = el("button", "btn btn-dark", "Enviar foto");
    button.type = "submit";
    form.append(field("Foto", file), status, button);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      try {
        await sendReceipt(order.orderNsu, access, file.files[0]);
        status.textContent = "Receita enviada.";
        paintOrderExtra();
      } catch {
        status.textContent = "Não consegui enviar a foto.";
        button.disabled = false;
      }
    });
    return form;
  }

  function initContacts() {
    document.querySelectorAll(".contact-row").forEach((row) => {
      if (row.querySelector("[data-contact-add]")) return;
      const brand = row.closest(".contact-block")?.querySelector("h3")?.textContent?.replace(/\s+/g, " ").trim();
      const name = row.querySelector("span")?.textContent?.replace(/\s+/g, " ").trim();
      if (!brand || !name) return;
      const raw = row.querySelector("b")?.textContent || "";
      const cents = Math.round(Number(raw.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")) * 100) || 0;
      const button = el("button", "contact-add", "No pedido");
      button.type = "button";
      button.dataset.contactAdd = "";
      button.addEventListener("click", () => {
        addContact(brand, name, cents);
        button.textContent = "No carrinho";
      });
      row.append(button);
    });
  }

  function boot() {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/css/cart.css?v=2";
    document.head.append(link);
    mountHeader();
    initContacts();
    paintCartPage();
    paintCheckout();
    paintAccount();
    paintOrderExtra();
    const cart = load();
    if (countPieces(cart)) sync(cart);
  }

  window.LUK_CART = { addProduct, addContact };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
