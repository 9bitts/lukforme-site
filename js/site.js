const settings = window.LUK_SETTINGS && typeof window.LUK_SETTINGS === "object" ? window.LUK_SETTINGS : {};
const campaign = settings.campaign && typeof settings.campaign === "object" ? settings.campaign : {};
const WA = String(settings.whatsapp || "5531996930611").replace(/\D/g, "") || "5531996930611";
const GROUPS = Array.isArray(settings.groups) && settings.groups.length
  ? settings.groups
  : ["Ateliê", "Studio", "Heritage", "Flex 360°", "Clip-on"];
const FEATURED = Array.isArray(settings.featured)
  ? settings.featured.slice(0, 8)
  : ["CA7804", "CA3011", "CL3101", "CL5101", "CL7107", "SHA089", "SSM047", "G5752"];
const CAMPAIGN_TEXT = campaign.text || "Olá, Luk for Me. Vi a Black November no site e quero a promoção de 20% nas armações.";
const CAMPAIGN_END = Date.parse(campaign.ends || "2026-12-01T00:00:00-03:00");
const CAMPAIGN_PERCENT = Math.min(90, Math.max(1, Number(campaign.percent) || 20));
const WA_TEXT = settings.waText || "Olá, Luk for Me. Vim pelo site e quero conhecer os óculos.";
const TOPBAR = settings.topbar || "";

const catalog = Array.isArray(window.LUK_CATALOG) ? window.LUK_CATALOG : [];

function brl(value) {
  return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function campaignOn() {
  if (campaign.enabled === false) return false;
  return Date.now() < CAMPAIGN_END;
}

function campaignUntil() {
  if (!Number.isFinite(CAMPAIGN_END)) return "";
  return new Date(CAMPAIGN_END - 1).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

function salePrice(price) {
  const cents = Math.round(Number(price) * 100);
  return Math.round(cents * (100 - CAMPAIGN_PERCENT) / 100) / 100;
}

function variantOnOrder(product, variant) {
  if (product && product.note) return true;
  const chosen = variant || selectedVariant(product);
  return Boolean(chosen && chosen.availability === "encomenda");
}

function onSale(product, variant) {
  return campaignOn() && !variantOnOrder(product, variant);
}

function orderLabel(product, variant) {
  if (variantOnOrder(product, variant) && !String(product.note || "").trim()) return "Sob encomenda";
  const note = String(product.note || "").trim();
  if (!note) return "";
  if (/^(em falta|encomendar|sob encomenda)$/i.test(note)) return "Sob encomenda";
  return note;
}

function payable(product, variant) {
  return onSale(product, variant) ? salePrice(product.price) : product.price;
}

function payableFor(product, variant) {
  return payable(product, variant);
}

function fillPrice(node, product) {
  node.replaceChildren();
  if (!onSale(product)) {
    node.textContent = brl(product.price);
    return;
  }
  node.append(
    el("s", "price-was", brl(product.price)),
    el("span", "price-now", brl(salePrice(product.price)))
  );
}

function waHref(text) {
  return `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
}

function productText(product) {
  const variant = selectedVariant(product);
  const color = variant ? `, cor ${variant.name}` : "";
  const label = product.title || displayName(product);
  const title = `${label} ${product.code}`;
  const name = `${title} (${product.category})${color}`;
  if (onSale(product, variant)) {
    return `Olá, Luk for Me. Quero a armação ${name} na Black November, com 20%: de ${brl(product.price)} por ${brl(salePrice(product.price))}.`;
  }
  if (variantOnOrder(product, variant)) {
    return `Olá, Luk for Me. Quero encomendar a armação ${name}, ${brl(product.price)}. Posso receber em casa ou retirar na loja.`;
  }
  return `Olá, Luk for Me. Quero a armação ${name}, ${brl(product.price)}.`;
}

function findProduct(code) {
  return catalog.find((item) => item.code.toLowerCase() === String(code).toLowerCase());
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function glassesMark() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 120 48");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
    <g fill="none" stroke="currentColor" stroke-width="1.6">
      <circle cx="28" cy="24" r="16"/>
      <circle cx="76" cy="24" r="16"/>
      <path d="M44 24h16M12 24H6M108 24h6M12 18c-6 2-8 8-6 14M108 18c6 2 8 8 6 14"/>
    </g>`;
  return svg;
}

function variantsOf(product) {
  return Array.isArray(product.variants) ? product.variants : [];
}

function selectedVariant(product) {
  const variants = variantsOf(product);
  const index = Math.min(product.selected || 0, Math.max(0, variants.length - 1));
  return variants[index] || null;
}

function photoUrl(src) {
  const value = String(src || "");
  if (!value || /^(data:|blob:|https?:|\/)/i.test(value)) return value;
  return `/${value}`;
}

function colorPhotos(product) {
  const variants = variantsOf(product);
  const variant = selectedVariant(product);
  const own = (variant && Array.isArray(variant.photos) ? variant.photos : []).filter(Boolean);
  const shared = (Array.isArray(product.photos) ? product.photos : []).filter(Boolean);
  const outside = shared.filter((src) => !own.includes(src));
  if (own.length > 1 && (outside.length === 0 || own.length > shared.length)) return own.slice(0, 4);
  const cover = (variant && (variant.image || own[0])) || "";
  const opener = variants[0] || null;
  const useShared = shared.length > 0 && (!variant || variant === opener || !cover);
  const list = [];
  const add = (src) => {
    if (src && !list.includes(src)) list.push(src);
  };
  add(cover);
  if (useShared) shared.forEach(add);
  if (!list.length) add(product.image);
  return list.slice(0, 12);
}

function paintImage(img, product) {
  const photos = colorPhotos(product);
  const variant = selectedVariant(product);
  img.src = photoUrl(photos[0] || "");
  img.alt = variant
    ? `Armação ${displayName(product)} ${product.code}, cor ${variant.name}`
    : `Armação ${displayName(product)} ${product.code}`;
  if (!img.dataset.bound) {
    img.dataset.bound = "1";
    img.addEventListener("error", () => {
      const frame = img.parentElement;
      if (!frame || frame.querySelector(".ph")) return;
      img.remove();
      const ph = el("div", "ph");
      ph.append(glassesMark(), el("span", "", "Foto em breve"));
      frame.append(ph);
    });
  }
}

function paintFigure(product) {
  const dialog = document.getElementById("product-dialog");
  const figure = dialog?.querySelector("[data-figure]");
  if (!figure) return;
  figure.replaceChildren();
  const photos = colorPhotos(product);
  if (!photos.length) {
    const ph = el("div", "ph ph-lg");
    ph.append(glassesMark(), el("span", "", "Foto em breve"));
    figure.append(ph);
    return;
  }
  const img = el("img");
  img.dataset.photo = product.id;
  img.src = photoUrl(photos[0]);
  img.alt = selectedVariant(product)
    ? `Armação ${displayName(product)} ${product.code}, cor ${selectedVariant(product).name}`
    : `Armação ${displayName(product)} ${product.code}`;
  figure.append(img);
  if (photos.length < 2) return;
  const row = el("div", "angle-row");
  photos.forEach((src, index) => {
    const button = el("button", `angle${index === 0 ? " is-on" : ""}`);
    button.type = "button";
    const thumb = document.createElement("img");
    thumb.src = photoUrl(src);
    thumb.alt = "";
    button.append(thumb);
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      img.src = photoUrl(src);
      row.querySelectorAll(".angle").forEach((item) => item.classList.toggle("is-on", item === button));
    });
    row.append(button);
  });
  figure.append(row);
}

function syncColor(product) {
  document.querySelectorAll(`[data-photo="${product.id}"]`).forEach((img) => {
    if (img.closest("#product-dialog")) return;
    paintImage(img, product);
  });
  const dialog = document.getElementById("product-dialog");
  if (dialog?.open && dialog.dataset.product === product.id) paintFigure(product);
  const current = product.selected || 0;
  document.querySelectorAll(`[data-swatches="${product.id}"]`).forEach((row) => {
    row.querySelectorAll(".swatch").forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === current));
    });
  });
  const link = dialog?.querySelector("[data-wa]");
  if (dialog?.open && link?.dataset.product === product.id) openProduct(product);
}

function swatchRow(product) {
  const variants = variantsOf(product);
  if (variants.length < 2) return null;
  const row = el("div", "swatches");
  row.dataset.swatches = product.id;
  variants.forEach((variant, index) => {
    const button = el("button", "swatch");
    button.type = "button";
    button.style.background = variant.color;
    button.title = variant.name;
    button.setAttribute("aria-label", `Cor ${variant.name}`);
    button.setAttribute("aria-pressed", String(index === (product.selected || 0)));
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      product.selected = index;
      syncColor(product);
    });
    row.append(button);
  });
  return row;
}

function openProduct(product) {
  const dialog = document.getElementById("product-dialog");
  if (!dialog) return;
  const title = dialog.querySelector("[data-title]");
  const meta = dialog.querySelector("[data-meta]");
  const price = dialog.querySelector("[data-price]");
  const note = dialog.querySelector("[data-note]");
  const link = dialog.querySelector("[data-wa]");
  paintFigure(product);
  dialog.querySelectorAll(".dialog-copy .swatches").forEach((row) => row.remove());
  const colors = swatchRow(product);
  if (colors) meta.before(colors);
  title.textContent = product.title || `${displayName(product)} ${product.code}`;
  let subtitle = dialog.querySelector("[data-subtitle]");
  if (!subtitle) {
    subtitle = el("p", "dialog-subtitle");
    subtitle.dataset.subtitle = "";
    title.after(subtitle);
  }
  subtitle.textContent = product.subtitle || "";
  subtitle.hidden = !product.subtitle;
  const bits = [];
  if (product.title) bits.push(product.code);
  bits.push(product.group);
  if (product.horizontal) bits.push(`Horizontal ${product.horizontal}`);
  if (product.bridge) bits.push(`Ponte ${product.bridge}`);
  if (product.temple) bits.push(`Haste ${product.temple}`);
  if (!product.horizontal && !product.bridge && !product.temple && product.size) bits.push(`Tamanho ${product.size}`);
  const count = variantsOf(product).length || product.colors;
  if (count) bits.push(`${count} ${count === 1 ? "cor" : "cores"}`);
  meta.textContent = bits.join(" · ");
  fillPrice(price, product);
  const ordered = variantOnOrder(product);
  note.textContent = ordered
    ? `Sob encomenda: não está na loja física. No pagamento, escolha receber em casa ou retirar na loja.${product.description ? ` ${product.description}` : ""}`
    : product.description
    ? product.description
    : /^acess/i.test(product.category || "")
      ? "O pagamento é desta peça."
      : /^solar/i.test(product.category || "")
        ? "O pagamento é do óculos. Se quiser lente de grau, marque isso no carrinho."
        : onSale(product)
          ? `Campanha até ${campaignUntil()}: ${CAMPAIGN_PERCENT}% nesta armação. O pagamento é só da armação. A receita, se houver, entra no checkout.`
          : "O pagamento é só da armação. A lente de grau é orçada depois, no mesmo pedido.";
  link.dataset.product = product.id;
  link.href = waHref(productText(product));
  link.textContent = ordered ? "Encomendar no WhatsApp" : "Pedir no WhatsApp";
  link.className = ordered ? "btn btn-dark" : "btn btn-line";
  const pay = dialog.querySelector("[data-pay]");
  const add = dialog.querySelector("[data-cart-add]");
  const payStatus = dialog.querySelector("[data-pay-status]");
  const accessory = /^acess/i.test(product.category || "");
  let tryOn = dialog.querySelector("[data-try]");
  if (!tryOn && pay) {
    tryOn = el("a", "btn btn-line");
    tryOn.dataset.try = "";
    pay.before(tryOn);
  }
  if (tryOn) {
    tryOn.href = `/provador?code=${encodeURIComponent(product.code)}`;
    tryOn.textContent = "Provar no rosto";
    tryOn.hidden = accessory;
  }
  let pageLink = dialog.querySelector("[data-page]");
  if (!pageLink && pay) {
    pageLink = el("a", "btn btn-line");
    pageLink.dataset.page = "";
    pay.before(pageLink);
  }
  if (pageLink) {
    pageLink.href = `/p/${encodeURIComponent(product.code)}`;
    pageLink.textContent = "Página do modelo";
  }
  if (add) add.hidden = false;
  if (pay) {
    pay.hidden = false;
    pay.disabled = false;
    pay.textContent = "Ir para o checkout";
  }
  if (payStatus) {
    payStatus.hidden = true;
    payStatus.textContent = "";
  }
  dialog.dataset.product = product.id;
  if (!dialog.open) dialog.showModal();
}

function displayName(product) {
  if (product.title) return product.title;
  if (product.name) return product.name;
  if (product.line === "TR") return "Comfort";
  if (product.group === "Solar") return "Solar";
  return product.line;
}

function cardDetail(product) {
  if (product.subtitle) return product.subtitle;
  if (product.name) return `${product.line} · ${product.code}`;
  if (product.category && product.line && product.category !== product.line) {
    return `${product.category} · ${product.code}`;
  }
  return `${product.line || product.group} · ${product.code}`;
}

function cardFor(product) {
  const card = el("article", "product-card");
  const button = el("button", "card-hit");
  button.type = "button";
  const media = el("div", "card-media");
  if (product.image || variantsOf(product).length) {
    const img = el("img");
    img.dataset.photo = product.id;
    img.loading = "lazy";
    img.decoding = "async";
    media.append(img);
    paintImage(img, product);
  } else {
    const ph = el("div", "ph");
    ph.append(glassesMark(), el("span", "", product.code));
    media.append(ph);
  }
  if (variantOnOrder(product)) media.append(el("span", "badge", orderLabel(product)));
  else if (onSale(product)) media.append(el("span", "badge badge-sale", "20%"));
  const copy = el("div", "card-copy");
  const price = el("p", "card-price");
  fillPrice(price, product);
  copy.append(
    el("p", "card-name", displayName(product)),
    el("p", "card-code", cardDetail(product)),
    price
  );
  button.append(media, copy);
  button.addEventListener("click", () => openProduct(product));
  card.append(button);
  const colors = swatchRow(product);
  if (colors) {
    const bar = el("div", "swatch-bar");
    bar.append(colors);
    card.append(bar);
  }
  return card;
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  const label = toggle.querySelector(".sr-only");
  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (label) label.textContent = open ? "Fechar menu" : "Abrir menu";
  }
  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

function initCounts() {
  const count = document.getElementById("model-count");
  if (count) count.textContent = String(catalog.length);
  const from = document.getElementById("price-from");
  if (from && catalog.length) {
    from.textContent = brl(Math.min(...catalog.map(payable)));
  }
}

function initFeatured() {
  const grid = document.getElementById("destaques");
  if (!grid) return;
  FEATURED.map(findProduct).filter(Boolean).forEach((product) => grid.append(cardFor(product)));
}

function sectionOf(product) {
  const category = product.category || "";
  if (/^solar/i.test(category)) return "sol";
  if (/^acess/i.test(category)) return "acessorios";
  return "grau";
}

function initCatalog() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  const section = grid.dataset.section || "";
  const shopAll = section === "lista";
  const kinds = ["todos", "sol", "grau", "acessorios"];
  const kindLabel = {
    todos: "Tudo",
    sol: "Óculos de sol",
    grau: "Óculos de grau",
    acessorios: "Acessórios"
  };
  const chips = document.getElementById("chips");
  const tipos = document.getElementById("tipos");
  const lineSelect = document.getElementById("linha");
  const sortSelect = document.getElementById("ordem");
  const search = document.getElementById("busca");
  const count = document.getElementById("resultado");
  const empty = document.getElementById("vazio");
  const params = new URLSearchParams(location.search);
  let kind = params.get("tipo") || "todos";
  if (!kinds.includes(kind)) kind = "todos";
  let group = params.get("grupo") || "todos";
  let line = params.get("linha") || "";
  let query = params.get("q") || "";
  if (search) search.value = query;

  function source() {
    const base = !section || shopAll ? catalog : catalog.filter((item) => sectionOf(item) === section);
    if (!shopAll || kind === "todos") return base;
    return base.filter((item) => sectionOf(item) === kind);
  }

  function linesFor(currentGroup) {
    const items = source();
    const narrowed = currentGroup === "todos" ? items : items.filter((item) => item.group === currentGroup);
    return [...new Set(narrowed.map((item) => item.line))].sort((a, b) => a.localeCompare(b, "pt"));
  }

  function paintTipos() {
    if (!tipos) return;
    tipos.replaceChildren();
    const shown = kinds.filter((name) => name === "todos" || catalog.some((item) => sectionOf(item) === name));
    if (!shown.includes(kind)) kind = "todos";
    shown.forEach((name) => {
      const button = el("button", "chip", kindLabel[name]);
      button.type = "button";
      button.setAttribute("aria-pressed", String(kind === name));
      button.addEventListener("click", () => {
        kind = name;
        group = "todos";
        line = "";
        paint("push");
      });
      tipos.append(button);
    });
  }

  function paintChips() {
    const names = GROUPS.filter((name) => source().some((item) => item.group === name));
    if (group !== "todos" && !names.includes(group)) group = "todos";
    if (!chips) return;
    chips.replaceChildren();
    ["todos", ...names].forEach((name) => {
      const button = el("button", "chip", name === "todos" ? "Todos" : name);
      button.type = "button";
      button.setAttribute("aria-pressed", String(group === name));
      button.addEventListener("click", () => {
        group = name;
        line = "";
        paint("push");
      });
      chips.append(button);
    });
  }

  function paintLines() {
    const lines = linesFor(group);
    if (line && !lines.includes(line)) line = "";
    lineSelect.replaceChildren(new Option("Todas as linhas", ""));
    lines.forEach((name) => lineSelect.append(new Option(name, name)));
    lineSelect.value = line;
  }

  function filtered() {
    const q = query.trim().toLowerCase();
    let items = source().filter((item) => {
      if (group !== "todos" && item.group !== group) return false;
      if (line && item.line !== line) return false;
      if (!q) return true;
      return `${item.title || ""} ${item.subtitle || ""} ${item.description || ""} ${item.name || ""} ${item.line} ${item.code} ${item.category} ${item.group} ${item.size || ""} ${item.note || ""}`.toLowerCase().includes(q);
    });
    const mode = sortSelect.value;
    if (mode === "menor") items.sort((a, b) => payable(a) - payable(b) || a.code.localeCompare(b.code));
    if (mode === "maior") items.sort((a, b) => payable(b) - payable(a) || a.code.localeCompare(b.code));
    if (mode === "nome") items.sort((a, b) => a.line.localeCompare(b.line, "pt") || a.code.localeCompare(b.code));
    return items;
  }

  function paint(mode) {
    paintTipos();
    paintChips();
    paintLines();
    const items = filtered();
    grid.replaceChildren(...items.map(cardFor));
    count.textContent = `${items.length} ${items.length === 1 ? "modelo" : "modelos"}`;
    empty.hidden = items.length > 0;
    if (mode === "silent") return;
    const next = new URLSearchParams();
    if (shopAll && kind !== "todos") next.set("tipo", kind);
    if (group !== "todos") next.set("grupo", group);
    if (line) next.set("linha", line);
    if (query.trim()) next.set("q", query.trim());
    const qs = next.toString();
    const url = qs ? `${location.pathname}?${qs}` : location.pathname;
    const current = location.pathname + location.search;
    if (url === current) return;
    if (mode === "push") history.pushState(null, "", url);
    else history.replaceState(null, "", url);
  }

  lineSelect.addEventListener("change", () => {
    line = lineSelect.value;
    paint("push");
  });
  sortSelect.addEventListener("change", () => paint("silent"));
  search.addEventListener("input", () => {
    query = search.value;
    paint("replace");
  });
  window.addEventListener("popstate", () => {
    const nextParams = new URLSearchParams(location.search);
    kind = nextParams.get("tipo") || "todos";
    if (!kinds.includes(kind)) kind = "todos";
    group = nextParams.get("grupo") || "todos";
    line = nextParams.get("linha") || "";
    query = nextParams.get("q") || "";
    if (search) search.value = query;
    paint("silent");
  });
  paint("replace");

  const modelo = params.get("modelo");
  if (modelo) {
    const product = findProduct(modelo);
    if (product) {
      const cor = params.get("cor");
      if (cor) {
        const index = variantsOf(product).findIndex((variant) => variant.name.toLowerCase() === cor.toLowerCase());
        if (index >= 0) product.selected = index;
      }
      openProduct(product);
    }
  }
}

function initForms() {
  document.querySelectorAll("[data-club]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = new FormData(form).get("email");
      const address = String(email || "").trim();
      if (!address) return;
      window.open(waHref(`Olá, Luk for Me. Quero entrar no Club e receber lançamentos. Meu e-mail: ${address}`), "_blank", "noopener,noreferrer");
      form.reset();
    });
  });
}

function initDialog() {
  const dialog = document.getElementById("product-dialog");
  if (!dialog) return;
  const pay = dialog.querySelector("[data-pay]");
  const payStatus = dialog.querySelector("[data-pay-status]");
  if (pay && payStatus) {
    const add = document.createElement("button");
    add.className = "btn btn-line";
    add.type = "button";
    add.dataset.cartAdd = "";
    add.textContent = "Colocar no carrinho";
    pay.before(add);
    add.addEventListener("click", () => {
      const product = catalog.find((item) => item.id === dialog.dataset.product);
      if (!product || !window.LUK_CART) return;
      window.LUK_CART.addProduct(product);
      payStatus.hidden = false;
      payStatus.textContent = variantOnOrder(product) ? "No carrinho. Sob encomenda: receber em casa ou retirar na loja." : "No carrinho.";
    });
    pay.addEventListener("click", () => {
      const product = catalog.find((item) => item.id === dialog.dataset.product);
      if (!product || pay.disabled || !window.LUK_CART) return;
      window.LUK_CART.addProduct(product);
      location.href = "/checkout";
    });
  }
  const figure = dialog.querySelector("[data-figure]");
  dialog.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  function setZoom(zoomed) {
    dialog.classList.toggle("is-zoomed", zoomed);
    figure?.setAttribute("aria-label", zoomed ? "Reduzir a foto" : "Ampliar a foto da armação");
  }
  dialog.addEventListener("close", () => setZoom(false));
  dialog.addEventListener("cancel", (event) => {
    if (!dialog.classList.contains("is-zoomed")) return;
    event.preventDefault();
    setZoom(false);
  });
  figure?.addEventListener("click", () => {
    if (!figure.querySelector("img")) return;
    setZoom(!dialog.classList.contains("is-zoomed"));
  });
}

function initWaTexts() {
  document.querySelectorAll("[data-wa-text]").forEach((link) => {
    link.href = waHref(link.getAttribute("data-wa-text"));
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}

function applyChrome() {
  document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
    let text = "";
    try {
      text = new URL(link.href, location.origin).searchParams.get("text") || "";
    } catch {
      text = "";
    }
    if (!text && link.hasAttribute("data-wa-text")) text = link.getAttribute("data-wa-text") || "";
    link.href = waHref(text || WA_TEXT);
  });
  if (!campaignOn() && TOPBAR) {
    document.querySelectorAll("[data-store-bar]").forEach((bar) => {
      bar.textContent = TOPBAR;
    });
  }
}

function initCampaign() {
  initWaTexts();
  applyChrome();
  if (!campaignOn()) return;
  const until = campaignUntil();
  document.body.classList.add("is-campaign");
  document.querySelectorAll("[data-campaign]").forEach((node) => {
    node.hidden = false;
    if (!node.children.length) {
      const current = node.textContent.trim();
      node.textContent = current.startsWith(",")
        ? `, com ${CAMPAIGN_PERCENT}% até ${until}`
        : `Campanha: ${CAMPAIGN_PERCENT}% até ${until}. O valor riscado é o preço cheio.`;
    }
  });
  document.querySelectorAll(".legal").forEach((row) => {
    const notes = row.querySelectorAll(":scope > span");
    const note = notes[notes.length - 1];
    if (note) note.textContent = `Campanha: ${CAMPAIGN_PERCENT}% nas armações até ${until}. Lentes sob receita.`;
  });
  document.querySelectorAll(".topbar").forEach((bar) => {
    bar.classList.add("topbar-campaign");
    const link = document.createElement("a");
    link.href = waHref(CAMPAIGN_TEXT);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `Campanha · ${CAMPAIGN_PERCENT}% nas armações da loja · até ${until}`;
    bar.replaceChildren(link);
  });
}

function initRotator() {
  const root = document.querySelector("[data-rotator]");
  if (!root) return;
  if (!campaignOn()) {
    root.querySelectorAll("[data-rotator-campaign]").forEach((node) => node.remove());
  }
  const slides = [...root.querySelectorAll(".rotator-slide")];
  const dots = root.querySelector(".rotator-dots");
  if (!slides.length) return;
  let index = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
  let timer = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buttons = slides.map((slide, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", slide.getAttribute("data-label") || `Campanha ${i + 1}`);
    button.addEventListener("click", () => {
      show(i);
      start();
    });
    dots.append(button);
    return button;
  });
  if (slides.length < 2) dots.hidden = true;

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle("is-active", on);
      slide.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) slide.removeAttribute("inert");
      else slide.setAttribute("inert", "");
    });
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  function start() {
    stop();
    if (reduce || slides.length < 2) return;
    timer = window.setInterval(() => show(index + 1), 3000);
  }

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) start();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  root.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    if (event.target.closest("a, input, textarea")) return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
    start();
  });

  show(index);
  start();
}

function brlFromCents(cents) {
  return brl(Number(cents || 0) / 100);
}

function methodLabel(method) {
  if (method === "pix") return "Pix";
  if (method === "credit_card") return "cartão";
  return "InfinitePay";
}

function initOrder() {
  const title = document.querySelector("[data-order-title]");
  if (!title) return;
  const copy = document.querySelector("[data-order-copy]");
  const amount = document.querySelector("[data-order-amount]");
  const actions = document.querySelector("[data-order-actions]");
  const wa = document.querySelector("[data-order-wa]");
  const receipt = document.querySelector("[data-order-receipt]");
  const params = new URLSearchParams(location.search);
  const orderNsu = params.get("order_nsu") || "";
  const transactionNsu = params.get("transaction_nsu") || "";
  const slug = params.get("slug") || "";
  const receiptUrl = params.get("receipt_url") || "";

  function showPending(message) {
    title.textContent = "Pagamento ainda não confirmado";
    copy.textContent = message;
  }

  if (!orderNsu || !transactionNsu || !slug) {
    title.textContent = "Pedido";
    copy.textContent = "Esta página confirma o pagamento de uma armação feito pelo site. Escolha o modelo para pagar.";
    actions.hidden = false;
    wa.href = "/oculos-de-sol";
    wa.textContent = "Ver óculos de sol";
    return;
  }

  async function confirm(attempt) {
    try {
      const response = await fetch("/api/pagamento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNsu,
          transactionNsu,
          slug,
          receiptUrl
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        showPending(data.error || "Não consegui confirmar agora. Atualize a página em instantes.");
        return;
      }
      if (!data.paid) {
        if (attempt < 3) {
          setTimeout(() => confirm(attempt + 1), 2000);
          return;
        }
        showPending("A InfinitePay ainda não marcou este pagamento como aprovado. Se você acabou de pagar, aguarde e atualize a página.");
        return;
      }
      const piece = data.description || `armação ${data.code || ""}`.trim();
      const paid = brlFromCents(data.cents);
      title.textContent = "Pagamento confirmado";
      copy.textContent = `${piece} ${paid ? `· ${paid}` : ""} via ${methodLabel(data.method)}. A lente, se houver, segue neste pedido. A receita de grau entra aqui, em foto.`;
      if (data.cents) {
        amount.hidden = false;
        amount.textContent = paid;
      }
      actions.hidden = false;
      wa.href = "/conta";
      wa.textContent = "Abrir minha conta";
      wa.removeAttribute("target");
      wa.removeAttribute("rel");
      if (typeof data.receiptUrl === "string" && data.receiptUrl.startsWith("https://")) {
        receipt.hidden = false;
        receipt.href = data.receiptUrl;
      }
    } catch {
      showPending("Sem conexão para confirmar o pagamento. Atualize a página.");
    }
  }

  confirm(1);
}

document.getElementById("ano") && (document.getElementById("ano").textContent = String(new Date().getFullYear()));
window.LUK = {
  catalog,
  findProduct,
  payable,
  selectedVariant,
  payableFor,
  displayName,
  brl
};
function mountNav() {
  document.querySelectorAll(".site-nav").forEach((nav) => {
    if (nav.querySelector("[data-provador-link]")) return;
    const link = document.createElement("a");
    link.href = "/provador";
    link.dataset.provadorLink = "";
    link.textContent = "Provador";
    const wa = nav.querySelector(".nav-wa");
    if (wa) nav.insertBefore(link, wa);
    else nav.append(link);
  });
}

function mountBanners() {
  const stage = document.querySelector(".rotator-stage");
  const banners = window.LUK_SETTINGS && Array.isArray(window.LUK_SETTINGS.banners) ? window.LUK_SETTINGS.banners : [];
  if (!stage || !banners.length) return;
  const now = Date.now();
  banners.forEach((banner) => {
    if (!banner || banner.enabled === false || !banner.title) return;
    const ends = banner.ends ? Date.parse(banner.ends) : NaN;
    if (Number.isFinite(ends) && ends <= now) return;
    const slide = document.createElement("div");
    slide.className = "rotator-slide";
    slide.dataset.label = banner.label || banner.title;
    slide.setAttribute("aria-hidden", "true");
    slide.setAttribute("inert", "");
    const link = document.createElement("a");
    link.className = "pair-banner";
    if (banner.waText) link.dataset.waText = banner.waText;
    else link.href = banner.href || "/oculos-de-sol";
    const copy = document.createElement("div");
    copy.className = "pair-copy";
    const kicker = document.createElement("p");
    kicker.className = "kicker";
    kicker.textContent = banner.label || "Campanha";
    const title = document.createElement("p");
    title.className = "pair-title";
    title.textContent = banner.title;
    const text = document.createElement("p");
    text.textContent = banner.text || "";
    copy.append(kicker, title, text);
    link.append(copy);
    slide.append(link);
    stage.append(slide);
  });
}

function initProductPage() {
  const host = document.querySelector("[data-product-sheet]");
  if (!host) return;
  const code = (location.pathname.match(/\/p\/([A-Za-z0-9-]+)/) || [])[1];
  const product = findProduct(code);
  if (!product) {
    host.append(el("p", "", "Este modelo saiu da vitrine."));
    return;
  }
  const cor = new URLSearchParams(location.search).get("cor");
  if (cor) {
    const index = variantsOf(product).findIndex((variant) => variant.name.toLowerCase() === cor.toLowerCase());
    if (index >= 0) product.selected = index;
  }
  const price = el("p", "price");
  fillPrice(price, product);
  const buy = el("button", "btn btn-dark", "Escolher e ir ao checkout");
  buy.type = "button";
  buy.addEventListener("click", () => openProduct(product));
  host.append(price, buy);
  const color = selectedVariant(product);
  const query = new URLSearchParams({ code: product.code });
  if (color) query.set("cor", color.name);
  document.querySelectorAll('a[href^="/provador"]').forEach((link) => {
    link.href = `/provador?${query}`;
  });
  const vitrine = document.querySelector("[data-vitrine]");
  if (vitrine) {
    const section = sectionOf(product);
    vitrine.href = section === "sol" ? "/oculos-de-sol" : section === "acessorios" ? "/acessorios" : "/oculos-de-grau";
  }
}

initNav();
mountNav();
initCounts();
initFeatured();
initCatalog();
initForms();
initDialog();
mountBanners();
initCampaign();
initRotator();
initOrder();
initProductPage();
