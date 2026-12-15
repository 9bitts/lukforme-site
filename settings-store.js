const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname);
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const FILE = path.join(DATA_DIR, "settings.json");

const DEFAULTS = {
  whatsapp: "5531996930611",
  waText: "Olá, Luk for Me. Vim pelo site e quero conhecer os óculos.",
  topbar: "Armação com preço · Lente sob receita · Frete grátis acima de R$ 800",
  groups: ["Ateliê", "Studio", "Heritage", "Flex 360°", "Clip-on"],
  featured: ["CA7804", "CA3011", "CL3101", "CL5101", "CL7107", "SHA089", "SSM047", "G5752"],
  campaign: {
    enabled: true,
    percent: 20,
    ends: "2026-12-01T00:00:00-03:00",
    text: "Olá, Luk for Me. Vi a Black November no site e quero a promoção de 20% nas armações."
  },
  banners: [
    {
      label: "Varilux",
      title: "2 pares de lentes Varilux",
      text: "A partir de R$ 1.399. Experimente também com Transitions.",
      href: "",
      waText: "Olá, Luk for Me. Vi a campanha Varilux: 2 pares de lentes a partir de R$ 1.399. Quero saber mais.",
      enabled: true,
      ends: ""
    },
    {
      label: "Duas armações",
      title: "A de menor valor tem 50%.",
      text: "Comprando duas armações, a de menor valor tem 50% de desconto.",
      href: "/oculos-de-sol",
      waText: "Olá, Luk for Me. Vi a promoção de duas armações: a de menor valor com 50% de desconto.",
      enabled: true,
      ends: ""
    }
  ]
};

function text(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function fail(message) {
  throw Object.assign(new Error(message), { status: 422 });
}

function code(value) {
  const clean = text(value, 21).toUpperCase();
  return /^[A-Z0-9][A-Z0-9-]{1,20}$/.test(clean) ? clean : "";
}

function bannerOf(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const title = text(source.title, 80);
  if (!title) return null;
  const ends = text(source.ends, 40);
  return {
    label: text(source.label, 40) || title,
    title,
    text: text(source.text, 180),
    href: text(source.href, 180),
    waText: text(source.waText, 300),
    enabled: source.enabled !== false,
    ends
  };
}

function defaults() {
  return {
    whatsapp: DEFAULTS.whatsapp,
    waText: DEFAULTS.waText,
    topbar: DEFAULTS.topbar,
    groups: DEFAULTS.groups.slice(),
    featured: DEFAULTS.featured.slice(),
    campaign: { ...DEFAULTS.campaign },
    banners: DEFAULTS.banners.map((item) => ({ ...item }))
  };
}

function normalize(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const base = defaults();
  const campaign = source.campaign && typeof source.campaign === "object" ? source.campaign : {};
  const groups = Array.isArray(source.groups) ? source.groups.map((item) => text(item, 40)).filter(Boolean) : base.groups;
  const featured = Array.isArray(source.featured) ? source.featured.map(code).filter(Boolean) : base.featured;
  const percent = Number(campaign.percent != null ? campaign.percent : base.campaign.percent);
  return {
    whatsapp: String(source.whatsapp || base.whatsapp).replace(/\D/g, "").slice(0, 15) || base.whatsapp,
    waText: text(source.waText != null ? source.waText : base.waText, 300),
    topbar: text(source.topbar != null ? source.topbar : base.topbar, 180),
    groups: [...new Set(groups)].slice(0, 20),
    featured: [...new Set(featured)].slice(0, 8),
    banners: (Array.isArray(source.banners) ? source.banners.map(bannerOf).filter(Boolean) : base.banners).slice(0, 6),
    campaign: {
      enabled: campaign.enabled !== false,
      percent: Number.isFinite(percent) ? Math.round(percent) : base.campaign.percent,
      ends: text(campaign.ends || base.campaign.ends, 40),
      text: text(campaign.text != null ? campaign.text : base.campaign.text, 300)
    }
  };
}

function load() {
  try {
    return normalize(JSON.parse(fs.readFileSync(FILE, "utf8")));
  } catch {
    return defaults();
  }
}

function save(input) {
  const next = normalize(input);
  if (!/^55\d{10,13}$/.test(next.whatsapp) && !/^\d{10,15}$/.test(next.whatsapp)) fail("Informe o WhatsApp com DDD.");
  if (!next.groups.length) fail("Deixe ao menos uma coleção na vitrine.");
  if (next.campaign.percent < 1 || next.campaign.percent > 90) fail("O desconto fica entre 1% e 90%.");
  if (!Number.isFinite(Date.parse(next.campaign.ends))) fail("Informe o último dia da campanha.");
  if (!next.campaign.text) fail("Escreva a frase da campanha no WhatsApp.");
  if (!next.waText) fail("Escreva a frase padrão do WhatsApp.");
  if (!next.topbar) fail("Escreva a faixa do topo.");
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = `${FILE}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(next, null, 2)}\n`);
  fs.renameSync(temporary, FILE);
  return next;
}

function campaignOn(now) {
  const current = load();
  if (!current.campaign.enabled) return false;
  const end = Date.parse(current.campaign.ends);
  return Number.isFinite(end) && (now == null ? Date.now() : now) < end;
}

function campaignPercent() {
  return load().campaign.percent;
}

function script() {
  const current = load();
  current.freight = { freeFromCents: 80000, shipCents: 2800 };
  return `window.LUK_SETTINGS = ${JSON.stringify(current)};\n`;
}

module.exports = {
  load,
  save,
  campaignOn,
  campaignPercent,
  script
};
