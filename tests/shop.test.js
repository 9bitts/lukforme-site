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
