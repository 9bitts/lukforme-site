const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const ROOT = __dirname;
loadEnv(path.join(ROOT, ".env"));
const store = require("./catalog-store");
const finance = require("./finance-store");
const settings = require("./settings-store");
const shop = require("./shop-store");
const HANDLE = "oticalukforme";
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.jsonl");
const ALLOWED_HOSTS = new Set(["lukforme.com", "www.lukforme.com", "lukfor.me", "www.lukfor.me", "localhost", "127.0.0.1"]);
const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-XSS-Protection": "1; mode=block",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob: https: *; style-src 'self' 'unsafe-inline' https: *; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https: *; worker-src 'self' blob:; font-src 'self' data: https: *; connect-src 'self' https: *; media-src 'self' https: *; object-src 'none'; frame-src 'self' https: *; base-uri 'self'"
};
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".task": "application/octet-stream",
  ".woff2": "font/woff2"
};

let catalog = store.publicList();
const orders = new Map();
loadOrders();

const hits = new Map();

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === "/health") {
    res.writeHead(200, { ...SECURITY, "Content-Type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }

  if (pathname === "/api/checkout" && req.method === "POST") {
    handleCheckout(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/checkout/resumo" && req.method === "POST") {
    handleQuote(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/checkout/lente" && req.method === "POST") {
    handleLensCheckout(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/carrinho" && req.method === "POST") {
    handleCart(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/conta" && req.method === "GET") {
    handleAccount(req, res);
    return;
  }
  if (pathname === "/api/conta/entrar" && req.method === "POST") {
    handleAccountLogin(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/conta/sair" && req.method === "POST") {
    handleAccountLogout(req, res);
    return;
  }
  if (pathname === "/api/conta/senha" && req.method === "POST") {
    handleAccountPassword(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/pedido" && req.method === "GET") {
    handleOrderRead(req, res, url);
    return;
  }
  if (pathname === "/api/pedido/receita" && req.method === "POST") {
    handleReceipt(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/pedido/receita" && req.method === "GET") {
    handleReceiptRead(req, res, url);
    return;
  }
  if (pathname === "/api/pagamento" && req.method === "POST") {
    handlePayment(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/webhook/infinitepay" && req.method === "POST") {
    handleWebhook(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/login" && req.method === "POST") {
    handleAdminLogin(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/logout" && req.method === "POST") {
    handleAdminLogout(req, res);
    return;
  }
  if (pathname === "/api/admin/session" && req.method === "GET") {
    sendJson(res, adminOk(req) ? 200 : 401, adminOk(req) ? { ok: true } : { error: "Entre para continuar." });
    return;
  }
  if (pathname === "/api/admin/products" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, { products: store.list() });
    return;
  }
  if (pathname === "/api/admin/products" && req.method === "POST") {
    handleAdminCreate(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/products/bulk" && req.method === "POST") {
    handleAdminBulk(req, res).catch((error) => fail(res, error));
    return;
  }
  const adminDuplicate = pathname.match(/^\/api\/admin\/products\/([^/]+)\/duplicate$/);
  if (adminDuplicate && req.method === "POST") {
    try {
      handleAdminDuplicate(req, res, decodeURIComponent(adminDuplicate[1]));
    } catch (error) {
      fail(res, error);
    }
    return;
  }
  const adminProduct = pathname.match(/^\/api\/admin\/products\/([^/]+)$/);
  if (adminProduct && req.method === "PUT") {
    handleAdminSave(req, res, decodeURIComponent(adminProduct[1])).catch((error) => fail(res, error));
    return;
  }
  if (adminProduct && req.method === "DELETE") {
    handleAdminDelete(req, res, decodeURIComponent(adminProduct[1]));
    return;
  }
  if (pathname === "/api/admin/upload" && req.method === "POST") {
    handleAdminUpload(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/finance" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, finance.snapshot());
    return;
  }
  if (pathname === "/api/admin/finance/export" && req.method === "GET") {
    exportFinance(req, res, url);
    return;
  }
  if (pathname === "/api/admin/finance/sales" && req.method === "POST") {
    saveFinance(req, res, finance.saveSale).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/finance/purchases" && req.method === "POST") {
    saveFinance(req, res, finance.savePurchase, finance.savePurchases).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/finance/statements" && req.method === "POST") {
    saveFinance(req, res, finance.saveStatement, finance.saveStatements).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/finance/stock" && req.method === "POST") {
    saveFinance(req, res, finance.saveStock, finance.saveStocks).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/finance/tasks" && req.method === "POST") {
    saveFinance(req, res, finance.saveTask, finance.saveTasks).catch((error) => fail(res, error));
    return;
  }
  if (pathname === "/api/admin/orders" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, { orders: listOrders(), shop: shop.shopSnapshot() });
    return;
  }
  if (pathname === "/api/admin/settings" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, { settings: settings.load() });
    return;
  }
  if (pathname === "/api/admin/settings" && req.method === "PUT") {
    handleAdminSettings(req, res).catch((error) => fail(res, error));
    return;
  }
  const financeSale = pathname.match(/^\/api\/admin\/finance\/sales\/([^/]+)$/);
  if (financeSale && req.method === "DELETE") {
    removeFinance(req, res, () => finance.removeSale(decodeURIComponent(financeSale[1])));
    return;
  }
  const financePurchase = pathname.match(/^\/api\/admin\/finance\/purchases\/([^/]+)$/);
  if (financePurchase && req.method === "DELETE") {
    removeFinance(req, res, () => finance.removePurchase(decodeURIComponent(financePurchase[1])));
    return;
  }
  const financeStatement = pathname.match(/^\/api\/admin\/finance\/statements\/([^/]+)$/);
  if (financeStatement && req.method === "DELETE") {
    removeFinance(req, res, () => finance.removeStatement(decodeURIComponent(financeStatement[1])));
    return;
  }
  const financeStock = pathname.match(/^\/api\/admin\/finance\/stock\/([^/]+)$/);
  if (financeStock && req.method === "DELETE") {
    removeFinance(req, res, () => finance.removeStock(decodeURIComponent(financeStock[1])));
    return;
  }
  const financeTask = pathname.match(/^\/api\/admin\/finance\/tasks\/([^/]+)$/);
  if (financeTask && req.method === "POST") {
    saveFinance(req, res, (body) => finance.setTask(decodeURIComponent(financeTask[1]), body.done)).catch((error) => fail(res, error));
    return;
  }
  if (financeTask && req.method === "DELETE") {
    removeFinance(req, res, () => finance.removeTask(decodeURIComponent(financeTask[1])));
    return;
  }
  if (pathname === "/api/admin/orders/stage" && req.method === "POST") {
    handleOrderStage(req, res).catch((error) => fail(res, error));
    return;
  }
  if (pathname.startsWith("/api/")) {
    sendJson(res, 405, { error: "Método não aceito." });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, SECURITY);
    res.end();
    return;
  }

  if (pathname === "/js/site-settings.js") {
    const body = Buffer.from(settings.script());
    res.writeHead(200, {
      ...SECURITY,
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Content-Length": body.length
    });
    res.end(req.method === "HEAD" ? undefined : body);
    return;
  }
  if (pathname === "/js/catalog-data.js") {
    const body = Buffer.from(store.script());
    res.writeHead(req.method === "HEAD" ? 200 : 200, {
      ...SECURITY,
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Content-Length": body.length
    });
    res.end(req.method === "HEAD" ? undefined : body);
    return;
  }
  if (pathname === "/feeds/google-shopping.xml") {
    const body = Buffer.from(store.feedXml(publicOrigin(req)));
    res.writeHead(200, {
      ...SECURITY,
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "Content-Length": body.length
    });
    res.end(req.method === "HEAD" ? undefined : body);
    return;
  }
  if (pathname.startsWith("/uploads/")) {
    serveUpload(req, res, pathname.slice("/uploads/".length));
    return;
  }

  if (pathname === "/index.html") {
    redirect(res, `/${url.search}`);
    return;
  }
  const html = pathname.match(/^(.*)\.html$/);
  if (html) {
    redirect(res, `${html[1] || "/"}${url.search}`);
    return;
  }

  serveStatic(req, res, pathname);
});

const port = Number(process.env.PORT) || 8080;
server.listen(port, () => {
  console.log(`Luk for Me em http://localhost:${port}`);
});

function loadEnv(file) {
  let text = "";
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return;
  }
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function loadOrders() {
  let text = "";
  try {
    text = fs.readFileSync(ORDERS_FILE, "utf8");
  } catch {
    return;
  }
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const order = JSON.parse(line);
      if (order && order.orderNsu) orders.set(order.orderNsu, order);
    } catch {
      /* linha incompleta */
    }
  }
}

function remember(order) {
  orders.set(order.orderNsu, order);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(ORDERS_FILE, `${JSON.stringify(order)}\n`);
}

function cents(price) {
  return Math.round(Number(price) * 100);
}

function onSale(product) {
  return settings.campaignOn() && !product.note;
}

function chargeCents(product) {
  const full = cents(product.price);
  if (!onSale(product)) return full;
  return Math.round(full * (100 - settings.campaignPercent()) / 100);
}

function displayName(product) {
  if (product.title) return product.title;
  if (product.name) return product.name;
  if (product.line === "TR") return "Comfort";
  if (product.group === "Solar") return "Solar";
  return product.line;
}

function variantOf(product, color) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (!variants.length) return null;
  if (!color) return variants.length === 1 ? variants[0] : null;
  return variants.find((item) => item.name.toLowerCase() === String(color).toLowerCase()) || null;
}

function publicOrigin(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const hostHeader = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  const hostname = hostHeader.replace(/:\d+$/, "").toLowerCase();
  const forwarded = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const proto = forwarded || (hostname === "localhost" || hostname === "127.0.0.1" ? "http" : "https");
  if (!ALLOWED_HOSTS.has(hostname)) return "https://lukforme.com";
  return `${proto}://${hostHeader}`;
}

function clientIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket.remoteAddress || "local";
}

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < 60_000);
  if (recent.length >= 12) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function readBody(req, limit = 8192) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("Pedido grande demais."), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function readJson(req, limit) {
  const text = await readBody(req, limit || 8192);
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("Não entendi o pedido."), { status: 400 });
  }
}

async function infinitePay(apiPath, body) {
  const key = process.env.INFINITEPAY_KEY;
  if (!key) throw Object.assign(new Error("Pagamento indisponível no momento."), { status: 503 });
  const response = await fetch(`https://api.checkout.infinitepay.io${apiPath}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": key
    },
    body: JSON.stringify(body)
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  return { ok: response.ok, status: response.status, data };
}

function findCheckoutUrl(value) {
  if (typeof value === "string" && /^https:\/\/([a-z0-9-]+\.)*infinitepay\.io\//i.test(value)) return value;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findCheckoutUrl(item);
      if (found) return found;
    }
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      const found = findCheckoutUrl(item);
      if (found) return found;
    }
  }
  return "";
}

function validUntil() {
  const when = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(when);
  const get = (type) => parts.find((part) => part.type === type)?.value || "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}-03:00`;
}

async function handleCheckout(req, res) {
  if (limited(clientIp(req))) {
    sendJson(res, 429, { error: "Muitas tentativas agora. Espere um minuto." });
    return;
  }
  const body = await readJson(req, 48 * 1024);
  if (body && body.customer) {
    await checkoutCart(req, res, body);
    return;
  }
  const code = String(body.code || "").trim();
  const product = catalog.find((item) => item.code.toLowerCase() === code.toLowerCase());
  if (!product) {
    sendJson(res, 404, { error: "Não encontrei essa armação." });
    return;
  }
  const variant = variantOf(product, String(body.color || "").trim());
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (variants.length > 1 && !variant) {
    sendJson(res, 400, { error: "Escolha a cor da armação." });
    return;
  }
  const price = chargeCents(product);
  if (!Number.isInteger(price) || price < 100) {
    sendJson(res, 422, { error: "Essa armação está sem preço para pagamento." });
    return;
  }

  const color = variant ? `, cor ${variant.name}` : "";
  const promo = onSale(product) ? ` Campanha, ${settings.campaignPercent()}%.` : "";
  const description = `Armação ${displayName(product)} ${product.code} (${product.category})${color}. Somente a armação, sem lente.${promo}`.slice(0, 180);
  const orderNsu = `lfm-${product.code}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const origin = publicOrigin(req);
  const payload = {
    handle: HANDLE,
    order_nsu: orderNsu,
    redirect_url: `${origin}/pedido`,
    items: [{ quantity: 1, price, description }],
    options: {
      single_payment: true,
      valid_until: validUntil()
    }
  };
  if (origin.startsWith("https://")) payload.webhook_url = `${origin}/api/webhook/infinitepay`;

  const result = await infinitePay("/links", payload);
  const url = findCheckoutUrl(result.data);
  if (!result.ok || !url) {
    console.error("InfinitePay recusou o link", result.status);
    sendJson(res, 502, { error: "A InfinitePay não abriu o pagamento. Tente de novo em instantes." });
    return;
  }

  remember({
    orderNsu,
    code: product.code,
    color: variant ? variant.name : "",
    description,
    cents: price,
    createdAt: new Date().toISOString()
  });
  sendJson(res, 200, { url });
}

function cookieSecure(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  const hostname = host.replace(/:\d+$/, "").toLowerCase();
  const forwarded = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  return forwarded === "https" || (forwarded !== "http" && hostname !== "localhost" && hostname !== "127.0.0.1");
}

function signCustomer(email, exp) {
  const payload = `${email}|${exp}`;
  const mac = crypto.createHmac("sha256", adminSecret()).update(payload).digest("base64url");
  return `${Buffer.from(payload).toString("base64url")}.${mac}`;
}

function sessionEmail(req) {
  if (!adminSecret()) return "";
  const header = String(req.headers.cookie || "");
  const match = header.match(/(?:^|;\s*)lfm_conta=([^;]+)/);
  if (!match) return "";
  const token = decodeURIComponent(match[1]);
  const dot = token.lastIndexOf(".");
  if (dot < 1) return "";
  let payload = "";
  try {
    payload = Buffer.from(token.slice(0, dot), "base64url").toString("utf8");
  } catch {
    return "";
  }
  const mac = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", adminSecret()).update(payload).digest("base64url");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return "";
  const split = payload.lastIndexOf("|");
  if (split < 1) return "";
  const email = payload.slice(0, split);
  const exp = Number(payload.slice(split + 1));
  if (!email || !Number.isFinite(exp) || exp < Date.now() / 1000) return "";
  return email;
}

function customerCookie(req, email, maxAge = 60 * 60 * 24 * 30) {
  const exp = Math.floor(Date.now() / 1000) + maxAge;
  const token = email ? signCustomer(email, exp) : "";
  const secure = cookieSecure(req) ? "; Secure" : "";
  return `lfm_conta=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${email ? maxAge : 0}; SameSite=Lax${secure}`;
}

function ordersFor(email) {
  return [...orders.values()]
    .filter((order) => order.kind !== "lente" && order.customer && order.customer.email === email)
    .map((order) => shop.customerOrder(order))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function canSeeOrder(req, order, access) {
  if (!order) return false;
  if (adminOk(req)) return true;
  const email = sessionEmail(req);
  if (email && order.customer && order.customer.email === email) return true;
  return Boolean(access && order.access && access === order.access);
}

function shopError(res, error) {
  const status = error.status || 500;
  sendJson(res, status, {
    error: status === 500 ? "Algo saiu do esperado." : error.message,
    needPassword: Boolean(error.needPassword)
  });
}

async function handleQuote(req, res) {
  const body = await readJson(req, 32 * 1024);
  const quote = shop.preview(catalog, body, settings.campaignOn(), settings.campaignPercent());
  sendJson(res, 200, quote);
}

async function checkoutCart(req, res, body) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  const prepared = shop.prepareCheckout(catalog, body, settings.campaignOn(), settings.campaignPercent());
  const account = shop.upsertAccount(prepared.customer, body.password, sessionEmail(req));
  shop.saveAddress(account.email, prepared.delivery);
  const orderNsu = `lfm-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const access = crypto.randomBytes(18).toString("hex");
  const origin = publicOrigin(req);
  const first = prepared.quoted.items[0];
  const payload = {
    handle: HANDLE,
    order_nsu: orderNsu,
    redirect_url: `${origin}/pedido`,
    items: prepared.payItems,
    options: { single_payment: true, valid_until: validUntil() }
  };
  if (origin.startsWith("https://")) payload.webhook_url = `${origin}/api/webhook/infinitepay`;
  const result = await infinitePay("/links", payload);
  const url = findCheckoutUrl(result.data);
  if (!result.ok || !url) {
    console.error("InfinitePay recusou o link", result.status);
    sendJson(res, 502, { error: "A InfinitePay não abriu o pagamento. Tente de novo em instantes." });
    return;
  }
  remember({
    orderNsu,
    access,
    lane: prepared.lane,
    code: first.code || first.name,
    color: first.color || "",
    description: prepared.quoted.items.map((item) => item.description).join(" ").slice(0, 180),
    cents: prepared.totalCents,
    goodsCents: prepared.quoted.goodsCents,
    items: prepared.quoted.items,
    customer: prepared.customer,
    delivery: prepared.delivery,
    prescription: prepared.prescription,
    stage: "aberto",
    createdAt: new Date().toISOString()
  });
  sendJson(res, 200, {
    url,
    orderNsu,
    access,
    needsPassword: !account.password
  }, { "Set-Cookie": customerCookie(req, account.email) });
}

async function handleLensCheckout(req, res) {
  if (limited(clientIp(req))) {
    sendJson(res, 429, { error: "Muitas tentativas agora. Espere um minuto." });
    return;
  }
  const body = await readJson(req);
  const parent = orders.get(String(body.orderNsu || "").trim());
  if (!canSeeOrder(req, parent, String(body.access || ""))) {
    sendJson(res, 404, { error: "Não encontrei esse pedido." });
    return;
  }
  if (parent.stage !== "lente" || parent.lensPaid || !(Number(parent.lensCents) >= 100)) {
    sendJson(res, 409, { error: "Essa lente ainda não está pronta para pagamento." });
    return;
  }
  const orderNsu = `lfm-lente-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const origin = publicOrigin(req);
  const payload = {
    handle: HANDLE,
    order_nsu: orderNsu,
    redirect_url: `${origin}/pedido?order_nsu=${encodeURIComponent(parent.orderNsu)}`,
    items: [{ quantity: 1, price: Number(parent.lensCents), description: `Lente do pedido ${parent.code || parent.orderNsu}`.slice(0, 120) }],
    options: { single_payment: true, valid_until: validUntil() }
  };
  if (origin.startsWith("https://")) payload.webhook_url = `${origin}/api/webhook/infinitepay`;
  const result = await infinitePay("/links", payload);
  const url = findCheckoutUrl(result.data);
  if (!result.ok || !url) {
    sendJson(res, 502, { error: "A InfinitePay não abriu o pagamento da lente." });
    return;
  }
  remember({
    ...parent,
    lensOrderNsu: orderNsu
  });
  remember({
    orderNsu,
    kind: "lente",
    parentNsu: parent.orderNsu,
    access: parent.access,
    code: parent.code,
    cents: Number(parent.lensCents),
    description: `Lente do pedido ${parent.orderNsu}`,
    customer: parent.customer,
    createdAt: new Date().toISOString()
  });
  sendJson(res, 200, { url, orderNsu });
}

async function handleCart(req, res) {
  const body = await readJson(req, 32 * 1024);
  shop.saveCart(String(body.id || ""), body, sessionEmail(req));
  sendJson(res, 200, { ok: true });
}

function handleAccount(req, res) {
  const email = sessionEmail(req);
  const account = email ? shop.loadAccounts().find((item) => item.email === email) : null;
  sendJson(res, 200, {
    customer: shop.publicAccount(account),
    orders: email ? ordersFor(email) : []
  });
}

async function handleAccountLogin(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (limited(clientIp(req))) {
    sendJson(res, 429, { error: "Muitas tentativas agora. Espere um minuto." });
    return;
  }
  const body = await readJson(req);
  const account = shop.loginAccount(body.email, body.password);
  sendJson(res, 200, { customer: shop.publicAccount(account) }, { "Set-Cookie": customerCookie(req, account.email) });
}

function handleAccountLogout(req, res) {
  sendJson(res, 200, { ok: true }, { "Set-Cookie": customerCookie(req, "", 0) });
}

async function handleAccountPassword(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  const email = sessionEmail(req);
  if (!email) {
    sendJson(res, 401, { error: "Entre para criar a senha." });
    return;
  }
  const body = await readJson(req);
  const account = shop.setPassword(email, body.password);
  sendJson(res, 200, { customer: shop.publicAccount(account) });
}

function handleOrderRead(req, res, url) {
  const orderNsu = String(url.searchParams.get("orderNsu") || url.searchParams.get("order_nsu") || "").trim();
  const order = orders.get(orderNsu);
  if (!canSeeOrder(req, order, String(url.searchParams.get("access") || ""))) {
    sendJson(res, 404, { error: "Não encontrei esse pedido." });
    return;
  }
  const view = order.kind === "lente" && order.parentNsu ? orders.get(order.parentNsu) : order;
  sendJson(res, 200, { order: shop.customerOrder(view || order) });
}

async function handleReceipt(req, res) {
  const body = await readJson(req, 4_000_000);
  const order = orders.get(String(body.orderNsu || "").trim());
  if (!canSeeOrder(req, order, String(body.access || ""))) {
    sendJson(res, 404, { error: "Não encontrei esse pedido." });
    return;
  }
  const filename = shop.saveReceipt(order.orderNsu, body.data);
  const next = {
    ...order,
    receiptFile: filename,
    prescription: "now"
  };
  if (order.paid && order.stage === "receita") next.stage = "receita-ok";
  remember(next);
  sendJson(res, 200, { ok: true, order: shop.customerOrder(next) });
}

function handleReceiptRead(req, res, url) {
  const order = orders.get(String(url.searchParams.get("orderNsu") || "").trim());
  if (!canSeeOrder(req, order, String(url.searchParams.get("access") || ""))) {
    sendJson(res, 404, { error: "Não encontrei essa receita." });
    return;
  }
  const file = shop.receiptFile(order && order.receiptFile);
  if (!file) {
    sendJson(res, 404, { error: "Essa receita ainda não chegou." });
    return;
  }
  const body = fs.readFileSync(file);
  const type = file.endsWith(".png") ? "image/png" : file.endsWith(".webp") ? "image/webp" : "image/jpeg";
  res.writeHead(200, { ...SECURITY, "Content-Type": type, "Cache-Control": "private, no-store", "Content-Length": body.length });
  res.end(body);
}

async function handleOrderStage(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req);
  const order = orders.get(String(body.orderNsu || "").trim());
  if (!order || order.kind === "lente") {
    sendJson(res, 404, { error: "Não encontrei esse pedido." });
    return;
  }
  const stage = String(body.stage || "");
  if (!shop.STAGES.some((item) => item[0] === stage)) {
    sendJson(res, 422, { error: "Escolha uma etapa do pedido." });
    return;
  }
  const next = { ...order, stage };
  if (stage === "lente") {
    const lensCents = Math.round(Number(body.lensCents) * 100);
    if (!Number.isInteger(lensCents) || lensCents < 100) {
      sendJson(res, 422, { error: "Informe o valor da lente." });
      return;
    }
    next.lensCents = lensCents;
    next.lensPaid = false;
  }
  if (stage === "sem-lente") next.lensCents = 0;
  remember(next);
  sendJson(res, 200, { orders: listOrders(), shop: shop.shopSnapshot() });
}

async function handlePayment(req, res) {
  const body = await readJson(req);
  const orderNsu = String(body.orderNsu || body.order_nsu || "").trim();
  const transactionNsu = String(body.transactionNsu || body.transaction_nsu || "").trim();
  const slug = String(body.slug || "").trim();
  if (!orderNsu || !transactionNsu || !slug) {
    sendJson(res, 400, { error: "Faltam dados do pagamento." });
    return;
  }
  const result = await infinitePay("/payment_check", {
    handle: HANDLE,
    order_nsu: orderNsu,
    transaction_nsu: transactionNsu,
    slug
  });
  if (!result.ok) {
    console.error("InfinitePay não confirmou", result.status);
    sendJson(res, 502, { error: "Não consegui confirmar o pagamento agora." });
    return;
  }
  sendJson(res, 200, rememberPaid(orderNsu, result.data, body.receiptUrl || body.receipt_url, "pagamento"));
}

async function handleWebhook(req, res) {
  let body = {};
  try {
    body = await readJson(req);
  } catch {
    sendJson(res, 400, { error: "Aviso inválido." });
    return;
  }
  const orderNsu = String(body.order_nsu || "").trim();
  const transactionNsu = String(body.transaction_nsu || "").trim();
  const slug = String(body.invoice_slug || body.slug || "").trim();
  if (!orderNsu || !transactionNsu || !slug) {
    sendJson(res, 200, { ok: true });
    return;
  }
  const result = await infinitePay("/payment_check", {
    handle: HANDLE,
    order_nsu: orderNsu,
    transaction_nsu: transactionNsu,
    slug
  });
  if (result.ok && result.data && result.data.paid === true) {
    rememberPaid(orderNsu, result.data, body.receipt_url, "webhook");
  }
  sendJson(res, 200, { ok: true });
}

function rememberPaid(orderNsu, data, receiptUrl, source) {
  const saved = orders.get(orderNsu) || {};
  const view = paymentView(data, orderNsu, receiptUrl);
  if (!view.paid) return view;
  const paidAt = saved.paidAt || new Date().toISOString();
  if (saved.kind === "lente" && saved.parentNsu) {
    remember({
      ...saved,
      ...view,
      createdAt: saved.createdAt || paidAt,
      source,
      paidAt
    });
    const parent = orders.get(saved.parentNsu);
    if (parent) {
      remember({
        ...parent,
        lensPaid: true,
        stage: "lente-paga",
        lensPaidAt: paidAt
      });
    }
    return view;
  }
  const next = {
    ...saved,
    ...view,
    createdAt: saved.createdAt || paidAt,
    source,
    paidAt
  };
  if (!saved.paid) next.stage = shop.stageAfterPay(next);
  remember(next);
  return { ...view, order: next.customer ? shop.customerOrder(next) : undefined };
}

function listOrders() {
  return [...orders.values()]
    .filter((order) => order.orderNsu && order.kind !== "lente")
    .map((order) => shop.adminOrder(order))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function paymentView(data, orderNsu, receiptUrl) {
  const saved = orders.get(orderNsu) || {};
  const receipt = typeof receiptUrl === "string" && receiptUrl.startsWith("https://") ? receiptUrl : "";
  return {
    paid: data.paid === true,
    cents: Number(data.paid_amount || data.amount || saved.cents || 0),
    method: data.capture_method === "pix" ? "pix" : data.capture_method === "credit_card" ? "credit_card" : "",
    receiptUrl: receipt,
    orderNsu,
    description: saved.description || "",
    code: saved.code || "",
    color: saved.color || ""
  };
}

function adminSecret() {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "";
}

function signAdmin(exp) {
  const payload = String(exp);
  const mac = crypto.createHmac("sha256", adminSecret()).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

function adminOk(req) {
  if (!process.env.ADMIN_PASSWORD || !adminSecret()) return false;
  const header = String(req.headers.cookie || "");
  const match = header.match(/(?:^|;\s*)lfm_admin=([^;]+)/);
  if (!match) return false;
  const token = decodeURIComponent(match[1]);
  const dot = token.lastIndexOf(".");
  if (dot < 1) return false;
  const payload = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", adminSecret()).update(payload).digest("base64url");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return false;
  const exp = Number(payload);
  return Number.isFinite(exp) && exp > Date.now() / 1000;
}

function requireAdmin(req, res) {
  if (!process.env.ADMIN_PASSWORD) {
    sendJson(res, 503, { error: "O painel ainda não tem senha." });
    return false;
  }
  if (!adminOk(req)) {
    sendJson(res, 401, { error: "Entre para continuar." });
    return false;
  }
  return true;
}

function sameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function adminCookie(req, token, maxAge) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  const hostname = host.replace(/:\d+$/, "").toLowerCase();
  const forwarded = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const secure = forwarded === "https" || (forwarded !== "http" && hostname !== "localhost" && hostname !== "127.0.0.1");
  return `lfm_admin=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

async function handleAdminLogin(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (limited(clientIp(req))) {
    sendJson(res, 429, { error: "Muitas tentativas agora. Espere um minuto." });
    return;
  }
  const password = process.env.ADMIN_PASSWORD || "";
  if (!password || !adminSecret()) {
    sendJson(res, 503, { error: "O painel ainda não tem senha." });
    return;
  }
  const body = await readJson(req);
  const given = crypto.createHash("sha256").update(String(body.password || "")).digest();
  const expected = crypto.createHash("sha256").update(password).digest();
  if (!crypto.timingSafeEqual(given, expected)) {
    sendJson(res, 401, { error: "Senha incorreta." });
    return;
  }
  const exp = Math.floor(Date.now() / 1000) + 14 * 24 * 60 * 60;
  res.setHeader("Set-Cookie", adminCookie(req, signAdmin(exp), 14 * 24 * 60 * 60));
  sendJson(res, 200, { ok: true });
}

function handleAdminLogout(req, res) {
  res.setHeader("Set-Cookie", adminCookie(req, "", 0));
  sendJson(res, 200, { ok: true });
}

async function handleAdminSave(req, res, id) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req, 256 * 1024);
  const product = store.update(id, body);
  catalog = store.publicList();
  sendJson(res, 200, { product });
}

function handleAdminDelete(req, res, id) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  try {
    const result = store.remove(id);
    catalog = store.publicList();
    sendJson(res, 200, result);
  } catch (error) {
    fail(res, error);
  }
}

async function saveFinance(req, res, write, writeMany) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req, 512 * 1024);
  if (Array.isArray(body.batch)) {
    if (!writeMany) {
      sendJson(res, 422, { error: "Esse lançamento é um por vez." });
      return;
    }
    sendJson(res, 200, { entries: writeMany(body.batch), finance: finance.snapshot() });
    return;
  }
  sendJson(res, 200, { entry: write(body), finance: finance.snapshot() });
}

async function handleAdminCreate(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req, 256 * 1024);
  const product = store.create(body || {});
  catalog = store.publicList();
  sendJson(res, 200, { product });
}

function handleAdminDuplicate(req, res, id) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const product = store.duplicate(id);
  catalog = store.publicList();
  sendJson(res, 200, { product });
}

async function handleAdminBulk(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req, 256 * 1024);
  const result = store.updateMany(body.ids, body.patch);
  catalog = store.publicList();
  sendJson(res, 200, result);
}

async function handleAdminSettings(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req, 64 * 1024);
  sendJson(res, 200, { settings: settings.save(body.settings || body) });
}

function removeFinance(req, res, remove) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  try {
    remove();
    sendJson(res, 200, { finance: finance.snapshot() });
  } catch (error) {
    fail(res, error);
  }
}

function exportFinance(req, res, url) {
  if (!requireAdmin(req, res)) return;
  const month = url.searchParams.get("month") || "tudo";
  const body = Buffer.from(`\uFEFF${finance.workbook(month)}`, "utf8");
  const name = month === "tudo" ? "lukforme-financeiro.xls" : `lukforme-financeiro-${month}.xls`;
  res.writeHead(200, {
    ...SECURITY,
    "Content-Type": "application/vnd.ms-excel; charset=utf-8",
    "Content-Disposition": `attachment; filename="${name}"`,
    "Cache-Control": "no-store",
    "Content-Length": body.length
  });
  res.end(body);
}

async function handleAdminUpload(req, res) {
  if (!sameSite(req)) {
    sendJson(res, 403, { error: "Origem recusada." });
    return;
  }
  if (!requireAdmin(req, res)) return;
  const body = await readJson(req, 8 * 1024 * 1024);
  const mime = String(body.mime || "");
  const encoded = String(body.data || "").replace(/^data:[^,]*,/, "");
  const buffer = Buffer.from(encoded, "base64");
  const image = store.saveUpload(body.code, body.name, buffer, mime);
  sendJson(res, 200, { image });
}

function serveUpload(req, res, relative) {
  const file = store.uploadFile(relative);
  if (!file) {
    notFound(res);
    return;
  }
  const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
  const stat = fs.statSync(file);
  res.writeHead(200, {
    ...SECURITY,
    "Content-Type": type,
    "Cache-Control": "public, max-age=86400",
    "Content-Length": stat.size
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  fs.createReadStream(file).pipe(res);
}

function fail(res, error) {
  const status = error.status || 500;
  const body = { error: status === 500 ? "Algo saiu do esperado." : error.message };
  if (error.needPassword) body.needPassword = true;
  sendJson(res, status, body);
}

function sendJson(res, status, body, extra) {
  const payload = Buffer.from(JSON.stringify(body));
  res.writeHead(status, {
    ...SECURITY,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": payload.length,
    ...(extra || {})
  });
  res.end(payload);
}

function redirect(res, location) {
  res.writeHead(301, { ...SECURITY, Location: location || "/" });
  res.end();
}

function resolveFile(pathname) {
  const clean = pathname.replace(/^\/+/, "");
  const pieces = clean.split("/").filter(Boolean);
  if (pieces.some((piece) => piece.startsWith("."))) return "";
  const relative = pieces.join(path.sep);
  const target = path.resolve(ROOT, relative);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return "";
  const blocked = new Set(["server.js", "package.json", "package-lock.json", "Caddyfile", "Caddyfile.static"]);
  if (blocked.has(path.basename(target))) return "";
  if (target.startsWith(DATA_DIR + path.sep) || target === DATA_DIR) return "";
  return target;
}

function serveStatic(req, res, pathname) {
  let file = resolveFile(pathname);
  if (!file) {
    notFound(res);
    return;
  }
  let stat = null;
  try {
    stat = fs.statSync(file);
  } catch {
    stat = null;
  }
  if (stat && stat.isDirectory()) {
    file = path.join(file, "index.html");
    try {
      stat = fs.statSync(file);
    } catch {
      stat = null;
    }
  }
  if (!stat || !stat.isFile()) {
    const htmlFile = resolveFile(`${pathname.replace(/\/$/, "")}.html`);
    if (htmlFile && fs.existsSync(htmlFile) && fs.statSync(htmlFile).isFile()) {
      file = htmlFile;
      stat = fs.statSync(file);
    }
  }
  if (!stat || !stat.isFile()) {
    notFound(res);
    return;
  }

  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const headers = { ...SECURITY, "Content-Type": type, "Accept-Ranges": "bytes" };
  if (ext === ".wasm" || ext === ".task") headers["Cache-Control"] = "public, max-age=2592000";
  const range = req.headers.range;
  if (range && stat.size) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.writeHead(416, { ...headers, "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Number(match[2]) : stat.size - 1;
    if (start > end || end >= stat.size) {
      res.writeHead(416, { ...headers, "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${stat.size}`, "Content-Length": end - start + 1 });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...headers, "Content-Length": stat.size });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  fs.createReadStream(file).pipe(res);
}

function notFound(res) {
  const html = "<!DOCTYPE html><html lang=\"pt-BR\"><meta charset=\"utf-8\"><title>Não encontrado · Luk for Me</title><p>Página não encontrada. <a href=\"/\">Voltar ao início</a></p>";
  const payload = Buffer.from(html);
  res.writeHead(404, { ...SECURITY, "Content-Type": "text/html; charset=utf-8", "Content-Length": payload.length });
  res.end(payload);
}
