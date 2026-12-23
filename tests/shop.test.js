const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lfm-"));
process.env.DATA_DIR = dir;

const shop = require("../shop-store");
const finance = require("../finance-store");
const store = require("../catalog-store");

test("frete cobra R$ 28 abaixo de R$ 800 e zera a partir daí", () => {
  const cheap = [{ code: "A1", price: 100, category: "Solar", title: "A", variants: [] }];
  const low = shop.preview(cheap, { lane: "loja", items: [{ code: "A1", qty: 1 }], delivery: { mode: "ship" } }, false, 0);
  assert.equal(low.goodsCents, 10000);
  assert.equal(low.freightCents, 2800);
  assert.equal(low.totalCents, 12800);

  const expensive = [{ code: "A1", price: 900, category: "Solar", title: "A", variants: [] }];
  const high = shop.preview(expensive, { lane: "loja", items: [{ code: "A1", qty: 1 }], delivery: { mode: "ship" } }, false, 0);
  assert.equal(high.freightCents, 0);
  assert.equal(high.totalCents, 90000);
});

test("campanha de 20% entra no preço da armação", () => {
  const catalog = [{ code: "A1", price: 100, category: "Solar", title: "A", variants: [] }];
  const quote = shop.preview(catalog, { lane: "loja", items: [{ code: "A1", qty: 1 }], delivery: { mode: "pickup" } }, true, 20);
  assert.equal(quote.goodsCents, 8000);
  assert.equal(quote.freightCents, 0);
});

test("pagamento confirmado vira uma venda só", () => {
  const order = {
    orderNsu: "lfm-teste",
    cents: 12800,
    method: "pix",
    paidAt: "2026-12-15T15:00:00.000Z",
    description: "Solar A1",
    customer: { name: "Ana Silva", email: "ana@example.com", whatsapp: "31999999999", cpf: "12345678901" },
    delivery: { mode: "pickup" },
    items: [{ name: "Solar", code: "A1", color: "C1", cents: 10000, qty: 1 }]
  };
  const first = finance.saleFromOrder(order);
  const second = finance.saleFromOrder(order);
  assert.equal(first.id, second.id);
  const rows = finance.snapshot().sales.filter((sale) => sale.orderNsu === "lfm-teste");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].gross, 128);
  assert.equal(rows[0].customer, "Ana Silva");
});

test("venda da peça única passa a sob encomenda e não baixa de novo", () => {
  const product = store.create({ code: "ZZTEST1", price: 150, category: "Solar", title: "Teste", note: "" });
  assert.equal(product.note, "");
  assert.equal(store.takeSold([{ code: "ZZTEST1", qty: 1 }]), true);
  const sold = store.list().find((item) => item.code === "ZZTEST1");
  assert.equal(sold.stock, 0);
  assert.equal(sold.note, "Sob encomenda");
  assert.equal(store.takeSold([{ code: "ZZTEST1", qty: 1 }]), false);
  assert.equal(store.list().find((item) => item.code === "ZZTEST1").stock, 0);
});

test("receita e lente guardam os campos da ordem de serviço", () => {
  const opened = finance.openRegister({ openingCash: 0 });
  const sale = finance.saveSale({
    date: "2026-12-16",
    customer: "Bruno Teste",
    gross: 200,
    status: "recebido",
    doctor: "Dra. Ana",
    crm: "CRM 1234",
    prescription: "grau antigo",
    rx: {
      od: { esf: "-1.25", cil: "-0.50", eixo: "180", add: "+2.00", dnp: "32" },
      oe: { esf: "-1.00", cil: "", eixo: "", add: "", dnp: "31" }
    },
    fit: { acoOd: "22", acoOe: "21", ponte: "18", largura: "52", dm: "54", vertical: "40" },
    items: [{
      item: "Lente",
      reference: "Varilux",
      color: "",
      price: 200,
      discount: 0,
      material: "1.67",
      coating: "Outros",
      coatingNote: "Blue",
      lab: "Essilor Lab Minas"
    }]
  });
  assert.equal(sale.rx.od.esf, "-1.25");
  assert.equal(sale.rx.od.cil, "-0.50");
  assert.equal(sale.rx.oe.dnp, "31");
  assert.equal(sale.fit.ponte, "18");
  assert.equal(sale.fit.vertical, "40");
  assert.equal(sale.items[0].material, "1.67");
  assert.equal(sale.items[0].coating, "Outros");
  assert.equal(sale.items[0].coatingNote, "Blue");
  assert.equal(sale.items[0].lab, "Essilor Lab Minas");
  assert.match(sale.prescription, /OD ESF -1\.25 CIL -0\.50 EIXO 180 ADD \+2\.00 DNP 32/);
  assert.match(sale.prescription, /OE ESF -1\.00 DNP 31/);

  const kept = finance.saveSale({
    date: "2026-12-16",
    customer: "Clara Teste",
    gross: 80,
    status: "recebido",
    prescription: "OD -2.00",
    items: [{ item: "Armação", reference: "A1", price: 80, discount: 0, material: "1.67", coating: "Crizal Easy", lab: "Tavares" }]
  });
  assert.equal(kept.prescription, "OD -2.00");
  assert.equal(kept.rx.od.esf, "");
  assert.equal(kept.items[0].material, "1.67");
  finance.closeRegister({ id: opened.id, countedCash: 0 });
});

test("linhas antigas do pedido viram um registro só", () => {
  const folded = shop.foldOrders([
    { orderNsu: "a", stage: "aberto", cents: 1 },
    { orderNsu: "a", stage: "pago", cents: 2, paid: true }
  ]);
  assert.equal(folded.length, 1);
  assert.equal(folded[0].stage, "pago");
  assert.equal(folded[0].cents, 2);
  assert.equal(folded[0].paid, true);
  assert.equal(folded[0].history.length, 1);
  assert.equal(folded[0].history[0].stage, "pago");
});

test("caixa abre, vende no balcão e fecha com a diferença", () => {
  assert.throws(
    () => finance.saveSale({ customer: "Bia", gross: 10, payments: [{ method: "Dinheiro", amount: 10 }] }),
    /Abra o caixa/
  );
  const opened = finance.openRegister({ openingCash: 50 });
  assert.equal(opened.status, "aberto");
  assert.throws(() => finance.openRegister({ openingCash: 0 }), /Feche o caixa/);
  const sale = finance.saveSale({
    customer: "Bia",
    gross: 100,
    payments: [{ method: "Dinheiro", amount: 80 }, { method: "Pix", amount: 20 }],
    items: [{ item: "Armação", reference: "A1", price: 100 }]
  });
  assert.equal(sale.registerId, opened.id);
  assert.equal(sale.place, "Loja");
  assert.equal(sale.date, opened.day);
  finance.saveSale({
    customer: "Caio",
    status: "a-pagar",
    gross: 30,
    payments: [{ method: "Dinheiro", amount: 30 }]
  });
  const closed = finance.closeRegister({ id: opened.id, countedCash: 120, note: "fim do dia" });
  assert.equal(closed.expectedCash, 130);
  assert.equal(closed.difference, -10);
  assert.equal(closed.status, "fechado");
  const edited = finance.saveSale({ id: sale.id, customer: "Bia Costa" });
  assert.equal(edited.customer, "Bia Costa");
  assert.equal(edited.registerId, opened.id);
  assert.equal(finance.registerSummary(opened.id).expectedCash, 130);
  assert.throws(
    () => finance.saveSale({ customer: "Depois", gross: 10, payments: [{ method: "Pix", amount: 10 }] }),
    /Abra o caixa/
  );
});

test("pedido do site entra no resumo do dia e não na gaveta", () => {
  const opened = finance.openRegister({ openingCash: 10 });
  finance.saveSale({
    customer: "Bia",
    gross: 40,
    payments: [{ method: "Dinheiro", amount: 40 }]
  });
  const site = finance.saleFromOrder({
    orderNsu: "site-caixa",
    cents: 5000,
    method: "pix",
    paidAt: `${opened.day}T15:00:00.000Z`,
    customer: { name: "Cliente do site" },
    delivery: { mode: "pickup" },
    items: [{ name: "Solar", code: "A1", cents: 5000, qty: 1 }]
  });
  assert.equal(site.registerId, "");
  assert.equal(site.place, "Site");
  const closed = finance.closeRegister({ id: opened.id, countedCash: 50 });
  assert.equal(closed.expectedCash, 50);
  const during = finance.registerSummary(opened.id);
  const shown = during.site.find((sale) => sale.orderNsu === "site-caixa");
  assert.ok(shown);
  assert.equal(shown.late, false);
  const late = finance.saleFromOrder({
    orderNsu: "site-tarde",
    cents: 8000,
    method: "credit_card",
    paidAt: `${opened.day}T18:00:00.000Z`,
    customer: { name: "Pedido atrasado" },
    delivery: { mode: "pickup" },
    items: [{ name: "Solar", code: "B1", cents: 8000, qty: 1 }]
  });
  const after = finance.registerSummary(opened.id);
  assert.equal(after.expectedCash, 50);
  assert.equal(after.site.find((sale) => sale.id === site.id).late, false);
  assert.equal(after.site.find((sale) => sale.id === late.id).late, true);
});

test("ficha da armação separa marca, público e coleção", () => {
  const created = store.create({
    group: "Ateliê",
    line: "Ateliê",
    category: "Solar",
    supplier: "caili",
    audience: "Feminina",
    age: "adulto",
    material: "metal",
    variants: [{ name: "C1", image: "", color: "#8a6844", visible: false }]
  });
  assert.equal(created.brand, "Caili");
  assert.equal(created.audience, "Feminino");
  assert.equal(created.age, "Adulto");
  assert.equal(created.material, "Metal");
  assert.equal(created.line, "Ateliê");

  const moved = store.update(created.id, { ...created, group: "Studio" });
  assert.equal(moved.group, "Studio");
  assert.equal(moved.line, "Studio");

  const named = store.update(moved.id, {
    ...moved,
    group: "Heritage",
    line: "Nara",
    brand: "Morena Rosa",
    age: "Infantil",
    audience: "Unissex",
    material: "Injetado"
  });
  assert.equal(named.group, "Heritage");
  assert.equal(named.line, "Nara");
  assert.equal(named.brand, "Morena Rosa");
  assert.equal(named.age, "Infantil");
  assert.equal(named.audience, "Unissex");
  assert.equal(named.material, "Injetado");
});

test("tipo antigo entra na lista da ótica e a cor pode ficar só no site", () => {
  const clip = store.create({
    code: "ZZCLIP1",
    price: 420,
    category: "Acetato Clip On",
    group: "Clip-on",
    title: "Clip teste",
    variants: [{ name: "C1", image: "", color: "#111111", visible: true, availability: "encomenda" }]
  });
  assert.equal(clip.category, "Grau ClipOn");
  const saved = store.update(clip.id, {
    ...clip,
    variants: [{ name: "C1", image: "", photos: [], color: "#111111", visible: true, availability: "encomenda" }]
  });
  assert.equal(saved.variants[0].availability, "encomenda");
  const shown = store.list().find((item) => item.code === "ZZCLIP1");
  assert.equal(shown.variants[0].availability, "encomenda");
});

test("financeiro aceita o recorte de hoje e da semana", () => {
  const months = finance.snapshot().months;
  assert.ok(months.includes("hoje"));
  assert.ok(months.includes("semana"));
  assert.match(finance.workbook("hoje"), /Tudo|Hoje|Data/);
});
