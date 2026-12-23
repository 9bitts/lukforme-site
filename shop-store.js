const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
const CARTS_FILE = path.join(DATA_DIR, "carts.json");
const RECEIPTS_DIR = path.join(DATA_DIR, "receipts");
const CONTACT_PAGE = path.join(ROOT, "lentes-de-contato.html");
const FREE_FROM = 80000;
const SHIP_CENTS = 2800;

const STAGES = [
  ["aberto", "Em aberto"],
  ["pago", "Pago"],
  ["receita", "Aguardando receita"],
  ["receita-ok", "Receita recebida"],
  ["lente", "Lente orçada"],
  ["lente-paga", "Lente paga"],
  ["sem-lente", "Sem lente"],
  ["laboratorio", "No laboratório"],
  ["envio", "Enviado"],
  ["retirada", "Pronto para retirar"],
  ["entregue", "Entregue"]
];

function fail(message, status = 422, extra) {
  throw Object.assign(new Error(message), { status }, extra || {});
}

function text(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function decode(value) {
  return text(String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " "), 120);
}

function parseBrl(value) {
  const clean = String(value || "").replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const amount = Number(clean);
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

function validCpf(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!/^\d{11}$/.test(digits) || /^(\d)\1+$/.test(digits)) return false;
  const digit = (length) => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) sum += Number(digits[index]) * (length + 1 - index);
    const mod = (sum * 10) % 11;
    return mod === 10 ? 0 : mod;
  };
  return digit(9) === Number(digits[9]) && digit(10) === Number(digits[10]);
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 120;
}

function displayName(product) {
  if (product.title) return product.title;
  if (product.name) return product.name;
  if (product.line === "TR") return "Comfort";
  if (product.group === "Solar") return "Solar";
  return product.line || product.code;
}

function variantOf(product, color) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (!variants.length) return null;
  if (!color) return variants.length === 1 ? variants[0] : null;
  return variants.find((item) => item.name.toLowerCase() === String(color).toLowerCase()) || null;
}

function chargeCents(product, onSale, percent, variant) {
  const full = Math.round(Number(product.price) * 100);
  if (!onSale || product.note || (variant && variant.availability === "encomenda")) return full;
  return Math.round(full * (100 - percent) / 100);
}

let contacts = null;

function contactCatalog() {
  if (contacts) return contacts;
  const html = fs.readFileSync(CONTACT_PAGE, "utf8");
  const found = [];
  const blocks = html.split(/<div class="contact-block">/i).slice(1);
  blocks.forEach((block) => {
    const brand = decode((block.match(/<h3>([^<]+)<\/h3>/i) || [])[1] || "");
    const rows = block.matchAll(/<li class="contact-row"><span>([^<]+)<\/span><b>([^<]+)<\/b>/gi);
    for (const row of rows) {
      const name = decode(row[1]);
      const cents = parseBrl(row[2]);
      if (brand && name && cents >= 100) found.push({ brand, name, cents });
    }
  });
  contacts = found;
  return contacts;
}

function freightCents(goodsCents, mode) {
  if (mode !== "ship") return 0;
  if (goodsCents >= FREE_FROM) return 0;
  return SHIP_CENTS;
}

function customerOf(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const name = text(source.name, 80);
  const email = text(source.email, 120).toLowerCase();
  const whatsapp = String(source.whatsapp || "").replace(/\D/g, "").slice(0, 13);
  const cpf = String(source.cpf || "").replace(/\D/g, "");
  if (name.length < 3) fail("Informe o nome de quem compra.");
  if (!validEmail(email)) fail("Informe um e-mail válido.");
  if (whatsapp.length < 10) fail("Informe o WhatsApp com DDD.");
  if (!validCpf(cpf)) fail("Informe um CPF válido.");
  return { name, email, whatsapp, cpf };
}

function deliveryOf(raw, goodsCents) {
  const source = raw && typeof raw === "object" ? raw : {};
  const mode = source.mode === "ship" ? "ship" : "pickup";
  const freight = freightCents(goodsCents, mode);
  if (mode === "pickup") return { mode, freightCents: 0 };
  const cep = String(source.cep || "").replace(/\D/g, "");
  const street = text(source.street, 80);
  const number = text(source.number, 20);
  const district = text(source.district, 60);
  const city = text(source.city, 60);
  const state = text(source.state, 2).toUpperCase();
  const complement = text(source.complement, 40);
  if (cep.length !== 8) fail("Informe o CEP com 8 números.");
  if (!street || !number || !district || !city || !/^[A-Z]{2}$/.test(state)) fail("Complete o endereço de entrega.");
  return { mode, cep, street, number, district, city, state, complement, freightCents: freight };
}

function quoteLoja(catalog, rawItems, onSale, percent) {
  if (!Array.isArray(rawItems) || !rawItems.length) fail("O carrinho está vazio.");
  if (rawItems.length > 8) fail("O pedido aceita até 8 peças.");
  const items = rawItems.map((raw) => {
    const source = raw && typeof raw === "object" ? raw : {};
    const code = text(source.code, 21);
    const product = catalog.find((item) => item.code.toLowerCase() === code.toLowerCase());
    if (!product) fail("Não encontrei uma peça do carrinho.");
    const qty = Math.round(Number(source.qty) || 1);
    if (qty < 1 || qty > 3) fail("A quantidade de cada peça fica entre 1 e 3.");
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const variant = variantOf(product, text(source.color, 40));
    if (variants.length > 1 && !variant) fail(`Escolha a cor de ${product.code}.`);
    const unit = chargeCents(product, onSale, percent, variant);
    if (!Number.isInteger(unit) || unit < 100) fail(`${product.code} está sem preço para pagamento.`);
    const category = text(product.category, 40);
    const lensLater = /^grau/i.test(category) || (/^solar/i.test(category) && source.degree === true);
    const color = variant ? variant.name : "";
    const name = displayName(product);
    const piece = lensLater ? "Somente a armação, sem lente." : "Peça avulsa.";
    return {
      code: product.code,
      name,
      color,
      category,
      qty,
      cents: unit,
      lensLater,
      description: `${name} ${product.code}${color ? `, cor ${color}` : ""}. ${piece}`.slice(0, 120)
    };
  });
  const goodsCents = items.reduce((sum, item) => sum + item.cents * item.qty, 0);
  return { items, goodsCents, lensLater: items.some((item) => item.lensLater) };
}

function quoteContato(rawItems) {
  if (!Array.isArray(rawItems) || !rawItems.length) fail("O pedido de lentes está vazio.");
  if (rawItems.length > 12) fail("O pedido aceita até 12 lentes.");
  const catalog = contactCatalog();
  const items = rawItems.map((raw) => {
    const source = raw && typeof raw === "object" ? raw : {};
    const brand = text(source.brand, 80);
    const name = text(source.name, 80);
    const qty = Math.round(Number(source.qty) || 1);
    if (qty < 1 || qty > 12) fail("A quantidade de cada lente fica entre 1 e 12.");
    const found = catalog.find((item) => item.brand === brand && item.name === name);
    if (!found) fail("Não encontrei essa lente de contato.");
    return {
      code: "",
      name: found.name,
      brand: found.brand,
      color: "",
      category: "Contato",
      qty,
      cents: found.cents,
      lensLater: false,
      description: `Lente de contato ${found.brand} ${found.name}`.slice(0, 120)
    };
  });
  const goodsCents = items.reduce((sum, item) => sum + item.cents * item.qty, 0);
  return { items, goodsCents, lensLater: false };
}

function preview(catalog, body, onSale, percent) {
  const lane = body.lane === "contato" ? "contato" : "loja";
  const quoted = lane === "contato"
    ? quoteContato(body.items || [])
    : quoteLoja(catalog, body.items || [], onSale, percent);
  const mode = body.delivery && body.delivery.mode === "ship" ? "ship" : "pickup";
  const freight = freightCents(quoted.goodsCents, mode);
  return {
    lane,
    goodsCents: quoted.goodsCents,
    freightCents: freight,
    totalCents: quoted.goodsCents + freight,
    lensLater: quoted.lensLater,
    items: quoted.items,
    freeFrom: FREE_FROM,
    shipCents: SHIP_CENTS
  };
}

function prepareCheckout(catalog, body, onSale, percent) {
  const customer = customerOf(body.customer);
  const lane = body.lane === "contato" ? "contato" : "loja";
  const quoted = lane === "contato"
    ? quoteContato(body.items)
    : quoteLoja(catalog, body.items, onSale, percent);
  const delivery = deliveryOf(body.delivery, quoted.goodsCents);
  let prescription = "skip";
  if (quoted.lensLater) prescription = body.prescription === "now" ? "now" : "later";
  const totalCents = quoted.goodsCents + delivery.freightCents;
  if (totalCents < 100) fail("Esse pedido está sem valor para pagamento.");
  const payItems = quoted.items.map((item) => ({
    quantity: item.qty,
    price: item.cents,
    description: item.description
  }));
  if (delivery.freightCents > 0) payItems.push({ quantity: 1, price: delivery.freightCents, description: "Entrega" });
  return { customer, lane, quoted, delivery, prescription, totalCents, payItems };
}

function foldOrders(lines) {
  const map = new Map();
  for (const order of lines || []) {
    if (!order || !order.orderNsu) continue;
    const prev = map.get(order.orderNsu) || {};
    const history = Array.isArray(prev.history) ? prev.history.slice() : [];
    if (prev.stage && order.stage && prev.stage !== order.stage) {
      history.push({ stage: order.stage, at: order.paidAt || order.createdAt || "" });
    }
    map.set(order.orderNsu, { ...prev, ...order, history: history.slice(-30) });
  }
  return [...map.values()];
}

function stageAfterPay(order) {
  if ((order.items || []).some((item) => item.lensLater)) {
    return order.prescription === "now" && order.receiptFile ? "receita-ok" : "receita";
  }
  return "pago";
}

function stageLabel(stage) {
  const found = STAGES.find((item) => item[0] === stage);
  return found ? found[1] : stage || "";
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value)}\n`);
  fs.renameSync(temporary, file);
}

function loadAccounts() {
  const data = readJson(ACCOUNTS_FILE, []);
  return Array.isArray(data) ? data : [];
}

function hashPassword(password, salt = crypto.randomBytes(16)) {
  const hash = crypto.scryptSync(String(password), salt, 32);
  return { salt: salt.toString("base64url"), hash: hash.toString("base64url") };
}

function passwordOk(password, saved) {
  if (!saved || !saved.salt || !saved.hash) return false;
  const salt = Buffer.from(saved.salt, "base64url");
  const expected = Buffer.from(saved.hash, "base64url");
  const hash = crypto.scryptSync(String(password), salt, 32);
  return hash.length === expected.length && crypto.timingSafeEqual(hash, expected);
}

function publicAccount(account) {
  if (!account) return null;
  return {
    name: account.name || "",
    email: account.email || "",
    whatsapp: account.whatsapp || "",
    cpf: account.cpf || "",
    hasPassword: Boolean(account.password),
    address: account.address || null,
    createdAt: account.createdAt || ""
  };
}

function upsertAccount(customer, password, sessionEmail) {
  const accounts = loadAccounts();
  let current = accounts.find((item) => item.email === customer.email);
  const sameSession = sessionEmail && sessionEmail === customer.email;
  if (!current) {
    current = {
      ...customer,
      password: null,
      address: null,
      createdAt: new Date().toISOString()
    };
    accounts.push(current);
  } else if (current.password && !sameSession && !passwordOk(password, current.password)) {
    fail("Este e-mail já tem senha. Entre para continuar.", 401, { needPassword: true });
  } else {
    current.name = customer.name;
    current.whatsapp = customer.whatsapp;
    current.cpf = customer.cpf;
  }
  if (password && String(password).length >= 6 && !current.password) current.password = hashPassword(password);
  writeJson(ACCOUNTS_FILE, accounts);
  return current;
}

function loginAccount(email, password) {
  const account = loadAccounts().find((item) => item.email === text(email, 120).toLowerCase());
  if (!account || !account.password || !passwordOk(password, account.password)) fail("E-mail ou senha não conferem.", 401);
  return account;
}

function setPassword(email, password) {
  if (String(password || "").length < 6) fail("A senha precisa de pelo menos 6 caracteres.");
  const accounts = loadAccounts();
  const current = accounts.find((item) => item.email === email);
  if (!current) fail("Entre para criar a senha.", 401);
  if (current.password) fail("Esta conta já tem senha. Entre com ela.");
  current.password = hashPassword(password);
  writeJson(ACCOUNTS_FILE, accounts);
  return current;
}

function saveAddress(email, delivery) {
  if (!email || !delivery || delivery.mode !== "ship") return;
  const accounts = loadAccounts();
  const current = accounts.find((item) => item.email === email);
  if (!current) return;
  current.address = delivery;
  writeJson(ACCOUNTS_FILE, accounts);
}

function loadCarts() {
  const data = readJson(CARTS_FILE, {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

function slimLine(raw, lane) {
  const source = raw && typeof raw === "object" ? raw : {};
  const qty = Math.max(1, Math.min(12, Math.round(Number(source.qty) || 1)));
  if (lane === "contato") {
    return { brand: text(source.brand, 80), name: text(source.name, 80), qty };
  }
  return {
    code: text(source.code, 21),
    color: text(source.color, 40),
    qty: Math.min(qty, 3),
    degree: source.degree === true
  };
}

function saveCart(id, body, email) {
  if (!/^[a-zA-Z0-9-]{8,40}$/.test(id)) fail("Carrinho inválido.");
  const source = body && typeof body === "object" ? body : {};
  const carts = loadCarts();
  const cutoff = Date.now() - 45 * 24 * 60 * 60 * 1000;
  Object.keys(carts).forEach((key) => {
    if (Date.parse(carts[key] && carts[key].updatedAt) < cutoff) delete carts[key];
  });
  carts[id] = {
    id,
    email: text(email, 120).toLowerCase(),
    loja: (Array.isArray(source.loja) ? source.loja : []).slice(0, 8).map((item) => slimLine(item, "loja")).filter((item) => item.code),
    contato: (Array.isArray(source.contato) ? source.contato : []).slice(0, 12).map((item) => slimLine(item, "contato")).filter((item) => item.name),
    updatedAt: new Date().toISOString()
  };
  writeJson(CARTS_FILE, carts);
  return carts[id];
}

function shopSnapshot() {
  return {
    accounts: loadAccounts().map((account) => ({
      name: account.name || "",
      email: account.email || "",
      whatsapp: account.whatsapp || "",
      createdAt: account.createdAt || "",
      hasPassword: Boolean(account.password)
    })),
    carts: Object.values(loadCarts())
      .filter((cart) => (cart.loja || []).length || (cart.contato || []).length)
      .map((cart) => ({
        id: cart.id,
        email: cart.email || "",
        pieces: (cart.loja || []).reduce((sum, item) => sum + item.qty, 0) + (cart.contato || []).reduce((sum, item) => sum + item.qty, 0),
        updatedAt: cart.updatedAt || ""
      }))
  };
}

function imageKind(buffer) {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8) return "jpg";
  if (buffer.length > 8 && buffer[0] === 0x89 && buffer[1] === 0x50) return "png";
  if (buffer.length > 12 && buffer.slice(0, 4).toString() === "RIFF" && buffer.slice(8, 12).toString() === "WEBP") return "webp";
  return "";
}

function saveReceipt(orderNsu, dataUrl) {
  if (!/^lfm-[a-z0-9-]+$/i.test(orderNsu)) fail("Pedido inválido.");
  const match = String(dataUrl || "").match(/^data:image\/(?:jpeg|jpg|png|webp);base64,([a-z0-9+/=\s]+)$/i);
  if (!match) fail("Envie uma foto em JPG, PNG ou WebP.");
  const buffer = Buffer.from(match[1].replace(/\s/g, ""), "base64");
  if (!buffer.length || buffer.length > 2_500_000) fail("A foto precisa ter até 2,5 MB.");
  const kind = imageKind(buffer);
  if (!kind) fail("Não reconheci essa foto.");
  fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
  const filename = `${orderNsu}.${kind}`;
  fs.writeFileSync(path.join(RECEIPTS_DIR, filename), buffer);
  return filename;
}

function receiptFile(name) {
  if (!/^lfm-[a-z0-9-]+\.(jpg|png|webp)$/i.test(name || "")) return "";
  const file = path.join(RECEIPTS_DIR, name);
  return fs.existsSync(file) ? file : "";
}

function deliveryLine(delivery) {
  if (!delivery || delivery.mode !== "ship") return "Retirada na loja";
  return [delivery.street, delivery.number, delivery.complement, delivery.district, delivery.city, delivery.state, delivery.cep]
    .filter(Boolean)
    .join(", ");
}

function adminOrder(order) {
  const stage = order.stage || (order.paid ? "pago" : "aberto");
  const items = Array.isArray(order.items) ? order.items : [];
  return {
    orderNsu: String(order.orderNsu || ""),
    kind: String(order.kind || ""),
    lane: String(order.lane || "loja"),
    code: String(order.code || ""),
    color: String(order.color || ""),
    description: String(order.description || ""),
    cents: Number(order.cents || 0),
    goodsCents: Number(order.goodsCents || order.cents || 0),
    createdAt: String(order.createdAt || ""),
    paid: order.paid === true,
    method: String(order.method || ""),
    receiptUrl: String(order.receiptUrl || ""),
    paidAt: String(order.paidAt || ""),
    stage,
    stageLabel: stageLabel(stage),
    prescription: String(order.prescription || ""),
    hasReceipt: Boolean(order.receiptFile),
    lensCents: Number(order.lensCents || 0),
    lensPaid: order.lensPaid === true,
    deadline: String(order.deadline || ""),
    tracking: String(order.tracking || ""),
    deliveredAt: String(order.deliveredAt || ""),
    warrantyUntil: String(order.warrantyUntil || ""),
    customer: order.customer || null,
    deliveryMode: order.delivery && order.delivery.mode === "ship" ? "ship" : (order.delivery ? "pickup" : ""),
    deliveryLine: order.delivery ? deliveryLine(order.delivery) : "",
    freightCents: Number(order.delivery && order.delivery.freightCents || 0),
    items: items.map((item) => ({
      code: item.code || "",
      name: item.name || "",
      brand: item.brand || "",
      color: item.color || "",
      category: item.category || "",
      qty: Number(item.qty || 1),
      cents: Number(item.cents || 0),
      lensLater: item.lensLater === true
    }))
  };
}

function customerOrder(order) {
  const view = adminOrder(order);
  if (view.customer) {
    view.customer = {
      name: view.customer.name || "",
      email: view.customer.email || "",
      whatsapp: view.customer.whatsapp || ""
    };
  }
  return view;
}

module.exports = {
  FREE_FROM,
  SHIP_CENTS,
  STAGES,
  fail,
  validCpf,
  contactCatalog,
  freightCents,
  prepareCheckout,
  preview,
  stageAfterPay,
  foldOrders,
  stageLabel,
  upsertAccount,
  loginAccount,
  setPassword,
  saveAddress,
  publicAccount,
  loadAccounts,
  saveCart,
  shopSnapshot,
  saveReceipt,
  receiptFile,
  adminOrder,
  customerOrder,
  deliveryLine
};
