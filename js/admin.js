const root = document.getElementById("admin");
let products = [];
let draft = null;
let query = "";
let group = "todos";
let status = "";
let view = "painel";
let lens = "";
let finance = null;
let financeMonth = "tudo";
let financeBook = "geral";
let financeDraft = null;
let financeStatus = "";

const LENSES = {
  loja: { label: "Na loja", test: (product) => inStore(product) },
  fora: { label: "Fora da loja", test: (product) => offStore(product) },
  venda: { label: "À venda", test: (product) => onSale(product) },
  falta: { label: "Em falta", test: (product) => outOfStock(product) },
  classificar: { label: "A classificar", test: (product) => !inStore(product) && unclassified(product) },
  "sem-nome": { label: "Sem nome", test: (product) => !inStore(product) && unnamed(product) },
  "sem-preco": { label: "Sem preço", test: (product) => !inStore(product) && missingPrice(product) },
  "sem-medidas": { label: "Sem medidas", test: (product) => !inStore(product) && missingMeasures(product) },
  "sem-foto": { label: "Cor visível sem foto", test: (product) => !inStore(product) && colorWithoutPhoto(product) },
  "loja-titulo": { label: "Na loja, sem título", test: (product) => inStore(product) && unnamed(product) },
  "loja-medidas": { label: "Na loja, sem medidas", test: (product) => inStore(product) && missingMeasures(product) },
  "loja-descricao": { label: "Na loja, sem descrição", test: (product) => inStore(product) && missingDescription(product) }
};

function brl(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function cover(product) {
  const visible = (product.variants || []).find((variant) => variant.visible && variant.image);
  return product.image || (visible && visible.image) || "";
}

function storeHref(product) {
  const path = product.category === "Solar"
    ? "/oculos-de-sol"
    : (/clip/i.test(product.category) || product.group === "Clip-on" ? "/acessorios" : "/oculos-de-grau");
  return `${path}?modelo=${encodeURIComponent(product.code)}`;
}

async function api(url, options) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options && options.headers) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Não consegui concluir.");
  return data;
}

function paintLogin(message) {
  const form = el("form", "admin-login");
  form.append(
    el("h1", "", "Luk for Me"),
    el("p", "", "Entre para ver o painel e editar as armações."),
    el("p", "admin-status", message || "")
  );
  const field = el("div", "admin-field");
  const input = document.createElement("input");
  input.type = "password";
  input.name = "password";
  input.required = true;
  input.autocomplete = "current-password";
  input.placeholder = "Senha";
  field.append(input);
  const button = el("button", "btn btn-dark", "Entrar");
  button.type = "submit";
  form.append(field, button);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: input.value }) });
      await openPanel();
    } catch (error) {
      paintLogin(error.message);
    }
  });
  root.replaceChildren(form);
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function inStore(product) {
  return product.published !== false && Number(product.price) >= 1;
}

function offStore(product) {
  return product.published === false;
}

function outOfStock(product) {
  return Boolean(clean(product.note));
}

function onSale(product) {
  return inStore(product) && !outOfStock(product);
}

function unnamed(product) {
  const title = clean(product.title);
  return !title || title.toLowerCase() === "sem nome";
}

function unclassified(product) {
  return [product.group, product.line, product.category].some((value) => clean(value).toLowerCase() === "a classificar");
}

function missingMeasures(product) {
  return !(Number(product.horizontal) > 0 && Number(product.bridge) > 0 && Number(product.temple) > 0);
}

function missingPrice(product) {
  return !(Number(product.price) >= 1);
}

function missingDescription(product) {
  return !clean(product.description);
}

function colorWithoutPhoto(product) {
  return (product.variants || []).some((variant) => variant.visible !== false && !clean(variant.image));
}

function colorCount(product) {
  return (product.variants || []).filter((variant) => variant.visible !== false).length;
}

function countLabel(value) {
  return Number(value || 0).toLocaleString("pt-BR");
}

function matchesLens(product) {
  const rule = LENSES[lens];
  return !rule || rule.test(product);
}

function collectionName(product) {
  return clean(product.group) || "Sem coleção";
}

function filtered() {
  const q = query.trim().toLowerCase();
  return products.filter((item) => {
    if (group !== "todos" && collectionName(item) !== group) return false;
    if (!matchesLens(item)) return false;
    if (!q) return true;
    return `${item.title} ${item.name} ${item.code} ${item.line} ${item.category} ${item.material} ${item.shape} ${item.supplier}`.toLowerCase().includes(q);
  });
}

function showCatalog(next) {
  view = "catalogo";
  draft = null;
  status = "";
  if (next) {
    if ("lens" in next) lens = next.lens;
    if ("group" in next) group = next.group;
    if ("query" in next) query = next.query;
  }
  paint();
}

function collectionRows() {
  const map = new Map();
  products.forEach((product) => {
    const name = collectionName(product);
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(product);
  });
  return [...map.entries()]
    .map(([name, items]) => ({ name, items, queue: name.toLowerCase() === "a classificar" }))
    .sort((a, b) => {
      if (a.queue !== b.queue) return a.queue ? 1 : -1;
      return b.items.length - a.items.length || a.name.localeCompare(b.name, "pt");
    });
}

function openLens(nextLens, nextGroup) {
  showCatalog({ lens: nextLens, group: nextGroup || "todos", query: "" });
}

function paint() {
  if (view === "painel") paintHome();
  else if (view === "financeiro") paintFinance();
  else paintCatalog();
}

function viewButton(label, active, onClick) {
  const button = el("button", "", label);
  button.type = "button";
  button.setAttribute("aria-pressed", String(active));
  button.addEventListener("click", onClick);
  return button;
}

function frame(title, subtitle) {
  const shell = el("div", "admin");
  const bar = el("div", "admin-bar");
  const heading = el("div");
  heading.append(el("h1", "", title), el("p", "", subtitle));
  const nav = el("nav", "admin-nav");
  nav.append(
    viewButton("Painel", view === "painel", () => {
      view = "painel";
      draft = null;
      paint();
    }),
    viewButton("Catálogo", view === "catalogo", () => {
      showCatalog({ lens: "", group: "todos", query: "" });
    }),
    viewButton("Financeiro", view === "financeiro", () => openFinance())
  );
  const logout = el("button", "btn btn-line", "Sair");
  logout.type = "button";
  logout.addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST", body: "{}" });
    draft = null;
    view = "painel";
    lens = "";
    group = "todos";
    query = "";
    paintLogin();
  });
  const end = el("div", "admin-bar-end");
  end.append(nav, logout);
  bar.append(heading, end);
  shell.append(bar);
  return shell;
}

function statCard(value, label, onClick) {
  const button = el("button", "admin-card");
  button.type = "button";
  button.append(el("span", "admin-card-value", countLabel(value)), el("span", "admin-card-label", label));
  button.addEventListener("click", onClick);
  return button;
}

function gapButton(key, label) {
  const button = el("button", "admin-pill");
  button.type = "button";
  const count = products.filter((product) => LENSES[key].test(product)).length;
  button.append(el("strong", "", countLabel(count)), el("span", "", label));
  button.addEventListener("click", () => openLens(key));
  return button;
}

function paintHome() {
  const shell = frame("Painel", "Modelos, coleções e o que ainda falta preencher.");
  const home = el("div", "admin-home");
  const cards = el("div", "admin-cards");
  cards.append(
    statCard(products.length, "No catálogo", () => openLens("", "todos")),
    statCard(products.filter(inStore).length, "Na loja", () => openLens("loja")),
    statCard(products.filter(offStore).length, "Fora da loja", () => openLens("fora"))
  );
  const split = el("div", "admin-card-split");
  split.append(
    statCard(products.filter(onSale).length, "À venda", () => openLens("venda")),
    statCard(products.filter(outOfStock).length, "Em falta", () => openLens("falta"))
  );
  split.querySelectorAll(".admin-card").forEach((button) => button.classList.remove("admin-card"));
  cards.append(split);

  const publish = el("section", "admin-section");
  publish.append(
    el("h2", "", "Para publicar"),
    el("p", "", "Fora da loja. Cada número abre essa lista.")
  );
  const publishRow = el("div", "admin-pills");
  [
    ["classificar", "A classificar"],
    ["sem-nome", "Sem nome"],
    ["sem-preco", "Sem preço"],
    ["sem-medidas", "Sem medidas"],
    ["sem-foto", "Cor visível sem foto"]
  ].forEach(([key, label]) => publishRow.append(gapButton(key, label)));
  publish.append(publishRow);

  const weak = el("section", "admin-section");
  weak.append(
    el("h2", "", "Já na loja"),
    el("p", "", "Já aparecem na vitrine, com a ficha incompleta.")
  );
  const weakRow = el("div", "admin-pills");
  [
    ["loja-titulo", "Sem título"],
    ["loja-medidas", "Sem medidas"],
    ["loja-descricao", "Sem descrição"]
  ].forEach(([key, label]) => weakRow.append(gapButton(key, label)));
  weak.append(weakRow);

  const stock = el("section", "admin-section");
  stock.append(
    el("h2", "", "Por coleção"),
    el("p", "", "Modelos e cores visíveis. Em falta é o aviso da ficha, não a quantidade de peças.")
  );
  stock.append(collectionTable());
  home.append(cards, publish, weak, stock);
  shell.append(home);
  root.replaceChildren(shell);
}

function collectionTable() {
  const wrap = el("div", "admin-table-wrap");
  const table = el("table", "admin-table");
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["Coleção", "Modelos", "Na loja", "Fora da loja", "À venda", "Em falta", "Cores"].forEach((label) => {
    headRow.append(el("th", "", label));
  });
  head.append(headRow);
  const body = document.createElement("tbody");
  collectionRows().forEach((row) => {
    const tr = document.createElement("tr");
    if (row.queue) tr.className = "admin-queue";
    const nameCell = document.createElement("td");
    const nameButton = el("button", "admin-num", row.name);
    nameButton.type = "button";
    nameButton.addEventListener("click", () => openLens("", row.name));
    nameCell.append(nameButton);
    tr.append(nameCell);
    [
      ["", row.items.length],
      ["loja", row.items.filter(inStore).length],
      ["fora", row.items.filter(offStore).length],
      ["venda", row.items.filter(onSale).length],
      ["falta", row.items.filter(outOfStock).length]
    ].forEach(([key, value]) => {
      const cell = document.createElement("td");
      cell.append(countButton(value, () => openLens(key, row.name)));
      tr.append(cell);
    });
    const colors = document.createElement("td");
    colors.append(countButton(row.items.reduce((sum, product) => sum + colorCount(product), 0), () => openLens("", row.name)));
    tr.append(colors);
    body.append(tr);
  });
  table.append(head, body);
  wrap.append(table);
  return wrap;
}

function countButton(value, onClick) {
  const button = el("button", "admin-num", countLabel(value));
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

function paintCatalog() {
  const previousList = root.querySelector(".admin-list");
  const listScroll = previousList ? previousList.scrollTop : 0;
  const pageScroll = window.scrollY;
  const shell = frame("Catálogo", "Um salvamento atualiza a loja e o Google Shopping.");

  const tools = el("div", "admin-tools");
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Buscar código ou nome";
  search.value = query;
  search.addEventListener("input", () => {
    query = search.value;
    paint();
  });
  const select = document.createElement("select");
  const groups = ["todos", ...new Set(products.map(collectionName))];
  groups.forEach((name) => select.append(new Option(name === "todos" ? "Todas as coleções" : name, name)));
  select.value = groups.includes(group) ? group : "todos";
  select.addEventListener("change", () => {
    group = select.value;
    paint();
  });
  const active = [];
  if (group !== "todos") active.push(group);
  if (LENSES[lens]) active.push(LENSES[lens].label);
  const meta = el("p", "admin-meta", active.length ? `${active.join(" · ")} · ${countLabel(filtered().length)} modelos` : `${countLabel(filtered().length)} modelos`);
  tools.append(search, select, meta);
  if (active.length) {
    const clear = el("button", "linkish", "Ver todos");
    clear.type = "button";
    clear.addEventListener("click", () => showCatalog({ lens: "", group: "todos", query: "" }));
    tools.append(clear);
  }

  const layout = el("div", "admin-layout");
  const list = el("div", "admin-list");
  const visible = filtered();
  if (!visible.length) {
    list.append(el("p", "admin-empty", "Nenhuma armação com esse filtro."));
  }
  visible.forEach((product) => {
    const button = el("button", "admin-item");
    button.type = "button";
    button.setAttribute("aria-pressed", String(draft && draft.id === product.id));
    const src = cover(product);
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      button.append(img);
    } else {
      button.append(el("div", "admin-ph"));
    }
    const copy = el("div");
    const photoCount = Array.isArray(product.photos) ? product.photos.length : 0;
    const photoNote = photoCount > 1 ? ` · ${photoCount} fotos` : "";
    copy.append(el("strong", "", product.title || product.name || product.line), el("span", "", `${product.code} · ${product.group}${photoNote}`));
    button.append(copy, el("span", product.published === false ? "admin-pending" : "", product.published === false ? "Sem dados" : brl(product.price)));
    button.addEventListener("click", () => {
      draft = JSON.parse(JSON.stringify(product));
      status = "";
      paint();
    });
    list.append(button);
  });

  const editor = el("div", "admin-editor");
  if (!draft) {
    editor.append(el("h2", "", "Escolha uma armação"), el("p", "admin-meta", "A lista reúne todos os modelos do catálogo."));
  } else {
    editor.append(editorForm());
  }
  layout.append(list, editor);
  shell.append(tools, layout);
  root.replaceChildren(shell);
  if (listScroll) list.scrollTop = listScroll;
  if (pageScroll) window.scrollTo(0, pageScroll);
}

function field(label, node) {
  const wrap = el("div", "admin-field");
  wrap.append(el("label", "", label), node);
  return wrap;
}

function editorForm() {
  const form = document.createElement("form");
  form.append(el("h2", "", draft.title || draft.name || draft.code), el("p", "admin-meta", `${draft.code} · ${draft.line} · ${draft.category} · ${draft.group}`));
  if (draft.published === false) {
    form.append(el("p", "admin-note", "Esta foto ainda não entra na loja nem no Google Shopping. Preencha código, coleção, linha, tipo e preço, e marque para publicar."));
  }

  const photo = el("div", "admin-photo");
  if (draft.image) {
    const img = document.createElement("img");
    img.src = draft.image;
    img.alt = "";
    photo.append(img);
  }
  const photoInput = document.createElement("input");
  photoInput.type = "file";
  photoInput.accept = "image/jpeg,image/png,image/webp";
  photoInput.addEventListener("change", () => uploadInto(photoInput, (image) => {
    draft.image = image;
    status = "Foto enviada. Salve para publicar.";
    paint();
  }));
  photo.append(photoInput);
  form.append(field("Foto", photo));
  const angles = Array.isArray(draft.photos) ? draft.photos.filter(Boolean) : [];
  if (angles.length > 1) {
    const row = el("div", "admin-angles");
    angles.forEach((src) => {
      const button = el("button", src === draft.image ? "is-cover" : "");
      button.type = "button";
      button.title = src === draft.image ? "Foto principal" : "Usar como foto principal";
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      button.append(img);
      button.addEventListener("click", () => {
        draft.image = src;
        if (draft.variants && draft.variants.length === 1) draft.variants[0].image = src;
        status = "Foto principal trocada. Salve para guardar.";
        paint();
      });
      row.append(button);
    });
    form.append(field("Fotos deste óculos", row));
  }

  const identity = el("div", "admin-grid");
  identity.append(
    textField("Código", "code", 21),
    textField("Coleção", "group", 40),
    textField("Linha", "line", 40),
    textField("Tipo", "category", 40)
  );
  form.append(identity);

  const publish = document.createElement("input");
  publish.type = "checkbox";
  publish.checked = draft.published !== false;
  publish.addEventListener("change", () => {
    draft.published = publish.checked;
    const price = form.querySelector("input[placeholder='Preencha para publicar']");
    if (price) price.required = publish.checked;
  });
  const publishRow = el("label", "admin-publish");
  publishRow.append(publish, document.createTextNode("Aparece na loja"));
  form.append(publishRow);

  const title = document.createElement("input");
  title.value = draft.title || "";
  title.maxLength = 80;
  title.addEventListener("input", () => { draft.title = title.value; });
  const subtitle = document.createElement("input");
  subtitle.value = draft.subtitle || "";
  subtitle.maxLength = 120;
  subtitle.addEventListener("input", () => { draft.subtitle = subtitle.value; });
  const description = document.createElement("textarea");
  description.rows = 4;
  description.maxLength = 800;
  description.value = draft.description || "";
  description.addEventListener("input", () => { draft.description = description.value; });
  form.append(field("Título", title), field("Subtítulo", subtitle), field("Descrição", description));

  const measures = el("div", "admin-grid");
  measures.append(
    measure("Horizontal", "horizontal"),
    measure("Ponte", "bridge"),
    measure("Haste", "temple"),
    priceField()
  );
  form.append(measures, el("p", "admin-meta", "Medidas em milímetros. Ponte, haste e horizontal aparecem na ficha da loja."));
  form.append(el("h2", "", "Ficha interna"), el("p", "admin-meta", "Custo e características ficam no admin. A loja não mostra."));
  const internal = el("div", "admin-grid");
  internal.append(costField(), textField("Material", "material", 40), textField("Formato", "shape", 40), textField("Público", "audience", 40));
  const internalMore = el("div", "admin-grid");
  internalMore.append(textField("Fornecedor", "supplier", 40), textField("Tamanho", "fit", 8), textField("Detalhe", "detail", 80), textField("Pedir", "reorder", 20));
  form.append(internal, internalMore);

  form.append(el("h2", "", "Cores"));
  const colors = el("div", "admin-colors");
  draft.variants.forEach((variant, index) => colors.append(colorRow(variant, index)));
  form.append(colors);
  const add = el("button", "linkish", "Adicionar cor");
  add.type = "button";
  add.addEventListener("click", () => {
    draft.variants.push({ name: `C${draft.variants.length + 1}`, image: "", color: "#8a6844", visible: true });
    paint();
  });
  form.append(add);

  const actions = el("div", "admin-actions");
  const save = el("button", "btn btn-dark", "Salvar");
  save.type = "submit";
  const view = el("a", "btn btn-line", "Ver na loja");
  view.href = storeHref(draft);
  view.target = "_blank";
  const removeButton = el("button", "linkish admin-delete", "Excluir");
  removeButton.type = "button";
  removeButton.addEventListener("click", async () => {
    const label = draft.title && draft.title !== "Sem nome" ? `${draft.title} (${draft.code})` : draft.code;
    if (!window.confirm(`Excluir ${label}? A armação sai do admin e da loja.`)) return;
    removeButton.disabled = true;
    try {
      await api(`/api/admin/products/${encodeURIComponent(draft.id)}`, { method: "DELETE" });
      products = products.filter((item) => item.id !== draft.id);
      draft = null;
      status = "";
    } catch (error) {
      status = error.message;
    }
    paint();
  });
  actions.append(save, view, removeButton, el("p", "admin-status", status));
  form.append(actions);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    status = "Salvando…";
    try {
      const data = await api(`/api/admin/products/${encodeURIComponent(draft.id)}`, {
        method: "PUT",
        body: JSON.stringify(draft)
      });
      const index = products.findIndex((item) => item.id === data.product.id);
      if (index >= 0) products[index] = data.product;
      draft = JSON.parse(JSON.stringify(data.product));
      status = "Salvo na loja e no Google Shopping.";
    } catch (error) {
      status = error.message;
    }
    paint();
  });
  return form;
}

function textField(label, key, max) {
  const input = document.createElement("input");
  input.maxLength = max;
  input.value = draft[key] || "";
  input.addEventListener("input", () => { draft[key] = input.value; });
  return field(label, input);
}

function measure(label, key) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.max = "200";
  input.inputMode = "numeric";
  input.value = draft[key] || "";
  input.addEventListener("input", () => { draft[key] = input.value; });
  return field(label, input);
}

function priceField() {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.step = "0.01";
  input.required = draft.published !== false;
  input.value = draft.price ? draft.price : "";
  input.placeholder = "Preencha para publicar";
  input.addEventListener("input", () => { draft.price = Number(input.value); });
  const wrap = field("Preço", input);
  wrap.classList.add("span-2");
  return wrap;
}

function colorRow(variant, index) {
  const row = el("div", "admin-color");
  const visible = document.createElement("input");
  visible.type = "checkbox";
  visible.checked = variant.visible !== false;
  visible.title = "Aparece para escolher";
  visible.addEventListener("change", () => { variant.visible = visible.checked; });
  const name = document.createElement("input");
  name.value = variant.name || "";
  name.placeholder = "Nome da cor";
  name.addEventListener("input", () => { variant.name = name.value; });
  const label = document.createElement("input");
  label.value = variant.label || "";
  label.placeholder = "Descrição da cor";
  label.addEventListener("input", () => { variant.label = label.value; });
  const color = document.createElement("input");
  color.type = "color";
  color.value = /^#[0-9a-fA-F]{6}$/.test(variant.color || "") ? variant.color : "#8a6844";
  color.addEventListener("input", () => { variant.color = color.value; });
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "image/jpeg,image/png,image/webp";
  file.addEventListener("change", () => uploadInto(file, (image) => {
    variant.image = image;
    if (!draft.image) draft.image = image;
    status = "Foto da cor enviada. Salve para publicar.";
    paint();
  }));
  const remove = el("button", "linkish", "Tirar");
  remove.type = "button";
  remove.addEventListener("click", () => {
    draft.variants.splice(index, 1);
    paint();
  });
  row.append(visible, name, label, color);
  if (variant.image) {
    const img = document.createElement("img");
    img.src = variant.image;
    img.alt = "";
    row.append(img);
  }
  row.append(file, remove);
  return row;
}

function uploadInto(input, done) {
  const file = input.files && input.files[0];
  if (!file || !draft) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = await api("/api/admin/upload", {
        method: "POST",
        body: JSON.stringify({ code: draft.code, name: file.name, mime: file.type, data: reader.result })
      });
      done(data.image);
    } catch (error) {
      status = error.message;
      paint();
    }
  };
  reader.readAsDataURL(file);
}

function openFinance() {
  view = "financeiro";
  draft = null;
  financeDraft = null;
  financeStatus = "";
  paint();
}

function financeKeep(date) {
  return financeMonth === "tudo" || String(date || "").slice(0, 7) === financeMonth;
}

function financeView() {
  const book = finance || { sales: [], purchases: [], statement: [], stock: [], tasks: [], months: ["tudo"] };
  const sales = book.sales.filter((item) => financeKeep(item.date));
  const payments = book.purchases.filter((item) => item.source !== "item" && financeKeep(item.date));
  const items = book.purchases.filter((item) => item.source === "item");
  const statement = book.statement.filter((item) => financeKeep(item.date));
  return { sales, payments, items, statement, stock: book.stock, tasks: book.tasks, months: book.months || ["tudo"] };
}

function sumBy(list, pick) {
  return list.reduce((sum, item) => sum + Number(pick(item) || 0), 0);
}

function spendKind(record) {
  const text = `${record.category || ""} ${record.description || ""} ${record.supplier || ""} ${record.note || ""}`.toLowerCase();
  if (/imposto|tribut|\bdas\b|simples nacional|\bicms\b|\biss\b|\binss\b|\bfgts\b|\birpj\b|\bcsll\b|cofins|\bpis\b/.test(text)) return "imposto";
  if (/custo fixo|aluguel|sal[aá]rio|pr[oó]-?labore|energia|\bluz\b|[aá]gua|internet|contador|condom[ií]nio|telefone/.test(text)) return "fixo";
  return "outro";
}

function stockLines(stock) {
  const dated = [...new Set(stock.map((item) => item.snapshot).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)))].sort();
  const snapshot = dated.length ? dated[dated.length - 1] : (stock[0] && stock[0].snapshot) || "";
  return (snapshot ? stock.filter((item) => item.snapshot === snapshot) : stock)
    .filter((item) => !/^total$/i.test(item.item));
}

function latestCountDate(stock) {
  const dated = [...new Set((stock || []).map((item) => item.snapshot).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)))].sort();
  if (dated.length) return dated[dated.length - 1];
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function financeCards(rows) {
  if (financeBook === "vendas") {
    const open = rows.sales.filter((item) => item.status === "a-pagar");
    return [
      [countLabel(rows.sales.length), "Vendas"],
      [brl(sumBy(rows.sales, (item) => item.gross)), "Vendido"],
      [brl(sumBy(rows.sales, (item) => item.received)), "Recebido"],
      [brl(sumBy(open, (item) => item.gross)), "A receber"],
      [brl(sumBy(rows.sales, (item) => item.fee)), "Taxa"]
    ];
  }
  if (financeBook === "compras") {
    const installment = rows.payments.filter((item) => item.installments);
    const cash = rows.payments.filter((item) => !item.installments);
    const categories = new Set(rows.payments.map((item) => item.category).filter(Boolean));
    return [
      [countLabel(rows.payments.length), "Compras"],
      [brl(sumBy(rows.payments, (item) => item.total)), "Pago"],
      [brl(sumBy(installment, (item) => item.total)), "Parcelado"],
      [brl(sumBy(cash, (item) => item.total)), "À vista"],
      [countLabel(categories.size), "Categorias"]
    ];
  }
  if (financeBook === "itens") {
    const categories = new Set(rows.items.map((item) => item.category).filter(Boolean));
    return [
      [countLabel(rows.items.length), "Itens"],
      [brl(sumBy(rows.items, (item) => item.total)), "Total"],
      [countLabel(sumBy(rows.items, (item) => item.quantity)), "Unidades"],
      [countLabel(categories.size), "Categorias"],
      [countLabel(rows.items.filter((item) => item.checked).length), "Conferidos"]
    ];
  }
  if (financeBook === "extrato") {
    const inbound = sumBy(rows.statement.filter((item) => item.direction === "Entrada"), (item) => item.amount);
    const outbound = sumBy(rows.statement.filter((item) => item.direction !== "Entrada"), (item) => item.amount);
    return [
      [brl(inbound), "Entradas"],
      [brl(outbound), "Saídas"],
      [brl(inbound - outbound), "Saldo"],
      [countLabel(rows.statement.length), "Lançamentos"]
    ];
  }
  if (financeBook === "estoque") {
    const lines = stockLines(rows.stock);
    const pieces = sumBy(lines, (item) => item.quantity);
    const grau = sumBy(lines.filter((item) => /grau/i.test(item.kind)), (item) => item.quantity);
    const solar = sumBy(lines.filter((item) => /solar/i.test(item.kind)), (item) => item.quantity);
    const clip = sumBy(lines.filter((item) => /clip/i.test(item.kind)), (item) => item.quantity);
    return [
      [countLabel(pieces), "Peças"],
      [countLabel(grau), "Grau"],
      [countLabel(solar), "Solar"],
      [countLabel(clip), "Clip-on"],
      [countLabel(pieces - grau - solar - clip), "Outros"]
    ];
  }
  const waiting = rows.tasks.filter((item) => !item.done).length;
  return [
    [countLabel(rows.tasks.length), "Pendências"],
    [countLabel(waiting), "Em aberto"],
    [countLabel(rows.tasks.length - waiting), "Resolvidas"]
  ];
}

function cardRow(cards) {
  const row = el("div", `admin-cards admin-cards-five cols-${cards.length}`);
  cards.forEach(([value, label]) => {
    const card = el("div", "admin-card");
    card.append(el("span", "admin-card-value", value), el("span", "admin-card-label", label));
    row.append(card);
  });
  return row;
}

function overviewPanel(rows) {
  const wrap = el("div", "admin-overview");
  const sold = sumBy(rows.sales, (item) => item.gross);
  const received = sumBy(rows.sales, (item) => item.received);
  const open = sumBy(rows.sales.filter((item) => item.status === "a-pagar"), (item) => item.gross);
  const fees = sumBy(rows.sales, (item) => item.fee);
  const paid = sumBy(rows.payments, (item) => item.total);
  const taxes = sumBy(rows.payments.filter((item) => spendKind(item) === "imposto"), (item) => item.total);
  const fixed = sumBy(rows.payments.filter((item) => spendKind(item) === "fixo"), (item) => item.total);
  const inbound = sumBy(rows.statement.filter((item) => item.direction === "Entrada"), (item) => item.amount);
  const outbound = sumBy(rows.statement.filter((item) => item.direction !== "Entrada"), (item) => item.amount);
  const lines = stockLines(rows.stock);
  const pieces = sumBy(lines, (item) => item.quantity);
  const grau = sumBy(lines.filter((item) => /grau/i.test(item.kind)), (item) => item.quantity);
  const solar = sumBy(lines.filter((item) => /solar/i.test(item.kind)), (item) => item.quantity);
  const clip = sumBy(lines.filter((item) => /clip/i.test(item.kind)), (item) => item.quantity);
  const waiting = rows.tasks.filter((item) => !item.done).length;
  const blocks = [
    ["Vendas", [
      [countLabel(rows.sales.length), "Vendas"],
      [brl(sold), "Vendido"],
      [brl(received), "Recebido"],
      [brl(open), "A receber"],
      [brl(fees), "Taxa"]
    ]],
    ["Gastos", [
      [brl(paid), "Pago"],
      [brl(taxes), "Impostos"],
      [brl(fixed), "Custos fixos"],
      [brl(paid - taxes - fixed), "Demais"]
    ], "Impostos e custos fixos são as compras lançadas com essa categoria."],
    ["Resultado", [
      [brl(received), "Recebido"],
      [brl(paid), "Pago"],
      [brl(received - paid), "Resultado"]
    ]],
    ["Itens de compra", [
      [countLabel(rows.items.length), "Itens"],
      [brl(sumBy(rows.items, (item) => item.total)), "Total"],
      [countLabel(sumBy(rows.items, (item) => item.quantity)), "Unidades"]
    ], "Lista sem data. Não entra no resultado."],
    ["Extrato", [
      [brl(inbound), "Entradas"],
      [brl(outbound), "Saídas"],
      [brl(inbound - outbound), "Saldo"],
      [countLabel(rows.statement.length), "Lançamentos"]
    ]],
    ["Estoque", [
      [countLabel(pieces), "Peças"],
      [countLabel(grau), "Grau"],
      [countLabel(solar), "Solar"],
      [countLabel(clip), "Clip-on"],
      [countLabel(pieces - grau - solar - clip), "Outros"]
    ]],
    ["Pendências", [
      [countLabel(rows.tasks.length), "Pendências"],
      [countLabel(waiting), "Em aberto"],
      [countLabel(rows.tasks.length - waiting), "Resolvidas"]
    ]]
  ];
  blocks.forEach(([title, cards, note]) => {
    const block = el("div", "admin-block");
    block.append(el("h3", "", title));
    if (note) block.append(el("p", "", note));
    block.append(cardRow(cards));
    wrap.append(block);
  });
  return wrap;
}

function showDay(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "—";
}

function financeTable(headers, records, fill) {
  const wrap = el("div", "admin-table-wrap");
  const table = el("table", "admin-table admin-table-plain");
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  headers.forEach((label) => headRow.append(el("th", "", label)));
  head.append(headRow);
  const body = document.createElement("tbody");
  records.forEach((record) => body.append(fill(record)));
  table.append(head, body);
  wrap.append(table);
  return wrap;
}

function cellText(value) {
  const cell = document.createElement("td");
  cell.textContent = value || "—";
  return cell;
}

function cellMoney(value) {
  const cell = document.createElement("td");
  cell.className = "num";
  cell.textContent = value == null || value === "" ? "—" : brl(value);
  return cell;
}

async function reloadFinance(next) {
  finance = next;
  financeDraft = null;
  paint();
}

function paintFinance() {
  const pageScroll = window.scrollY;
  const rows = financeView();
  const totals = financeCards(rows);
  const shell = frame("Financeiro", "Vendas, compras e o que a planilha já tinha. A exportação sai em Excel.");
  const tools = el("div", "admin-tools");
  const month = document.createElement("select");
  rows.months.forEach((value) => month.append(new Option(value === "tudo" ? "Tudo" : value, value)));
  if (!rows.months.includes(financeMonth)) financeMonth = "tudo";
  month.value = financeMonth;
  month.addEventListener("change", () => {
    financeMonth = month.value;
    paint();
  });
  const books = el("div", "admin-books");
  [
    ["geral", "Geral"],
    ["vendas", "Vendas"],
    ["compras", "Compras"],
    ["itens", "Itens"],
    ["extrato", "Extrato"],
    ["estoque", "Estoque"],
    ["pendencias", "Pendências"]
  ].forEach(([key, label]) => {
    books.append(viewButton(label, financeBook === key, () => {
      financeBook = key;
      financeDraft = null;
      financeStatus = "";
      paint();
    }));
  });
  const download = el("button", "btn btn-line", "Exportar Excel");
  download.type = "button";
  download.addEventListener("click", exportFinance);
  tools.append(month, books, download);

  const cards = financeBook === "geral" ? null : cardRow(totals);

  const section = el("section", "admin-section");
  if (!finance) {
    section.append(el("p", "", "Não consegui abrir o financeiro."));
  } else if (financeBook === "geral") {
    section.append(el("h2", "", "Painel geral"), el("p", "", "Todos os números do período. Estoque e pendências são a situação atual."));
    section.append(overviewPanel(rows));
  } else if (financeBook === "vendas") {
    section.append(el("h2", "", "Vendas"), el("p", "", `${rows.sales.length} no período. A receber continua em aberto.`));
    section.append(rows.sales.length ? salesTable(rows.sales) : el("p", "admin-empty", "Nenhuma venda nesse período."));
    section.append(saleForm());
  } else if (financeBook === "compras") {
    section.append(el("h2", "", "Compras"), el("p", "", "Pagamentos com data. Entram no resultado do período."));
    section.append(rows.payments.length ? purchaseTable(rows.payments) : el("p", "admin-empty", "Nenhuma compra nesse período."));
    section.append(purchaseForm());
  } else if (financeBook === "itens") {
    section.append(el("h2", "", "Itens de compra"), el("p", "", "Lista detalhada, sem data. Não entra no resultado para não contar duas vezes."));
    section.append(rows.items.length ? purchaseTable(rows.items) : el("p", "admin-empty", "Nenhum item."));
    section.append(purchaseForm("item"));
  } else if (financeBook === "extrato") {
    section.append(el("h2", "", "Extrato"), el("p", "", "Conferência do banco. Não soma de novo nas vendas."));
    section.append(rows.statement.length ? statementTable(rows.statement) : el("p", "admin-empty", "Nenhum lançamento nesse período."));
    section.append(statementForm());
  } else if (financeBook === "estoque") {
    section.append(el("h2", "", "Estoque"), el("p", "", "Contagem da planilha, não a quantidade de cada armação."));
    section.append(stockTable(rows.stock));
    section.append(stockForm());
  } else {
    const open = rows.tasks.filter((task) => !task.done).length;
    section.append(el("h2", "", "Pendências"), el("p", "", `${open} em aberto.`));
    section.append(taskTable(rows.tasks));
    section.append(taskForm());
  }
  if (financeStatus) section.append(el("p", "admin-status", financeStatus));
  shell.append(tools);
  if (cards) shell.append(cards);
  shell.append(section);
  root.replaceChildren(shell);
  if (pageScroll) window.scrollTo(0, pageScroll);
}

function isLaboratory(item) {
  const kind = String(item.item || "").toLowerCase();
  const reference = String(item.reference || "").toLowerCase();
  if (/solimax|espace|essilor|zeiss|hoya/.test(reference)) return true;
  return /^lente\b|adapta/.test(kind);
}

function saleParts(sale) {
  const frames = [];
  const labs = [];
  for (const item of sale.items || []) {
    if (isLaboratory(item)) {
      const label = [item.reference || item.item, item.color].filter(Boolean).join(" ");
      if (label) labs.push(label);
      continue;
    }
    if (!item.reference) continue;
    frames.push([item.reference, item.color].filter(Boolean).join(" "));
  }
  return { reference: frames.join("\n"), laboratory: labs.join("\n") };
}

function cellLines(value) {
  const cell = document.createElement("td");
  cell.className = "lines";
  cell.textContent = value || "—";
  return cell;
}

function salesTable(records) {
  return financeTable(["Data", "Nome", "Referência", "Laboratório", "Pagamento", "Venda", "Recebido", ""], records, (sale) => {
    const tr = document.createElement("tr");
    if (sale.status === "a-pagar") tr.className = "admin-due";
    if (financeDraft && financeDraft.id === sale.id) tr.classList.add("admin-editing");
    const parts = saleParts(sale);
    tr.append(
      cellText(showDay(sale.date)),
      cellText(sale.customer),
      cellLines(parts.reference),
      cellLines(parts.laboratory),
      cellText(sale.payment),
      cellMoney(sale.gross),
      cellMoney(sale.status === "a-pagar" ? null : sale.received)
    );
    tr.append(actionCell(() => beginEdit("venda", sale), () => removeEntry(`/api/admin/finance/sales/${encodeURIComponent(sale.id)}`)));
    return tr;
  });
}

function purchaseTable(records) {
  return financeTable(["Data", "Categoria", "Descrição", "Total", "Pagamento", ""], records, (purchase) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === purchase.id) tr.classList.add("admin-editing");
    const who = [purchase.supplier, purchase.description].filter(Boolean).join(" · ");
    const payment = purchase.installments ? `${purchase.payment} · ${purchase.installments}x` : purchase.payment;
    tr.append(cellText(purchase.date ? showDay(purchase.date) : ""), cellText(purchase.category), cellText(who), cellMoney(purchase.total), cellText(payment));
    tr.append(actionCell(
      () => beginEdit(purchase.source === "item" ? "item" : "compra", purchase),
      () => removeEntry(`/api/admin/finance/purchases/${encodeURIComponent(purchase.id)}`)
    ));
    return tr;
  });
}

function statementTable(records) {
  return financeTable(["Data", "Direção", "Onde", "Valor", "Obs", ""], records, (line) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === line.id) tr.classList.add("admin-editing");
    tr.append(cellText(showDay(line.date)), cellText(line.direction), cellText(line.place || line.description), cellMoney(line.amount), cellText(line.note));
    tr.append(actionCell(() => beginEdit("extrato", line), () => removeEntry(`/api/admin/finance/statements/${encodeURIComponent(line.id)}`)));
    return tr;
  });
}

function stockTable(records) {
  return financeTable(["Referência", "Item", "Qtd", "Público", "Material", "Tipo", ""], records, (line) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === line.id) tr.classList.add("admin-editing");
    const qty = document.createElement("td");
    qty.className = "num";
    qty.textContent = countLabel(line.quantity);
    tr.append(cellText(line.snapshot), cellText(line.item), qty, cellText(line.audience), cellText(line.material), cellText(line.kind || line.note));
    tr.append(actionCell(() => beginEdit("estoque", line), () => removeEntry(`/api/admin/finance/stock/${encodeURIComponent(line.id)}`)));
    return tr;
  });
}

function taskTable(records) {
  return financeTable(["", "Pendência", "Obs", ""], records, (task) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === task.id) tr.classList.add("admin-editing");
    const box = document.createElement("td");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = task.done;
    input.addEventListener("change", () => toggleTask(task, input.checked));
    box.append(input);
    tr.append(box, cellText(task.title), cellText(task.note));
    tr.append(actionCell(() => beginEdit("pendencia", task), () => removeEntry(`/api/admin/finance/tasks/${encodeURIComponent(task.id)}`)));
    return tr;
  });
}

function actionCell(onEdit, onDelete) {
  const cell = document.createElement("td");
  cell.className = "admin-actions";
  const edit = el("button", "linkish", "Editar");
  edit.type = "button";
  edit.addEventListener("click", onEdit);
  const remove = el("button", "linkish", "Excluir");
  remove.type = "button";
  remove.addEventListener("click", onDelete);
  cell.append(edit, remove);
  return cell;
}

function beginEdit(kind, record) {
  financeDraft = JSON.parse(JSON.stringify(record));
  financeDraft.kind = kind;
  financeStatus = "";
  paint();
  const form = document.querySelector(".admin-finance-form");
  if (form) form.scrollIntoView({ block: "start" });
}

function editing(kind) {
  return financeDraft && financeDraft.kind === kind ? financeDraft : null;
}

function repeatLines(host, rows, blank, draw, seed) {
  const paintRows = () => {
    host.replaceChildren();
    rows.forEach((row, index) => {
      const line = el("div", "admin-line");
      draw(line, row);
      const remove = el("button", "linkish", "Tirar");
      remove.type = "button";
      remove.addEventListener("click", () => {
        rows.splice(index, 1);
        if (!rows.length) rows.push(blank());
        paintRows();
      });
      line.append(remove);
      host.append(line);
    });
    const add = el("button", "btn btn-line", "Adicionar item");
    add.type = "button";
    add.addEventListener("click", () => {
      const previous = rows[rows.length - 1];
      rows.push(seed ? seed(previous) : blank());
      paintRows();
    });
    host.append(add);
  };
  paintRows();
}

function formButtons(label) {
  const row = el("div", "admin-form-actions");
  const save = el("button", "btn btn-dark", label);
  save.type = "submit";
  row.append(save);
  if (financeDraft) {
    const cancel = el("button", "btn btn-line", "Cancelar");
    cancel.type = "button";
    cancel.addEventListener("click", () => {
      financeDraft = null;
      financeStatus = "";
      paint();
    });
    row.append(cancel);
  }
  return { row, save };
}

function numOrNull(value) {
  return value === "" || value == null ? null : Number(value);
}

function financeField(label, node) {
  return field(label, node);
}

function inputOf(value, onInput, type) {
  const input = document.createElement("input");
  input.type = type || "text";
  if (type === "number") {
    input.step = "0.01";
    input.min = "0";
  }
  input.value = value == null ? "" : value;
  input.addEventListener("input", () => onInput(input.value));
  return input;
}

function blankSaleItem() {
  return { item: "", reference: "", color: "", price: "", discount: "" };
}

function saleItemState(item) {
  return {
    item: item && item.item || "",
    reference: item && item.reference || "",
    color: item && item.color || "",
    price: item && item.price != null ? item.price : "",
    discount: item && item.discount != null ? item.discount : ""
  };
}

function saleForm() {
  const draftSale = editing("venda");
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", draftSale ? "Editar venda" : "Nova venda"));
  const state = {
    date: draftSale ? draftSale.date : "",
    place: draftSale ? draftSale.place : "",
    customer: draftSale ? draftSale.customer : "",
    payment: draftSale ? draftSale.payment : "",
    gross: draftSale ? draftSale.gross : "",
    fee: draftSale ? draftSale.fee : "",
    note: draftSale ? draftSale.note : "",
    status: draftSale ? draftSale.status : "recebido",
    items: (draftSale && draftSale.items.length ? draftSale.items : [blankSaleItem()]).map(saleItemState)
  };
  const grid = el("div", "admin-grid");
  grid.append(
    financeField("Data", inputOf(state.date, (value) => { state.date = value; }, "date")),
    financeField("Nome", inputOf(state.customer, (value) => { state.customer = value; })),
    financeField("Onde entrou", inputOf(state.place, (value) => { state.place = value; })),
    financeField("Pagamento", inputOf(state.payment, (value) => { state.payment = value; }))
  );
  const money = el("div", "admin-grid");
  money.append(
    financeField("Venda", inputOf(state.gross, (value) => { state.gross = value; }, "number")),
    financeField("Taxa", inputOf(state.fee, (value) => { state.fee = value; }, "number")),
    financeField("Obs", inputOf(state.note, (value) => { state.note = value; }))
  );
  const open = document.createElement("input");
  open.type = "checkbox";
  open.checked = state.status === "a-pagar";
  open.addEventListener("change", () => { state.status = open.checked ? "a-pagar" : "recebido"; });
  const openRow = el("label", "admin-publish");
  openRow.append(open, document.createTextNode("Ainda não recebido"));
  const lines = el("div", "admin-lines");
  const kinds = document.createElement("datalist");
  kinds.id = "finance-item-kinds";
  ["Armação", "Lente", "Acessório", "Spray", "Estojo"].forEach((name) => kinds.append(new Option(name, name)));
  form.append(grid, money, openRow, el("p", "", "Itens desta venda. Dá para colocar armação, lente e o que mais entrou junto."), lines, kinds);
  repeatLines(lines, state.items, blankSaleItem, (line, item) => {
    const kind = inputOf(item.item, (value) => { item.item = value; });
    kind.setAttribute("list", "finance-item-kinds");
    line.append(
      financeField("Item", kind),
      financeField("Referência", inputOf(item.reference, (value) => { item.reference = value; })),
      financeField("Cor", inputOf(item.color, (value) => { item.color = value; })),
      financeField("Preço", inputOf(item.price, (value) => { item.price = value; }, "number")),
      financeField("Desconto", inputOf(item.discount, (value) => { item.discount = value; }, "number"))
    );
  });
  const { row, save } = formButtons(draftSale ? "Guardar venda" : "Lançar venda");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    try {
      const payload = await api("/api/admin/finance/sales", {
        method: "POST",
        body: JSON.stringify({
          id: draftSale ? draftSale.id : undefined,
          date: state.date,
          place: state.place,
          customer: state.customer,
          payment: state.payment,
          gross: Number(state.gross || 0),
          fee: Number(state.fee || 0),
          note: state.note,
          status: state.status,
          items: state.items.filter((item) => item.item || item.reference).map((item) => ({
            item: item.item,
            reference: item.reference,
            color: item.color,
            price: Number(item.price || 0),
            discount: Number(item.discount || 0),
            note: ""
          }))
        })
      });
      financeStatus = draftSale ? "Venda atualizada." : "Venda lançada.";
      await reloadFinance(payload.finance);
    } catch (error) {
      financeStatus = error.message;
      paint();
    }
  });
  return form;
}

function categoryInput(row) {
  const input = inputOf(row.category, (value) => { row.category = value; });
  input.setAttribute("list", "finance-categories");
  return input;
}

function attachCategories(form) {
  const list = document.createElement("datalist");
  list.id = "finance-categories";
  const known = ["Imposto", "Custo fixo", "Armação", "Lente", "Acessórios", "Mobiliário", "Uso da ótica/Oficina", "Lojinha"];
  const current = ((finance && finance.purchases) || []).map((item) => item.category).filter(Boolean);
  [...new Set([...known, ...current])].sort((a, b) => a.localeCompare(b, "pt")).forEach((name) => {
    list.append(new Option(name, name));
  });
  form.append(list);
}

function blankPurchase() {
  return { date: "", supplier: "", description: "", category: "", quantity: "", unit: "", total: "", payment: "", installments: "", note: "" };
}

function purchaseState(record) {
  return {
    date: record.date || "",
    supplier: record.supplier || "",
    description: record.description || "",
    category: record.category || "",
    quantity: record.quantity == null ? "" : record.quantity,
    unit: record.unit == null ? "" : record.unit,
    total: record.total == null ? "" : record.total,
    payment: record.payment || "",
    installments: record.installments == null ? "" : record.installments,
    note: record.note || ""
  };
}

function purchaseForm(kind) {
  const source = kind === "item" ? "item" : "pagamento";
  const current = editing(kind === "item" ? "item" : "compra");
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? (source === "item" ? "Editar item" : "Editar compra") : (source === "item" ? "Novo item" : "Nova compra")));
  const rows = [current ? purchaseState(current) : blankPurchase()];
  attachCategories(form);
  const lines = el("div", "admin-lines");
  form.append(el("p", "", source === "item" ? "Cada linha é um item. Dá para lançar vários de uma vez." : "Cada linha é um pagamento. Dá para lançar vários de uma vez."), lines);
  repeatLines(lines, rows, blankPurchase, (line, row) => {
    const fields = [];
    if (source !== "item") fields.push(financeField("Data", inputOf(row.date, (value) => { row.date = value; }, "date")));
    fields.push(
      financeField("Descrição", inputOf(row.description, (value) => { row.description = value; })),
      financeField("Categoria", categoryInput(row)),
      financeField("Fornecedor", inputOf(row.supplier, (value) => { row.supplier = value; })),
      financeField("Quantidade", inputOf(row.quantity, (value) => { row.quantity = value; }, "number")),
      financeField("Preço un", inputOf(row.unit, (value) => { row.unit = value; }, "number")),
      financeField("Total", inputOf(row.total, (value) => { row.total = value; }, "number"))
    );
    if (source !== "item") {
      fields.push(
        financeField("Pagamento", inputOf(row.payment, (value) => { row.payment = value; })),
        financeField("Parcelas", inputOf(row.installments, (value) => { row.installments = value; }, "number"))
      );
    }
    fields.push(financeField("Obs", inputOf(row.note, (value) => { row.note = value; })));
    line.append(...fields);
  }, (previous) => ({ ...blankPurchase(), date: previous.date, supplier: previous.supplier, payment: previous.payment, category: previous.category }));
  const { row, save } = formButtons(current ? "Guardar" : (source === "item" ? "Lançar item" : "Lançar compra"));
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.description || entry.total);
    try {
      let payload = null;
      for (let index = 0; index < filled.length; index += 1) {
        const entry = filled[index];
        payload = await api("/api/admin/finance/purchases", {
          method: "POST",
          body: JSON.stringify({
            id: index === 0 && current ? current.id : undefined,
            source,
            date: entry.date,
            supplier: entry.supplier,
            description: entry.description,
            category: entry.category,
            quantity: numOrNull(entry.quantity),
            unit: numOrNull(entry.unit),
            total: Number(entry.total || 0),
            payment: entry.payment,
            installments: numOrNull(entry.installments),
            note: entry.note
          })
        });
      }
      financeStatus = current ? "Atualizado." : (filled.length > 1 ? `${filled.length} lançados.` : (source === "item" ? "Item lançado." : "Compra lançada."));
      await reloadFinance(payload.finance);
    } catch (error) {
      financeStatus = error.message;
      paint();
    }
  });
  return form;
}

function blankStatement() {
  return { date: "", direction: "Saída", place: "", amount: "", note: "", side: "" };
}

function statementForm() {
  const current = editing("extrato");
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar lançamento" : "Novo lançamento"));
  const rows = [current ? {
    date: current.date || "",
    direction: current.direction || "Saída",
    place: current.place || current.description || "",
    amount: current.amount == null ? "" : current.amount,
    note: current.note || "",
    side: current.side || ""
  } : blankStatement()];
  const lines = el("div", "admin-lines");
  form.append(el("p", "", "Cada linha é um movimento. Dá para lançar vários de uma vez."), lines);
  repeatLines(lines, rows, blankStatement, (line, row) => {
    const direction = document.createElement("select");
    direction.append(new Option("Saída", "Saída"), new Option("Entrada", "Entrada"));
    direction.value = row.direction || "Saída";
    direction.addEventListener("change", () => { row.direction = direction.value; });
    line.append(
      financeField("Data", inputOf(row.date, (value) => { row.date = value; }, "date")),
      financeField("Direção", direction),
      financeField("Onde", inputOf(row.place, (value) => { row.place = value; })),
      financeField("Valor", inputOf(row.amount, (value) => { row.amount = value; }, "number")),
      financeField("Obs", inputOf(row.note, (value) => { row.note = value; }))
    );
  }, (previous) => ({ ...blankStatement(), date: previous.date, direction: previous.direction }));
  const { row, save } = formButtons(current ? "Guardar lançamento" : "Lançar no extrato");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.place || entry.amount);
    try {
      let payload = null;
      for (let index = 0; index < filled.length; index += 1) {
        const entry = filled[index];
        payload = await api("/api/admin/finance/statements", {
          method: "POST",
          body: JSON.stringify({
            id: index === 0 && current ? current.id : undefined,
            date: entry.date,
            direction: entry.direction,
            place: entry.place,
            amount: Number(entry.amount || 0),
            note: entry.note,
            side: index === 0 && current ? current.side : undefined
          })
        });
      }
      financeStatus = current ? "Lançamento atualizado." : (filled.length > 1 ? `${filled.length} lançamentos no extrato.` : "Lançamento no extrato.");
      await reloadFinance(payload.finance);
    } catch (error) {
      financeStatus = error.message;
      paint();
    }
  });
  return form;
}

function blankStock(snapshot) {
  return { snapshot: snapshot || latestCountDate(finance && finance.stock), item: "", quantity: "", audience: "", material: "", kind: "" };
}

function stockForm() {
  const current = editing("estoque");
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar contagem" : "Nova contagem"));
  const rows = [current ? {
    snapshot: current.snapshot || "",
    item: current.item || "",
    quantity: current.quantity == null ? "" : current.quantity,
    audience: current.audience || "",
    material: current.material || "",
    kind: current.kind || ""
  } : blankStock()];
  const lines = el("div", "admin-lines");
  form.append(el("p", "", "Cada linha é um item da contagem. Dá para lançar vários de uma vez."), lines);
  repeatLines(lines, rows, () => blankStock(rows[0] && rows[0].snapshot), (line, row) => {
    line.append(
      financeField("Contagem", inputOf(row.snapshot, (value) => { row.snapshot = value; }, /^\d{4}-\d{2}-\d{2}$/.test(row.snapshot) || !row.snapshot ? "date" : "text")),
      financeField("Item", inputOf(row.item, (value) => { row.item = value; })),
      financeField("Quantidade", inputOf(row.quantity, (value) => { row.quantity = value; }, "number")),
      financeField("Público", inputOf(row.audience, (value) => { row.audience = value; })),
      financeField("Material", inputOf(row.material, (value) => { row.material = value; })),
      financeField("Tipo", inputOf(row.kind, (value) => { row.kind = value; }))
    );
  }, (previous) => blankStock(previous.snapshot));
  const { row, save } = formButtons(current ? "Guardar contagem" : "Lançar no estoque");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.item);
    try {
      let payload = null;
      for (let index = 0; index < filled.length; index += 1) {
        const entry = filled[index];
        payload = await api("/api/admin/finance/stock", {
          method: "POST",
          body: JSON.stringify({
            id: index === 0 && current ? current.id : undefined,
            snapshot: entry.snapshot,
            item: entry.item,
            quantity: entry.quantity === "" ? 0 : Number(entry.quantity),
            audience: entry.audience,
            material: entry.material,
            kind: entry.kind
          })
        });
      }
      financeStatus = current ? "Contagem atualizada." : (filled.length > 1 ? `${filled.length} itens no estoque.` : "Item no estoque.");
      await reloadFinance(payload.finance);
    } catch (error) {
      financeStatus = error.message;
      paint();
    }
  });
  return form;
}

function blankTask() {
  return { title: "", note: "" };
}

function taskForm() {
  const current = editing("pendencia");
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar pendência" : "Nova pendência"));
  const rows = [current ? { title: current.title || "", note: current.note || "" } : blankTask()];
  const lines = el("div", "admin-lines");
  form.append(el("p", "", "Cada linha é uma pendência. Dá para lançar várias de uma vez."), lines);
  repeatLines(lines, rows, blankTask, (line, row) => {
    line.append(
      financeField("Pendência", inputOf(row.title, (value) => { row.title = value; })),
      financeField("Obs", inputOf(row.note, (value) => { row.note = value; }))
    );
  });
  const { row, save } = formButtons(current ? "Guardar pendência" : "Lançar pendência");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.title);
    try {
      let payload = null;
      for (let index = 0; index < filled.length; index += 1) {
        const entry = filled[index];
        payload = await api("/api/admin/finance/tasks", {
          method: "POST",
          body: JSON.stringify({
            id: index === 0 && current ? current.id : undefined,
            title: entry.title,
            note: entry.note
          })
        });
      }
      financeStatus = current ? "Pendência atualizada." : (filled.length > 1 ? `${filled.length} pendências lançadas.` : "Pendência lançada.");
      await reloadFinance(payload.finance);
    } catch (error) {
      financeStatus = error.message;
      paint();
    }
  });
  return form;
}

async function removeEntry(url) {
  if (!window.confirm("Excluir este lançamento?")) return;
  try {
    const payload = await api(url, { method: "DELETE" });
    financeStatus = "Lançamento excluído.";
    await reloadFinance(payload.finance);
  } catch (error) {
    financeStatus = error.message;
    paint();
  }
}

async function toggleTask(task, done) {
  try {
    const payload = await api(`/api/admin/finance/tasks/${encodeURIComponent(task.id)}`, {
      method: "POST",
      body: JSON.stringify({ done })
    });
    finance = payload.finance;
    financeStatus = "";
  } catch (error) {
    financeStatus = error.message;
    paint();
  }
}

async function exportFinance() {
  try {
    const response = await fetch(`/api/admin/finance/export?month=${encodeURIComponent(financeMonth)}`, { credentials: "same-origin" });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Não consegui exportar.");
    }
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = financeMonth === "tudo" ? "lukforme-financeiro.xls" : `lukforme-financeiro-${financeMonth}.xls`;
    link.click();
    URL.revokeObjectURL(link.href);
  } catch (error) {
    financeStatus = error.message;
    paint();
  }
}

function costField() {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "0.01";
  input.placeholder = "Só no admin";
  input.value = draft.cost != null && draft.cost !== "" ? draft.cost : "";
  input.addEventListener("input", () => { draft.cost = input.value === "" ? null : Number(input.value); });
  return field("Custo", input);
}

async function openPanel() {
  const data = await api("/api/admin/products");
  products = data.products || [];
  finance = await api("/api/admin/finance").catch(() => null);
  view = "painel";
  lens = "";
  group = "todos";
  query = "";
  draft = null;
  paint();
}

api("/api/admin/session").then(openPanel).catch(() => paintLogin());
