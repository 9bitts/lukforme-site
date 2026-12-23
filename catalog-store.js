const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname);
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");
const REMOVED_FILE = path.join(DATA_DIR, "catalog-removed.json");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const SEED_FILE = path.join(ROOT, "js", "catalog-data.js");
const NOVAS_FILE = path.join(ROOT, "js", "catalog-novas.js");
const ENRICH_FILE = path.join(ROOT, "js", "catalog-enrichment.js");

let products = [];

function stockCount(value) {
  if (value == null || value === "") return null;
  const number = Math.round(Number(value));
  if (!Number.isFinite(number) || number < 0 || number > 999) return null;
  return number;
}

function numberOrNull(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return Math.round(number);
}

function parseSize(size) {
  const match = String(size || "").trim().match(/^(\d+)\s*-\s*(\d+)\s*-\s*(\d+)$/);
  if (!match) return { horizontal: null, bridge: null, temple: null };
  return {
    horizontal: Number(match[1]),
    bridge: Number(match[2]),
    temple: Number(match[3])
  };
}

function text(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

const BRANDS = ["Caili", "LFM", "Morena Rosa", "Maria Valentina", "Iodice", "Viller"];
const MATERIALS = ["Acetato", "Metal", "TR90", "Nylon", "Zilo", "Ballgriff", "Aço cirúrgico", "Titânio", "Acetato/Metal", "Titânio/Metal", "Metal/Acetato"];

function fold(value) {
  return text(value, 40).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function fromList(list, value) {
  const folded = fold(value);
  if (!folded) return "";
  return list.find((item) => fold(item) === folded) || "";
}

function normalizeBrand(value, supplier) {
  const own = text(value, 40);
  return fromList(BRANDS, own) || own || fromList(BRANDS, supplier);
}

function normalizeAudience(value) {
  const folded = fold(value);
  if (!folded) return "";
  if (folded.startsWith("fem")) return "Feminino";
  if (folded.startsWith("masc")) return "Masculino";
  if (folded.startsWith("uni")) return "Unissex";
  return text(value, 40);
}

function normalizeAge(value) {
  const folded = fold(value);
  if (!folded) return "";
  if (folded.startsWith("adult")) return "Adulto";
  if (folded.startsWith("infant") || folded.startsWith("crianc")) return "Infantil";
  return text(value, 40);
}

function normalizeMaterial(value) {
  return fromList(MATERIALS, value) || text(value, 40);
}

function normalizeShape(value) {
  const raw = text(value, 40);
  if (!raw) return "";
  const folded = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const rules = [
    ["gatinh", "Gatinho"],
    ["aviador", "Aviador"],
    ["hexa", "Hexagonal"],
    ["retang", "Retangular"],
    ["quad", "Quadrado"],
    ["oval", "Oval"],
    ["redond", "Redondo"]
  ];
  let best = null;
  for (const [token, label] of rules) {
    const at = folded.indexOf(token);
    if (at < 0) continue;
    if (!best || at < best.at) best = { at, label };
  }
  return best ? best.label : raw;
}

function money(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 1000000) return null;
  return Math.round(number * 100) / 100;
}

function mappedCategory(raw) {
  const cat = text(raw && raw.category, 40);
  const group = text(raw && raw.group, 40);
  const known = ["Solar", "Solar Esportivo", "Grau", "Grau ClipOn", "Grau Flex 360", "Grau Flex 360 ClipOn", "Grau Esportivo", "Grau Esportivo Fotocromático", "Acessório", "A classificar"];
  if (known.includes(cat)) return cat;
  const blob = `${cat} ${group}`;
  if (/clip/i.test(blob) && /flex/i.test(blob)) return "Grau Flex 360 ClipOn";
  if (/clip/i.test(blob)) return "Grau ClipOn";
  if (/flex\s*360/i.test(blob)) return "Grau Flex 360";
  if (/^solar/i.test(cat)) return /esport/i.test(cat) ? "Solar Esportivo" : "Solar";
  if (/^grau$/i.test(cat) || /^acetato$/i.test(cat)) return "Grau";
  if (/acess/i.test(cat)) return "Acessório";
  return cat || "A classificar";
}

function kindOf(category) {
  const value = String(category || "");
  if (/^solar/i.test(value)) return "sol";
  if (/^acess/i.test(value)) return "acessorios";
  return "grau";
}

function normalize(raw) {
  const fromSize = parseSize(raw.size);
  const variants = Array.isArray(raw.variants) ? raw.variants : [];
  return {
    id: text(raw.id, 80),
    category: mappedCategory(raw),
    group: text(raw.group, 40),
    line: text(raw.line, 40),
    code: text(raw.code, 40),
    name: text(raw.name, 80),
    title: text(raw.title, 80),
    subtitle: text(raw.subtitle, 120),
    description: text(raw.description, 800),
    price: Math.round(Number(raw.price) * 100) / 100 || 0,
    note: text(raw.note, 80),
    published: raw.published !== false,
    horizontal: numberOrNull(raw.horizontal != null && raw.horizontal !== "" ? raw.horizontal : fromSize.horizontal),
    bridge: numberOrNull(raw.bridge != null && raw.bridge !== "" ? raw.bridge : fromSize.bridge),
    temple: numberOrNull(raw.temple != null && raw.temple !== "" ? raw.temple : fromSize.temple),
    image: text(raw.image, 240),
    photos: (Array.isArray(raw.photos) ? raw.photos : [])
      .map((item) => text(item, 240))
      .filter(Boolean)
      .slice(0, 12),
    cost: money(raw.cost),
    material: normalizeMaterial(raw.material),
    shape: normalizeShape(raw.shape),
    audience: normalizeAudience(raw.audience),
    age: normalizeAge(raw.age),
    brand: normalizeBrand(raw.brand, raw.supplier),
    supplier: text(raw.supplier, 40),
    detail: text(raw.detail, 80),
    fit: text(raw.fit, 8),
    reorder: text(raw.reorder, 20),
    stock: stockCount(raw.stock),
    variants: variants.map((variant) => {
      const shots = (Array.isArray(variant.photos) ? variant.photos : [])
        .map((item) => text(item, 240))
        .filter(Boolean);
      const image = text(variant.image, 240);
      if (image && !shots.includes(image)) shots.unshift(image);
      const photos = [...new Set(shots)].slice(0, 4);
      return {
        name: text(variant.name, 40),
        label: text(variant.label, 80),
        image: photos[0] || image,
        photos,
        color: /^#[0-9a-fA-F]{6}$/.test(String(variant.color || "")) ? String(variant.color).toLowerCase() : "#8a6844",
        visible: variant.visible !== false,
        availability: variant.availability === "encomenda" ? "encomenda" : "loja"
      };
    })
  };
}

function readCatalogFile(file, key) {
  if (!fs.existsSync(file)) return [];
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { filename: path.basename(file) });
  const list = sandbox.window[key];
  return Array.isArray(list) ? list : [];
}

function readSeed() {
  const main = readCatalogFile(SEED_FILE, "LUK_CATALOG");
  const novas = readCatalogFile(NOVAS_FILE, "LUK_NOVAS");
  const codes = new Set(main.map((item) => String(item.code || "").toLowerCase()));
  return main.concat(novas.filter((item) => item && item.code && !codes.has(String(item.code).toLowerCase())));
}

function readRemoved() {
  try {
    const raw = JSON.parse(fs.readFileSync(REMOVED_FILE, "utf8"));
    const ids = new Set((Array.isArray(raw.ids) ? raw.ids : []).map((item) => String(item)));
    const codes = new Set((Array.isArray(raw.codes) ? raw.codes : []).map((item) => String(item).toLowerCase()));
    return { ids, codes };
  } catch {
    return { ids: new Set(), codes: new Set() };
  }
}

function writeRemoved(removed) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const body = {
    ids: [...removed.ids],
    codes: [...removed.codes]
  };
  const temporary = `${REMOVED_FILE}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(body, null, 2)}\n`);
  fs.renameSync(temporary, REMOVED_FILE);
}

function wasRemoved(item, removed) {
  if (!item) return false;
  return removed.ids.has(String(item.id || "")) || removed.codes.has(String(item.code || "").toLowerCase());
}

function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  let raw = null;
  try {
    raw = JSON.parse(fs.readFileSync(CATALOG_FILE, "utf8"));
  } catch {
    raw = null;
  }
  const removed = readRemoved();
  const fromFile = Array.isArray(raw) ? raw : [];
  const seen = { ids: new Set(), codes: new Set() };
  const suppressed = new Set();
  const source = [];
  let changed = !fromFile.length;

  function take(item, fromSeed) {
    const product = normalize(item || {});
    if (!fromSeed && (text(item && item.shape, 40) !== product.shape || text(item && item.category, 40) !== product.category)) changed = true;
    const code = product.code.toLowerCase();
    if (!product.id || !product.code) return false;
    if (fromSeed ? wasRemoved(product, removed) : removed.ids.has(product.id)) return false;
    if (seen.ids.has(product.id) || seen.codes.has(code)) {
      if (code) suppressed.add(code);
      seen.ids.add(product.id);
      return false;
    }
    seen.ids.add(product.id);
    seen.codes.add(code);
    source.push(product);
    return true;
  }

  if (fromFile.length) {
    for (const item of fromFile) {
      if (!take(item, false)) changed = true;
    }
    for (const item of readSeed()) {
      if (take(item, true)) changed = true;
    }
  } else {
    for (const item of readSeed()) take(item, true);
  }

  products = source;
  const enriched = applyEnrichment(removed, suppressed);
  if (changed || enriched) saveFile();
  return products;
}

function applyEnrichment(removed, suppressed) {
  const rows = readCatalogFile(ENRICH_FILE, "LUK_ENRICH");
  if (!rows.length) return false;
  let changed = false;
  for (const raw of rows) {
    if (!raw || !raw.code) continue;
    const code = String(raw.code).toLowerCase();
    if (suppressed && suppressed.has(code)) continue;
    const current = products.find((item) => String(item.code).toLowerCase() === code);
    if (!current) {
      const product = normalize(raw);
      if (!product.id || !product.code || wasRemoved(product, removed)) continue;
      if (products.some((item) => item.id === product.id || item.code.toLowerCase() === product.code.toLowerCase())) continue;
      products.push(product);
      changed = true;
      continue;
    }
    const incoming = normalize(raw);
    for (const key of ["cost", "material", "shape", "audience", "supplier", "detail", "fit", "reorder"]) {
      const empty = current[key] == null || current[key] === "";
      if (empty && incoming[key] != null && incoming[key] !== "") {
        current[key] = incoming[key];
        changed = true;
      }
    }
    for (const variant of incoming.variants) {
      if (!variant.label) continue;
      const found = current.variants.find((item) => item.name.toLowerCase() === variant.name.toLowerCase());
      if (found && !found.label) {
        found.label = variant.label;
        changed = true;
      }
    }
  }
  return changed;
}

function saveFile() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const json = `${JSON.stringify(products, null, 2)}\n`;
  const temporary = `${CATALOG_FILE}.tmp`;
  fs.writeFileSync(temporary, json);
  fs.renameSync(temporary, CATALOG_FILE);
}

function list() {
  return products.map((item) => structuredClone(item));
}

function takeSold(lines) {
  let changed = false;
  for (const line of lines || []) {
    const code = String(line && line.code || "");
    const qty = Math.max(1, Math.round(Number(line && line.qty) || 1));
    if (!code) continue;
    const product = products.find((item) => item.code.toLowerCase() === code.toLowerCase());
    if (!product || product.note) continue;
    const have = Number.isInteger(product.stock) ? product.stock : 1;
    product.stock = Math.max(0, have - qty);
    if (product.stock === 0) product.note = "Sob encomenda";
    changed = true;
  }
  if (changed) saveFile();
  return changed;
}

function priceLabel(price) {
  return Number(price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function toPublic(product) {
  const variants = product.variants.filter((variant) => variant.visible);
  const size = product.horizontal && product.bridge && product.temple
    ? `${product.horizontal}-${product.bridge}-${product.temple}`
    : "";
  return {
    id: product.id,
    category: product.category,
    group: product.group,
    line: product.line,
    code: product.code,
    name: product.name,
    title: product.title,
    subtitle: product.subtitle,
    description: product.description,
    price: product.price,
    priceLabel: priceLabel(product.price),
    note: product.note,
    availability: variants.some((variant) => variant.availability === "encomenda") && variants.every((variant) => variant.availability === "encomenda") ? "encomenda" : "",
    size,
    horizontal: product.horizontal,
    bridge: product.bridge,
    temple: product.temple,
    colors: variants.length,
    image: product.image || (variants[0] ? variants[0].image : ""),
    photos: Array.isArray(product.photos) && product.photos.length > 1 ? product.photos : undefined,
    variants: variants.map((variant) => ({
      name: variant.name,
      image: variant.image,
      photos: Array.isArray(variant.photos) && variant.photos.length ? variant.photos.slice(0, 4) : undefined,
      color: variant.color,
      availability: variant.availability === "encomenda" ? "encomenda" : "loja"
    }))
  };
}

function isPublic(product) {
  return product.published !== false && Number(product.price) >= 1;
}

function publicList() {
  return products.filter(isPublic).map(toPublic);
}

function script() {
  return `window.LUK_CATALOG = ${JSON.stringify(publicList(), null, 2)};\n`;
}

function imageFile(imagePath) {
  const clean = String(imagePath || "").replace(/^\/+/, "");
  if (!clean || clean.includes("..") || clean.includes("\\")) return "";
  if (clean.startsWith("uploads/")) {
    const target = path.resolve(UPLOAD_DIR, clean.slice("uploads/".length));
    if (target !== UPLOAD_DIR && !target.startsWith(UPLOAD_DIR + path.sep)) return "";
    return target;
  }
  if (clean.startsWith("assets/cores/")) {
    const target = path.resolve(ROOT, clean);
    const root = path.resolve(ROOT, "assets", "cores");
    if (target !== root && !target.startsWith(root + path.sep)) return "";
    return target;
  }
  return "";
}

function imageExists(imagePath) {
  if (!imagePath) return true;
  const file = imageFile(imagePath);
  return Boolean(file && fs.existsSync(file) && fs.statSync(file).isFile());
}

function applyEdit(current, input) {
  const next = normalize({
    ...current,
    title: input.title,
    subtitle: input.subtitle,
    description: input.description,
    price: input.price,
    horizontal: input.horizontal,
    bridge: input.bridge,
    temple: input.temple,
    image: input.image,
    photos: input.photos != null ? input.photos : current.photos,
    cost: "cost" in input ? input.cost : current.cost,
    material: "material" in input ? input.material : current.material,
    shape: "shape" in input ? normalizeShape(input.shape) : current.shape,
    audience: "audience" in input ? input.audience : current.audience,
    age: "age" in input ? input.age : current.age,
    brand: "brand" in input ? input.brand : current.brand,
    supplier: "supplier" in input ? input.supplier : current.supplier,
    detail: "detail" in input ? input.detail : current.detail,
    fit: "fit" in input ? input.fit : current.fit,
    reorder: "reorder" in input ? input.reorder : current.reorder,
    variants: input.variants,
    code: input.code,
    line: input.line,
    group: input.group,
    category: input.category,
    name: input.name,
    note: "note" in input ? input.note : current.note,
    published: Boolean(input.published),
    stock: "stock" in input ? input.stock : current.stock
  });
  next.id = current.id;
  next.code = text(next.code, 40).toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{1,20}$/.test(next.code)) {
    throw Object.assign(new Error("O código precisa ter de 2 a 21 letras ou números."), { status: 422 });
  }
  if (products.some((item) => item.id !== current.id && item.code.toLowerCase() === next.code.toLowerCase())) {
    throw Object.assign(new Error("Já existe uma armação com esse código."), { status: 422 });
  }
  const previousGroup = text(current.group, 40);
  if (!next.line || /^a classificar$/i.test(next.line) || next.line === previousGroup) next.line = next.group;
  if (!next.group || !next.category) {
    throw Object.assign(new Error("Preencha coleção e tipo."), { status: 422 });
  }
  const price = Number(input.price);
  if (next.published) {
    if (!Number.isFinite(price) || next.price < 1 || next.price > 100000) {
      throw Object.assign(new Error("Para aparecer na loja, informe um preço entre R$ 1 e R$ 100.000."), { status: 422 });
    }
  } else if (!Number.isFinite(price) || price === 0) {
    next.price = 0;
  } else if (next.price < 1 || next.price > 100000) {
    throw Object.assign(new Error("Informe um preço entre R$ 1 e R$ 100.000, ou deixe em branco."), { status: 422 });
  }
  if (!imageExists(next.image)) {
    throw Object.assign(new Error("A foto principal não foi encontrada."), { status: 422 });
  }
  if (next.photos.some((item) => !imageExists(item))) {
    throw Object.assign(new Error("Uma das fotos não foi encontrada."), { status: 422 });
  }
  if (!next.variants.length || next.variants.length > 12) {
    throw Object.assign(new Error("A armação precisa de 1 a 12 cores."), { status: 422 });
  }
  if (next.variants.some((variant) => !variant.name)) {
    throw Object.assign(new Error("Toda cor precisa de um nome."), { status: 422 });
  }
  if (next.variants.some((variant) => !imageExists(variant.image) || (variant.photos || []).some((item) => !imageExists(item)))) {
    throw Object.assign(new Error("Uma das fotos de cor não foi encontrada."), { status: 422 });
  }
  const visible = next.variants.filter((variant) => variant.visible);
  const missingPhoto = visible.find((variant) => !variant.image);
  if (next.published && missingPhoto) {
    const name = missingPhoto.name || "sem nome";
    throw Object.assign(new Error(`A cor ${name} está marcada para o site e ainda não tem foto. Envie a foto ou desmarque No site.`), { status: 422 });
  }
  if (next.published && !next.image && !visible.some((variant) => variant.image)) {
    throw Object.assign(new Error("A armação precisa de uma foto para aparecer na loja."), { status: 422 });
  }
  if (!next.image) next.image = visible[0] ? visible[0].image : (next.variants[0].image || "");
  return next;
}

function relatedCodes(product) {
  const codes = new Set();
  if (product.code) codes.add(product.code.toLowerCase());
  const id = String(product.id || "");
  for (const item of readSeed()) {
    if (String(item.id || "") === id && item.code) codes.add(String(item.code).toLowerCase());
  }
  for (const item of readCatalogFile(ENRICH_FILE, "LUK_ENRICH")) {
    const code = String(item.code || "").toLowerCase();
    if (!code) continue;
    if (String(item.id || "") === id || codes.has(code)) codes.add(code);
  }
  return codes;
}

function remove(id) {
  const key = String(id || "");
  const matches = products.filter((item) => item.id === key);
  if (!matches.length) throw Object.assign(new Error("Não encontrei essa armação."), { status: 404 });
  const ids = new Set(matches.map((item) => item.id));
  const codes = new Set(matches.map((item) => item.code.toLowerCase()).filter(Boolean));
  for (const item of products) {
    if (codes.has(item.code.toLowerCase())) ids.add(item.id);
  }
  const gone = products.filter((item) => ids.has(item.id));
  products = products.filter((item) => !ids.has(item.id));
  saveFile();
  const removed = readRemoved();
  for (const item of gone) {
    if (item.id) removed.ids.add(String(item.id));
    for (const code of relatedCodes(item)) removed.codes.add(code);
  }
  writeRemoved(removed);
  return { id: gone[0].id, code: gone[0].code, ids: [...ids] };
}

function takenCode(code, exceptId) {
  return products.some((item) => item.id !== exceptId && item.code.toLowerCase() === String(code || "").toLowerCase());
}

function uniqueCode(base, exceptId) {
  const root = text(base, 21).toUpperCase().replace(/[^A-Z0-9-]/g, "") || "NOVO";
  if (!takenCode(root, exceptId)) return root.slice(0, 21);
  for (let n = 2; n < 500; n += 1) {
    const suffix = `-${n}`;
    const next = `${root.slice(0, Math.max(1, 21 - suffix.length))}${suffix}`;
    if (!takenCode(next, exceptId)) return next;
  }
  throw Object.assign(new Error("Não consegui um código novo."), { status: 422 });
}

function productInput(current, patch) {
  return {
    title: current.title,
    subtitle: current.subtitle,
    description: current.description,
    price: current.price,
    horizontal: current.horizontal,
    bridge: current.bridge,
    temple: current.temple,
    image: current.image,
    photos: current.photos,
    cost: current.cost,
    material: current.material,
    shape: current.shape,
    audience: current.audience,
    age: current.age,
    brand: current.brand,
    supplier: current.supplier,
    detail: current.detail,
    fit: current.fit,
    reorder: current.reorder,
    variants: current.variants,
    code: current.code,
    line: current.line,
    group: current.group,
    category: current.category,
    name: current.name,
    published: current.published !== false,
    note: current.note,
    ...patch
  };
}

function blankProduct(code) {
  return {
    id: `n-${crypto.randomBytes(4).toString("hex")}`,
    code,
    group: "A classificar",
    line: "A classificar",
    category: "A classificar",
    name: "",
    title: "",
    subtitle: "",
    description: "",
    price: 0,
    note: "",
    published: false,
    image: "",
    photos: [],
    cost: null,
    material: "",
    shape: "",
    audience: "",
    age: "",
    brand: "",
    supplier: "",
    detail: "",
    fit: "",
    reorder: "",
    variants: [{ name: "C1", label: "", image: "", color: "#8a6844", visible: false }]
  };
}

function create(input) {
  const code = uniqueCode(input && input.code ? input.code : "NOVO");
  const blank = blankProduct(code);
  const product = applyEdit(blank, { ...blank, ...(input || {}), code, published: false });
  products.push(product);
  saveFile();
  return structuredClone(product);
}

function duplicate(id) {
  const current = products.find((item) => item.id === id);
  if (!current) throw Object.assign(new Error("Não encontrei essa armação."), { status: 404 });
  const copy = blankProduct(uniqueCode(current.code));
  const product = applyEdit(copy, productInput(current, {
    code: copy.code,
    published: false,
    variants: current.variants
  }));
  product.id = copy.id;
  products.push(product);
  saveFile();
  return structuredClone(product);
}

function updateMany(ids, patch) {
  const list = Array.isArray(ids) ? ids.map((item) => String(item || "")).filter(Boolean) : [];
  if (!list.length) throw Object.assign(new Error("Escolha ao menos uma armação."), { status: 422 });
  if (list.length > 200) throw Object.assign(new Error("Dá para atualizar até 200 armações por vez."), { status: 422 });
  const source = patch && typeof patch === "object" ? patch : {};
  const cleanPatch = {};
  if ("published" in source) cleanPatch.published = Boolean(source.published);
  if ("note" in source) cleanPatch.note = source.note;
  if ("group" in source) {
    const group = text(source.group, 40);
    if (!group) throw Object.assign(new Error("Informe a coleção."), { status: 422 });
    cleanPatch.group = group;
  }
  if (!Object.keys(cleanPatch).length) throw Object.assign(new Error("Nada para aplicar."), { status: 422 });
  const updated = [];
  const errors = [];
  let changed = false;
  for (const id of list) {
    const index = products.findIndex((item) => item.id === id);
    if (index < 0) {
      errors.push({ id, error: "Não encontrei essa armação." });
      continue;
    }
    try {
      products[index] = applyEdit(products[index], productInput(products[index], cleanPatch));
      updated.push(structuredClone(products[index]));
      changed = true;
    } catch (error) {
      errors.push({ id, code: products[index].code, error: error.message });
    }
  }
  if (changed) saveFile();
  return { products: updated, errors };
}

function update(id, input) {
  const index = products.findIndex((item) => item.id === id);
  if (index < 0) throw Object.assign(new Error("Não encontrei essa armação."), { status: 404 });
  products[index] = applyEdit(products[index], input);
  saveFile();
  return structuredClone(products[index]);
}

function sniff(buffer) {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.length > 8 && buffer[0] === 0x89 && buffer.toString("ascii", 1, 4) === "PNG") return "image/png";
  if (buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (buffer.length > 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12).toLowerCase();
    if (brand.startsWith("hei") || brand === "mif1" || brand === "msf1") return "image/heic";
  }
  return "";
}

function saveUpload(code, originalName, buffer, mime) {
  const sniffed = sniff(buffer);
  if (sniffed === "image/heic") {
    throw Object.assign(new Error("Essa foto está em HEIC, do iPhone. Envie de novo em JPG."), { status: 415 });
  }
  const ext = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[sniffed];
  if (!ext) throw Object.assign(new Error("Use uma foto JPG, PNG ou WebP."), { status: 415 });
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
    throw Object.assign(new Error("A foto precisa ter até 5 MB."), { status: 413 });
  }
  const safeCode = String(code || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!safeCode) throw Object.assign(new Error("Código da armação ausente."), { status: 422 });
  const base = path.basename(String(originalName || "foto"), path.extname(String(originalName || "")))
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "foto";
  const dir = path.join(UPLOAD_DIR, safeCode);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${base}-${Date.now().toString(36)}${ext}`;
  fs.writeFileSync(path.join(dir, filename), buffer);
  return `uploads/${safeCode}/${filename}`;
}

function uploadFile(relative) {
  const clean = String(relative || "").replace(/^\/+/, "");
  if (!clean || clean.includes("..") || clean.includes("\\")) return "";
  const target = path.resolve(UPLOAD_DIR, clean);
  if (target !== UPLOAD_DIR && !target.startsWith(UPLOAD_DIR + path.sep)) return "";
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) return "";
  return target;
}

function sectionPath(product) {
  const kind = kindOf(product.category);
  if (kind === "sol") return "/oculos-de-sol";
  if (kind === "acessorios") return "/acessorios";
  return "/oculos-de-grau";
}

function xml(value) {
  return String(value || "").replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&apos;",
    "\"": "&quot;"
  }[char]));
}

function shoppingId(code, name, used) {
  const slug = String(name || "cor").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "cor";
  let id = `${code}-${slug}`;
  let n = 2;
  while (used.has(id)) {
    id = `${code}-${slug}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function feedXml(origin) {
  const base = String(origin || "https://lukforme.com").replace(/\/$/, "");
  const used = new Set();
  const items = [];
  for (const product of publicList()) {
    const variants = product.variants.length ? product.variants : [{ name: "", image: product.image, color: "" }];
    const label = product.title || product.name || product.line || "Armação";
    for (const variant of variants) {
      const title = `${label} ${product.code}${variant.name ? ` ${variant.name}` : ""}`.replace(/\s+/g, " ").trim().slice(0, 150);
      const description = (product.description
        || `Armação ${label} ${product.code}${variant.name ? `, cor ${variant.name}` : ""}. ${product.category}. Somente a armação, lente sob receita.`
      ).slice(0, 5000);
      const page = new URL(`/p/${encodeURIComponent(product.code)}`, `${base}/`);
      if (variant.name) page.searchParams.set("cor", variant.name);
      const image = variant.image || product.image;
      if (!image) continue;
      const category = kindOf(product.category) === "sol" ? "178" : "524";
      items.push(`    <item>
      <g:id>${xml(shoppingId(product.code, variant.name, used))}</g:id>
      <g:item_group_id>${xml(product.code)}</g:item_group_id>
      <g:title>${xml(title)}</g:title>
      <g:description>${xml(description)}</g:description>
      <g:link>${xml(page.href)}</g:link>
      <g:image_link>${xml(new URL(image, `${base}/`).href)}</g:image_link>
      <g:availability>${product.note || variant.availability === "encomenda" ? "preorder" : "in_stock"}</g:availability>
      <g:price>${product.price.toFixed(2)} BRL</g:price>
      <g:brand>Luk for Me</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:mpn>${xml(product.code)}</g:mpn>
      ${variant.name ? `<g:color>${xml(variant.name)}</g:color>` : ""}
      <g:google_product_category>${category}</g:google_product_category>
    </item>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Luk for Me</title>
    <link>${xml(base)}/</link>
    <description>Armações da Ótica Luk for Me</description>
${items.join("\n")}
  </channel>
</rss>
`;
}

load();

module.exports = {
  DATA_DIR,
  UPLOAD_DIR,
  list,
  takeSold,
  publicList,
  script,
  update,
  create,
  duplicate,
  updateMany,
  remove,
  saveUpload,
  uploadFile,
  feedXml,
  imageFile
};
