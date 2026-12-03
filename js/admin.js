const root = document.getElementById("admin");
let products = [];
let draft = null;
let query = "";
let group = "todos";
let status = "";
let view = "painel";
let lens = "";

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
    return `${item.title} ${item.name} ${item.code} ${item.line} ${item.category}`.toLowerCase().includes(q);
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
    })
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
  row.append(visible, name, color);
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

async function openPanel() {
  const data = await api("/api/admin/products");
  products = data.products || [];
  view = "painel";
  lens = "";
  group = "todos";
  query = "";
  draft = null;
  paint();
}

api("/api/admin/session").then(openPanel).catch(() => paintLogin());
