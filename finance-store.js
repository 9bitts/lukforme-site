const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname);
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const FILE = path.join(DATA_DIR, "finance.json");
const SEED = path.join(ROOT, "js", "finance-seed.js");

let book = emptyBook();

function emptyBook() {
  return { sales: [], purchases: [], statement: [], stock: [], tasks: [], registers: [] };
}

function text(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function money(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 1000000) return null;
  return Math.round(number * 100) / 100;
}

function day(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : "";
}

function businessDay(value) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(value || new Date());
}

function signed(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || Math.abs(number) > 1000000) return null;
  return Math.round(number * 100) / 100;
}

function freshId(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString("hex")}`;
}

function fail(message, status = 422) {
  throw Object.assign(new Error(message), { status });
}

function rxText(value) {
  return text(value, 12);
}

function normalizeEye(raw) {
  const eye = raw && typeof raw === "object" ? raw : {};
  return {
    esf: rxText(eye.esf),
    cil: rxText(eye.cil),
    eixo: rxText(eye.eixo),
    add: rxText(eye.add),
    dnp: rxText(eye.dnp)
  };
}

function normalizeRx(raw) {
  const rx = raw && typeof raw === "object" ? raw : {};
  return { od: normalizeEye(rx.od), oe: normalizeEye(rx.oe) };
}

function formatEye(label, eye) {
  const bits = [
    ["ESF", eye.esf],
    ["CIL", eye.cil],
    ["EIXO", eye.eixo],
    ["ADD", eye.add],
    ["DNP", eye.dnp]
  ].filter((pair) => pair[1]).map(([name, value]) => `${name} ${value}`);
  return bits.length ? `${label} ${bits.join(" ")}` : "";
}

function formatRx(rx) {
  return [formatEye("OD", rx.od), formatEye("OE", rx.oe)].filter(Boolean).join("\n");
}

function normalizeFit(raw) {
  const fit = raw && typeof raw === "object" ? raw : {};
  return {
    acoOd: rxText(fit.acoOd),
    acoOe: rxText(fit.acoOe),
    ponte: rxText(fit.ponte),
    largura: rxText(fit.largura),
    dm: rxText(fit.dm),
    vertical: rxText(fit.vertical)
  };
}

function normalizeSale(raw) {
  const items = (Array.isArray(raw.items) ? raw.items : []).slice(0, 30).map((item) => {
    const coating = text(item.coating, 60);
    return {
      item: text(item.item, 80),
      reference: text(item.reference, 80),
      color: text(item.color, 40),
      price: money(item.price) || 0,
      discount: money(item.discount) || 0,
      note: text(item.note, 180),
      material: text(item.material, 40),
      coating,
      coatingNote: coating === "Outros" ? text(item.coatingNote, 60) : "",
      lab: text(item.lab, 40)
    };
  }).filter((item) => item.item || item.reference);
  const rx = normalizeRx(raw.rx);
  const written = formatRx(rx);
  const gross = money(raw.gross) || 0;
  const fee = money(raw.fee) || 0;
  const status = raw.status === "a-pagar" ? "a-pagar" : "recebido";
  let received = status === "a-pagar" ? null : money(raw.received);
  if (status !== "a-pagar" && received == null) received = Math.round((gross - fee) * 100) / 100;
  return {
    id: text(raw.id, 40),
    date: day(raw.date),
    place: text(raw.place, 40),
    customer: text(raw.customer, 80),
    payment: text(raw.payment, 60),
    gross,
    fee,
    received,
    status,
    note: text(raw.note, 180),
    whatsapp: text(raw.whatsapp, 20),
    cpf: text(raw.cpf, 20),
    email: text(raw.email, 80),
    birth: day(raw.birth),
    address: text(raw.address, 120),
    doctor: text(raw.doctor, 80),
    prescription: written || text(raw.prescription, 400),
    rx,
    crm: text(raw.crm, 40),
    fit: normalizeFit(raw.fit),
    serviceOrder: text(raw.serviceOrder, 40),
    arrival: day(raw.arrival),
    serviceDone: raw.serviceDone === true,
    payments: (Array.isArray(raw.payments) ? raw.payments : []).slice(0, 8).map((part) => ({
      method: text(part.method, 40),
      amount: money(part.amount) || 0
    })).filter((part) => part.method),
    orderNsu: text(raw.orderNsu, 80),
    registerId: text(raw.registerId, 40),
    createdAt: text(raw.createdAt, 40),
    items
  };
}

function normalizeRegister(raw) {
  const status = raw && raw.status === "fechado" ? "fechado" : "aberto";
  return {
    id: text(raw && raw.id, 40),
    status,
    day: day(raw && raw.day),
    openedAt: text(raw && raw.openedAt, 40),
    openingCash: money(raw && raw.openingCash) || 0,
    closedAt: text(raw && raw.closedAt, 40),
    countedCash: signed(raw && raw.countedCash),
    expectedCash: signed(raw && raw.expectedCash),
    difference: signed(raw && raw.difference),
    note: text(raw && raw.note, 180)
  };
}

function normalizePurchase(raw) {
  const installments = Number(raw.installments);
  return {
    id: text(raw.id, 40),
    date: day(raw.date),
    supplier: text(raw.supplier, 80),
    description: text(raw.description, 180),
    quantity: money(raw.quantity),
    unit: money(raw.unit),
    total: money(raw.total) || 0,
    payment: text(raw.payment, 60),
    installments: Number.isFinite(installments) && installments > 1 ? Math.round(installments) : null,
    installmentValue: money(raw.installmentValue),
    note: text(raw.note, 180),
    category: text(raw.category, 40) || "Compra",
    source: raw.source === "item" ? "item" : "pagamento",
    checked: raw.checked === true,
    salePrice: money(raw.salePrice),
    schedule: (Array.isArray(raw.schedule) ? raw.schedule : []).slice(0, 24).map((part) => ({
      date: day(part.date),
      amount: money(part.amount) || 0
    })).filter((part) => part.date)
  };
}

function normalizeStatement(raw) {
  const direction = text(raw.direction, 20).toLowerCase().startsWith("entrada") ? "Entrada" : "Saída";
  return {
    id: text(raw.id, 40),
    date: day(raw.date),
    place: text(raw.place, 160),
    description: text(raw.description, 180),
    amount: money(raw.amount) || 0,
    direction,
    note: text(raw.note, 180),
    side: raw.side === "resumo" ? "resumo" : "movimento"
  };
}

function normalizeStock(raw) {
  return {
    id: text(raw.id, 40),
    item: text(raw.item, 80),
    quantity: money(raw.quantity) || 0,
    audience: text(raw.audience, 40),
    material: text(raw.material, 40),
    kind: text(raw.kind, 40),
    note: text(raw.note, 80),
    snapshot: text(raw.snapshot, 40)
  };
}

function normalizeTask(raw) {
  return {
    id: text(raw.id, 40),
    title: text(raw.title, 120),
    note: text(raw.note, 180),
    done: raw.done === true
  };
}

function normalizeBook(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  return {
    sales: (Array.isArray(source.sales) ? source.sales : []).map(normalizeSale).filter((item) => item.id),
    purchases: (Array.isArray(source.purchases) ? source.purchases : []).map(normalizePurchase).filter((item) => item.id && item.description),
    statement: (Array.isArray(source.statement) ? source.statement : []).map(normalizeStatement).filter((item) => item.id),
    stock: (Array.isArray(source.stock) ? source.stock : []).map(normalizeStock).filter((item) => item.id && item.item),
    tasks: (Array.isArray(source.tasks) ? source.tasks : []).map(normalizeTask).filter((item) => item.id && item.title),
    registers: (Array.isArray(source.registers) ? source.registers : []).map(normalizeRegister).filter((item) => item.id && item.day)
  };
}

function readSeed() {
  try {
    const sandbox = { window: {} };
    vm.runInNewContext(fs.readFileSync(SEED, "utf8"), sandbox, { filename: "finance-seed.js" });
    return normalizeBook(sandbox.window.LUK_FINANCE);
  } catch {
    return emptyBook();
  }
}

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = `${FILE}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(book, null, 2)}\n`);
  fs.renameSync(temporary, FILE);
}

function mergeMissing(seed) {
  let changed = false;
  for (const key of Object.keys(emptyBook())) {
    const have = new Set(book[key].map((item) => item.id));
    for (const item of seed[key]) {
      if (have.has(item.id)) continue;
      book[key].push(item);
      changed = true;
    }
  }
  return changed;
}

function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const seed = readSeed();
  let raw = null;
  try {
    raw = JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    raw = null;
  }
  book = raw ? normalizeBook(raw) : emptyBook();
  const changed = mergeMissing(seed);
  if (!raw || changed) save();
  return snapshot();
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function todayStamp() {
  return businessDay();
}

function weekBounds(today) {
  const [year, month, day] = String(today || "").split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  const mondayShift = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() + mondayShift);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return [monday.toISOString().slice(0, 10), sunday.toISOString().slice(0, 10)];
}

function inMonth(date, month) {
  const stamp = String(date || "").slice(0, 10);
  if (!month || month === "tudo") return true;
  if (month === "hoje") return stamp === todayStamp();
  if (month === "semana") {
    const [start, end] = weekBounds(todayStamp());
    return stamp >= start && stamp <= end;
  }
  return stamp.slice(0, 7) === month;
}

function months() {
  const found = new Set();
  for (const sale of book.sales) if (sale.date) found.add(sale.date.slice(0, 7));
  for (const purchase of book.purchases) if (purchase.date) found.add(purchase.date.slice(0, 7));
  for (const line of book.statement) if (line.date) found.add(line.date.slice(0, 7));
  return ["tudo", "hoje", "semana", ...[...found].sort()];
}

function filtered(month) {
  return {
    sales: book.sales.filter((item) => inMonth(item.date, month)),
    purchases: book.purchases.filter((item) => item.source === "item" ? month === "tudo" || !month : inMonth(item.date, month)),
    statement: book.statement.filter((item) => inMonth(item.date, month)),
    stock: book.stock,
    tasks: book.tasks
  };
}

function summarize(rows) {
  const sold = round(rows.sales.reduce((sum, item) => sum + item.gross, 0));
  const received = round(rows.sales.reduce((sum, item) => sum + (item.received || 0), 0));
  const open = round(rows.sales.filter((item) => item.status === "a-pagar").reduce((sum, item) => sum + item.gross, 0));
  const fees = round(rows.sales.reduce((sum, item) => sum + item.fee, 0));
  const spent = round(rows.purchases.filter((item) => item.source !== "item").reduce((sum, item) => sum + item.total, 0));
  const items = round(rows.purchases.filter((item) => item.source === "item").reduce((sum, item) => sum + item.total, 0));
  return { sold, received, open, fees, spent, items, result: round(received - spent) };
}

function snapshot() {
  return {
    months: months(),
    sales: book.sales.map((item) => structuredClone(item)),
    purchases: book.purchases.map((item) => structuredClone(item)),
    statement: book.statement.map((item) => structuredClone(item)),
    stock: book.stock.map((item) => structuredClone(item)),
    tasks: book.tasks.map((item) => structuredClone(item)),
    registers: book.registers.map((item) => structuredClone(item))
  };
}

function checkSale(sale) {
  if (!sale.date) fail("Informe a data da venda.");
  if (!sale.customer) fail("Informe o nome de quem comprou.");
  if (sale.gross < 0.01 && sale.status !== "a-pagar") fail("Informe o valor da venda.");
  if (sale.orderNsu && book.sales.some((item) => item.orderNsu === sale.orderNsu && item.id !== sale.id)) {
    fail("Este pedido já virou venda.");
  }
}

function checkPurchase(purchase) {
  if (!purchase.description) fail("Informe o que foi comprado.");
  if (purchase.source !== "item" && !purchase.date) fail("Informe a data da compra.");
  if (purchase.total < 0.01) fail("Informe o total da compra.");
}

function prepareSale(input) {
  const existing = input && input.id ? book.sales.find((item) => item.id === input.id) : null;
  const sale = normalizeSale({
    ...(existing || {}),
    ...input,
    id: (existing && existing.id) || freshId("venda"),
    items: Array.isArray(input.items) ? input.items : (existing && existing.items) || []
  });
  checkSale(sale);
  return sale;
}

function placeSale(sale) {
  const index = book.sales.findIndex((item) => item.id === sale.id);
  if (index >= 0) book.sales[index] = sale;
  else book.sales.push(sale);
  return sale;
}

function openRegisterNow() {
  return book.registers.find((item) => item.status === "aberto") || null;
}

function isSiteSale(sale) {
  return Boolean(sale.orderNsu) || sale.place === "Site";
}

function drawerCash(sale) {
  if (!sale || sale.status === "a-pagar") return 0;
  const parts = Array.isArray(sale.payments) ? sale.payments : [];
  return round(parts.filter((part) => /^dinheiro$/i.test(part.method)).reduce((sum, part) => sum + (part.amount || 0), 0));
}

function expectedFor(register) {
  const counter = book.sales.filter((sale) => sale.registerId === register.id);
  return round(register.openingCash + counter.reduce((sum, sale) => sum + drawerCash(sale), 0));
}

function saveSale(input) {
  const existing = input && input.id ? book.sales.find((item) => item.id === input.id) : null;
  const next = { ...(input || {}) };
  if (!existing) {
    if (!text(next.orderNsu, 80)) {
      const open = openRegisterNow();
      if (!open) fail("Abra o caixa antes de lançar a venda.");
      next.registerId = open.id;
      next.place = "Loja";
      next.date = open.day;
    } else {
      next.registerId = "";
    }
    next.createdAt = new Date().toISOString();
  } else {
    next.registerId = existing.registerId || "";
    next.createdAt = existing.createdAt || "";
  }
  const sale = placeSale(prepareSale(next));
  save();
  return sale;
}

function openRegister(input = {}) {
  if (openRegisterNow()) fail("Feche o caixa aberto antes de abrir outro.");
  const openingCash = money(input.openingCash);
  if (openingCash == null) fail("Informe o dinheiro na gaveta.");
  const now = new Date();
  const register = normalizeRegister({
    id: freshId("caixa"),
    status: "aberto",
    day: businessDay(now),
    openedAt: now.toISOString(),
    openingCash,
    note: ""
  });
  book.registers.push(register);
  save();
  return register;
}

function closeRegister(input = {}) {
  const register = openRegisterNow();
  if (!register || (input.id && input.id !== register.id)) fail("Não há caixa aberto.");
  const counted = money(input.countedCash);
  if (counted == null) fail("Informe o dinheiro contado.");
  const expected = expectedFor(register);
  register.status = "fechado";
  register.closedAt = new Date().toISOString();
  register.countedCash = counted;
  register.expectedCash = expected;
  register.difference = round(counted - expected);
  register.note = text(input.note, 180);
  save();
  return register;
}

function registerSummary(id) {
  const register = book.registers.find((item) => item.id === id);
  if (!register) fail("Não encontrei esse caixa.", 404);
  const counter = book.sales.filter((sale) => sale.registerId === register.id).map((sale) => structuredClone(sale));
  const site = book.sales.filter((sale) => sale.date === register.day && isSiteSale(sale) && sale.registerId !== register.id).map((sale) => {
    const copy = structuredClone(sale);
    copy.late = register.status === "fechado" && Boolean(register.closedAt) && Boolean(sale.createdAt) && sale.createdAt > register.closedAt;
    return copy;
  });
  const expectedCash = register.status === "fechado" && register.expectedCash != null ? register.expectedCash : expectedFor(register);
  return { register: structuredClone(register), counter, site, expectedCash };
}

function saleFromOrder(order) {
  const nsu = text(order && order.orderNsu, 80);
  if (!nsu) fail("Pedido sem número.");
  const existing = book.sales.find((item) => item.orderNsu === nsu);
  if (existing) return existing;
  const customer = order.customer && typeof order.customer === "object" ? order.customer : {};
  const gross = Math.round(Number(order.cents) || 0) / 100;
  const method = order.method === "pix" ? "Pix" : order.method === "credit_card" ? "Crédito" : "InfinitePay";
  const items = (Array.isArray(order.items) ? order.items : []).map((item) => ({
    item: item.name || item.description || "Peça",
    reference: item.code || "",
    color: item.color || "",
    price: Math.round(Number(item.cents || 0) * Number(item.qty || 1)) / 100,
    discount: 0,
    note: item.lensLater ? "Lente a orçar" : ""
  }));
  const address = order.delivery && order.delivery.mode === "ship"
    ? [order.delivery.street, order.delivery.number, order.delivery.city, order.delivery.state].filter(Boolean).join(", ")
    : "Retirada na loja";
  return saveSale({
    date: day(order.paidAt) || day(new Date().toISOString()),
    place: "Site",
    customer: text(customer.name, 80) || "Cliente do site",
    payment: method,
    gross,
    fee: 0,
    received: gross,
    status: "recebido",
    note: text(order.kind === "lente" ? order.description : order.description, 180),
    whatsapp: text(customer.whatsapp, 20),
    cpf: text(customer.cpf, 20),
    email: text(customer.email, 80),
    address: text(address, 120),
    orderNsu: nsu,
    items
  });
}

function removeSale(id) {
  const before = book.sales.length;
  book.sales = book.sales.filter((item) => item.id !== id);
  if (book.sales.length === before) fail("Não encontrei essa venda.", 404);
  save();
  return { id };
}

function preparePurchase(input) {
  const existing = input && input.id ? book.purchases.find((item) => item.id === input.id) : null;
  const itemSource = input.source === "item" || (existing && existing.source === "item");
  const purchase = normalizePurchase({
    ...(existing || {}),
    ...input,
    id: (existing && existing.id) || freshId(itemSource ? "item" : "compra"),
    source: itemSource ? "item" : "pagamento"
  });
  checkPurchase(purchase);
  return purchase;
}

function placePurchase(purchase) {
  const index = book.purchases.findIndex((item) => item.id === purchase.id);
  if (index >= 0) book.purchases[index] = purchase;
  else book.purchases.push(purchase);
  return purchase;
}

function savePurchase(input) {
  const purchase = placePurchase(preparePurchase(input));
  save();
  return purchase;
}

function savePurchases(list) {
  const prepared = prepareBatch(list, preparePurchase);
  prepared.forEach(placePurchase);
  save();
  return prepared;
}

function removePurchase(id) {
  const current = book.purchases.find((item) => item.id === id);
  if (!current) fail("Não encontrei essa compra.", 404);
  book.purchases = book.purchases.filter((item) => item.id !== id);
  save();
  return { id };
}

function setTask(id, done) {
  const task = book.tasks.find((item) => item.id === id);
  if (!task) fail("Não encontrei essa pendência.", 404);
  task.done = Boolean(done);
  save();
  return task;
}

function checkStatement(line) {
  if (!line.date) fail("Informe a data do lançamento.");
  if (!line.place && !line.description) fail("Informe de onde entrou ou para onde saiu.");
}

function prepareStatement(input) {
  const existing = input && input.id ? book.statement.find((item) => item.id === input.id) : null;
  const line = normalizeStatement({
    ...(existing || {}),
    ...input,
    id: (existing && existing.id) || freshId("extrato"),
    side: input.side === "resumo" || (existing && existing.side === "resumo") ? "resumo" : "movimento"
  });
  checkStatement(line);
  return line;
}

function placeStatement(line) {
  const index = book.statement.findIndex((item) => item.id === line.id);
  if (index >= 0) book.statement[index] = line;
  else book.statement.push(line);
  return line;
}

function saveStatement(input) {
  const line = placeStatement(prepareStatement(input));
  save();
  return line;
}

function saveStatements(list) {
  const prepared = prepareBatch(list, prepareStatement);
  prepared.forEach(placeStatement);
  save();
  return prepared;
}

function removeStatement(id) {
  const before = book.statement.length;
  book.statement = book.statement.filter((item) => item.id !== id);
  if (book.statement.length === before) fail("Não encontrei esse lançamento.", 404);
  save();
  return { id };
}

function checkStock(line) {
  if (!line.item) fail("Informe o item.");
  if (!line.snapshot) fail("Informe a data da contagem.");
}

function prepareStock(input) {
  const existing = input && input.id ? book.stock.find((item) => item.id === input.id) : null;
  const line = normalizeStock({ ...(existing || {}), ...input, id: (existing && existing.id) || freshId("estoque") });
  checkStock(line);
  return line;
}

function placeStock(line) {
  const index = book.stock.findIndex((item) => item.id === line.id);
  if (index >= 0) book.stock[index] = line;
  else book.stock.push(line);
  return line;
}

function saveStock(input) {
  const line = placeStock(prepareStock(input));
  save();
  return line;
}

function saveStocks(list) {
  const prepared = prepareBatch(list, prepareStock);
  prepared.forEach(placeStock);
  save();
  return prepared;
}

function removeStock(id) {
  const before = book.stock.length;
  book.stock = book.stock.filter((item) => item.id !== id);
  if (book.stock.length === before) fail("Não encontrei esse item.", 404);
  save();
  return { id };
}

function prepareTask(input) {
  const existing = input && input.id ? book.tasks.find((item) => item.id === input.id) : null;
  const task = normalizeTask({
    ...(existing || {}),
    title: input.title,
    note: input.note,
    done: existing ? existing.done : false,
    id: (existing && existing.id) || freshId("pendencia")
  });
  if (!task.title) fail("Informe a pendência.");
  return task;
}

function placeTask(task) {
  const index = book.tasks.findIndex((item) => item.id === task.id);
  if (index >= 0) book.tasks[index] = task;
  else book.tasks.push(task);
  return task;
}

function saveTask(input) {
  const task = placeTask(prepareTask(input));
  save();
  return task;
}

function saveTasks(list) {
  const prepared = prepareBatch(list, prepareTask);
  prepared.forEach(placeTask);
  save();
  return prepared;
}

function prepareBatch(list, prepare) {
  if (!Array.isArray(list) || !list.length) fail("Nada para lançar.");
  if (list.length > 40) fail("Lance até 40 linhas por vez.");
  return list.map(prepare);
}

function removeTask(id) {
  const before = book.tasks.length;
  book.tasks = book.tasks.filter((item) => item.id !== id);
  if (book.tasks.length === before) fail("Não encontrei essa pendência.", 404);
  save();
  return { id };
}

function spendKind(record) {
  const text = `${record.category || ""} ${record.description || ""} ${record.supplier || ""} ${record.note || ""}`.toLowerCase();
  if (/imposto|tribut|\bdas\b|simples nacional|\bicms\b|\biss\b|\binss\b|\bfgts\b|\birpj\b|\bcsll\b|cofins|\bpis\b/.test(text)) return "imposto";
  if (/custo fixo|aluguel|sal[aá]rio|pr[oó]-?labore|energia|\bluz\b|[aá]gua|internet|contador|condom[ií]nio|telefone/.test(text)) return "fixo";
  return "outro";
}

function xml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&apos;",
    "\"": "&quot;"
  }[char]));
}

function showDate(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

function cell(value) {
  if (value == null || value === "") return "<Cell/>";
  if (typeof value === "number") return `<Cell><Data ss:Type="Number">${value}</Data></Cell>`;
  return `<Cell><Data ss:Type="String">${xml(value)}</Data></Cell>`;
}

function sheet(name, rows) {
  const body = rows.map((line) => `<Row>${line.map(cell).join("")}</Row>`).join("");
  return `  <Worksheet ss:Name="${xml(name)}"><Table>${body}</Table></Worksheet>`;
}

function isLaboratory(item) {
  const kind = String(item.item || "").toLowerCase();
  const reference = String(item.reference || "").toLowerCase();
  if (/solimax|espace|essilor|zeiss|hoya/.test(reference)) return true;
  return /^lente\b|adapta/.test(kind);
}

function coatingName(item) {
  if (item.coating === "Outros" && item.coatingNote) return item.coatingNote;
  return item.coating || "";
}

function saleParts(sale) {
  const frames = [];
  const labs = [];
  for (const item of sale.items || []) {
    if (isLaboratory(item)) {
      const label = [item.reference || item.item, item.color].filter(Boolean).join(" ");
      const detail = [item.material, coatingName(item), item.lab].filter(Boolean).join(" · ");
      const line = [label, detail].filter(Boolean).join(" · ");
      if (line) labs.push(line);
      continue;
    }
    if (!item.reference) continue;
    frames.push([item.reference, item.color].filter(Boolean).join(" "));
  }
  return { reference: frames.join("\n"), laboratory: labs.join("\n") };
}

function eyeCells(sale, eye) {
  const row = (sale.rx && sale.rx[eye]) || {};
  return [row.esf || "", row.cil || "", row.eixo || "", row.add || "", row.dnp || ""];
}

function fitCells(sale) {
  const fit = sale.fit || {};
  return [fit.acoOd || "", fit.acoOe || "", fit.ponte || "", fit.largura || "", fit.dm || "", fit.vertical || ""];
}

function workbook(month) {
  const chosen = months().includes(month) || month === "hoje" || month === "semana" ? month : "tudo";
  const rows = filtered(chosen);
  const summary = summarize(rows);
  const label = chosen === "tudo" ? "Tudo" : chosen;
  const sales = [[
    "Data", "Nome", "Referência", "Laboratório", "O.S.", "Previsão", "Baixa", "Onde", "Pagamento", "Situação", "Venda", "Taxa", "Recebido", "Receita",
    "OD ESF", "OD CIL", "OD EIXO", "OD ADD", "OD DNP", "OE ESF", "OE CIL", "OE EIXO", "OE ADD", "OE DNP",
    "ACO OD", "ACO OE", "Ponte", "Largura", "DM", "Vertical",
    "Médico", "CRM/CRO", "Obs"
  ]];
  for (const sale of rows.sales) {
    const parts = saleParts(sale);
    sales.push([
      showDate(sale.date), sale.customer, parts.reference, parts.laboratory,
      sale.serviceOrder, showDate(sale.arrival), sale.serviceDone ? "Baixada" : "",
      sale.place, sale.payment,
      sale.status === "a-pagar" ? "A receber" : "Recebido",
      sale.gross, sale.fee, sale.received == null ? "" : sale.received,
      String(sale.prescription || "").replace(/\n/g, " | "),
      ...eyeCells(sale, "od"),
      ...eyeCells(sale, "oe"),
      ...fitCells(sale),
      sale.doctor, sale.crm, sale.note
    ]);
  }
  const saleItems = [["Data", "Nome", "Item", "Referência", "Cor", "Preço", "Desconto", "Material", "Antirreflexo", "Laboratório", "Obs"]];
  for (const sale of rows.sales) {
    for (const item of sale.items) {
      saleItems.push([
        showDate(sale.date), sale.customer, item.item, item.reference, item.color, item.price, item.discount,
        item.material || "", coatingName(item), item.lab || "", item.note
      ]);
    }
  }
  const purchases = [[
    "Data", "Origem", "Categoria", "Fornecedor", "Descrição", "Qtd", "Preço un", "Total", "Pagamento", "Parcelas", "Obs"
  ]];
  for (const purchase of rows.purchases) {
    purchases.push([
      showDate(purchase.date),
      purchase.source === "item" ? "Item" : "Pagamento",
      purchase.category,
      purchase.supplier,
      purchase.description,
      purchase.quantity == null ? "" : purchase.quantity,
      purchase.unit == null ? "" : purchase.unit,
      purchase.total,
      purchase.payment,
      purchase.installments || "",
      purchase.note
    ]);
  }
  const statement = [["Lado", "Data", "Direção", "Onde", "O que", "Valor", "Obs"]];
  for (const line of rows.statement) {
    statement.push([
      line.side === "resumo" ? "Resumo" : "Movimento",
      showDate(line.date), line.direction, line.place, line.description, line.amount, line.note
    ]);
  }
  const stock = [["Referência", "Item", "Quantidade", "Público", "Material", "Tipo", "Obs"]];
  for (const line of rows.stock) {
    stock.push([line.snapshot, line.item, line.quantity, line.audience, line.material, line.kind, line.note]);
  }
  const tasks = [["Situação", "Pendência", "Obs"]];
  for (const task of rows.tasks) tasks.push([task.done ? "Feito" : "Aberto", task.title, task.note]);
  const payments = rows.purchases.filter((item) => item.source !== "item");
  const taxes = round(payments.filter((item) => spendKind(item) === "imposto").reduce((sum, item) => sum + item.total, 0));
  const fixed = round(payments.filter((item) => spendKind(item) === "fixo").reduce((sum, item) => sum + item.total, 0));
  const inbound = round(rows.statement.filter((item) => item.direction === "Entrada").reduce((sum, item) => sum + item.amount, 0));
  const outbound = round(rows.statement.filter((item) => item.direction !== "Entrada").reduce((sum, item) => sum + item.amount, 0));
  const resume = [
    ["Período", label],
    ["Vendido", summary.sold],
    ["Recebido", summary.received],
    ["A receber", summary.open],
    ["Taxas", summary.fees],
    ["Pago", summary.spent],
    ["Impostos", taxes],
    ["Custos fixos", fixed],
    ["Resultado", summary.result],
    ["Itens de compra sem data", summary.items],
    ["Entradas no extrato", inbound],
    ["Saídas no extrato", outbound],
    ["Saldo do extrato", round(inbound - outbound)],
    ["Pendências em aberto", rows.tasks.filter((item) => !item.done).length]
  ];
  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
${[
    sheet("Resumo", resume),
    sheet("Vendas", sales),
    sheet("Itens da venda", saleItems),
    sheet("Compras", purchases),
    sheet("Extrato", statement),
    sheet("Estoque", stock),
    sheet("Pendencias", tasks)
  ].join("\n")}
</Workbook>`;
}

load();

module.exports = {
  snapshot,
  saveSale,
  saleFromOrder,
  openRegister,
  closeRegister,
  registerSummary,
  removeSale,
  savePurchase,
  savePurchases,
  removePurchase,
  saveStatement,
  saveStatements,
  removeStatement,
  saveStock,
  saveStocks,
  removeStock,
  saveTask,
  saveTasks,
  removeTask,
  setTask,
  workbook,
  months
};
