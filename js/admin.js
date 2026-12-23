const root = document.getElementById("admin");
const BOOKS = ["geral", "vendas", "compras", "itens", "extrato", "estoque", "pendencias", "clientes"];
const BOOK_KIND = { vendas: "venda", compras: "compra", itens: "item", extrato: "extrato", estoque: "estoque", pendencias: "pendencia" };
const BASE_GROUPS = ["Ateliê", "Studio", "Heritage", "Flex 360°", "Clip-on", "A classificar"];
const BASE_CATEGORIES = ["Solar", "Solar Esportivo", "Grau", "Grau ClipOn", "Grau Flex 360", "Grau Flex 360 ClipOn", "Grau Esportivo", "Grau Esportivo Fotocromático", "Acessório", "A classificar"];
const BRANDS = ["Caili", "LFM", "Morena Rosa", "Maria Valentina", "Iodice", "Viller"];
const AGES = ["Adulto", "Infantil"];
const GENDERS = ["Feminino", "Masculino", "Unissex"];
const MATERIALS = ["Acetato", "Metal", "TR90", "Nylon", "Zilo", "Ballgriff", "Aço cirúrgico", "Titânio", "Acetato/Metal", "Titânio/Metal", "Metal/Acetato"];
const SHAPES = ["Aviador", "Gatinho", "Hexagonal", "Oval", "Quadrado", "Retangular", "Redondo"];
const ITEM_KINDS = ["Armação", "Lente", "Acessórios", "Lente de contato", "Manutenção", "Adaptação Lente"];
const ACCESSORY_REFS = [
  ["Spray Capivara", 15], ["Spray Caveira", 49],
  ["Cordinha courino", 25], ["Cordinha Metal", 29], ["Cordinha Brilho", 35], ["Cordinha Premium", 39],
  ["Cordinha Tecido Sport", ""], ["Cordinha Tec Brilho", ""], ["Cordinha Biju", ""], ["Cordinha Biju Premium", ""],
  ["Cordinha silicone adulto", ""], ["Cordinha silicone infantil", ""], ["Cordinha silicone mãozinha", ""],
  ["Extensor de orelha", ""], ["Flanela Capivara", ""],
  ["Kit pinça + ventosa", 25], ["Estojo Tradicional", 29], ["Estojo Premium", 49],
  ["Estojo Ultrassônico", 89], ["Kit Renu Fresh", 59]
];
const CONTACT_REFS = [
  ["Biotrue One Day", 190], ["Lunare Anual Blister - Graduada", 140], ["Lunare Anual Cx 2 - Plana", 260],
  ["Lunare Mensal Blister - Graduada", 110], ["Lunare Mensal CX 2 - plana", 140],
  ["Natural Look Blister - Graduada", 120], ["Natural Look Cx 2 Plana", 160],
  ["Optima 38", 150], ["Optima FW", 170], ["Purevision 2", 240], ["Purevision 2 Multifocal", 490],
  ["Purevision 2 toric", 390], ["Softlens 59", 190], ["Softlens Daily", 190], ["Softlens Multifocal", 420],
  ["Softlens Toric", 320], ["Starscolors II Blister - Graduada", 90], ["Starscolors II Cx 2 - Plana", 110],
  ["Ultra", 270], ["Ultra Multifocal", 530], ["Ultra Tórica", 390],
  ["Acuvue 2", 199], ["Acuvue Oasys", 280], ["Acuvue Oasys Tórica", 330], ["Acuvue Multifocal", 420],
  ["1 Day", 270], ["1 Day Tórica", 320], ["Moist 1 Day", 240], ["Moist 1-Day Tórica", 290], ["Moist 1-Day Multi", 340],
  ["Avaira Vitality", 230], ["Biofinity", 260], ["Biofinity Energys", 290], ["Biofinity Multifocal", 510],
  ["Biofinity Toric", 380], ["Biofinity XR", 310], ["Biofinity XR Toric", 660], ["Biomedics Evolution", 220],
  ["Clarity 1 day", 210], ["Clarity 1 day multi", 280], ["Clarity 1 day Torica", 270],
  ["Proclear", 200], ["Proclear 1 day", 190], ["Proclear XR", 210], ["Misight", 940]
];
const SERVICE_REFS = [
  ["Troca de bateria", 10], ["Fundo solto (cola)", 25], ["Ponteiros Soltos", 20],
  ["Pulseira tradicional", 25], ["Pulseira de couro legítimo", 80], ["Pulseira de silicone tradicional", 50],
  ["Pulseira de silicone original/próxima", ""], ["Ferragens (peça nova)", 25], ["Pino mola", 10],
  ["Ajuste e alinhamento da armação", ""], ["Troca de plaqueta, parafuso e ponteira", ""],
  ["Limpeza das lentes e da armação", ""], ["Ultrassom para estojo de lente de contato", ""]
];
const PAY_METHODS = ["Pix", "Crédito", "Débito", "Dinheiro", "Boleto"];
const LENS_MATERIALS = ["Resina", "1.60", "Policarbonato", "1.67", "1.74"];
const LENS_COATINGS = [
  "Sem AR",
  "Filtro Azul - residual azul",
  "Filtro azul - residual verde",
  "Crizal Easy",
  "Crizal Rock",
  "Crizal Sapphire",
  "Crizal Natural Look",
  "Slim",
  "Apox",
  "Slick",
  "Trio Easy Clean",
  "No Reflex",
  "Optifog",
  "Outros"
];
const LENS_LABS = ["Essilor Lab Minas", "Silomax", "Tavares", "Labteam"];
const RX_EYES = [["od", "OD"], ["oe", "OE"]];
const RX_FIELDS = [["esf", "ESF"], ["cil", "CIL"], ["eixo", "EIXO"], ["add", "ADD"], ["dnp", "DNP"]];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const COPY = {
  painel: ["Painel", "Modelos, pedidos e o que ainda falta preencher."],
  catalogo: ["Catálogo", "Um salvamento atualiza o site e o Google Shopping."],
  funil: ["Funil", "Da escolha do modelo até a entrega. Os números começam no pagamento."],
  financeiro: ["Financeiro", "Recebido menos pago é o resultado. O extrato confere o banco."],
  caixa: ["Caixa", "Abra de manhã, lance as vendas e feche conferindo o dinheiro."],
  pedidos: ["Pedidos", "Pagamentos feitos na loja."],
  loja: ["Loja", "Campanha, destaques, coleções e o WhatsApp."]
};

const FUNNEL_STEPS = [
  {
    id: "vitrine",
    phase: "Loja",
    title: "Vitrine e ficha",
    now: "A ficha manda para o checkout. Cada modelo publicado tem página em /p/código. O provador abre a partir da ficha.",
    next: "A pessoa escolhe a cor e vê o preço antes de pagar."
  },
  {
    id: "conta",
    phase: "Conta",
    title: "Cadastro",
    bucket: "conta",
    now: "Nome, WhatsApp, e-mail e CPF entram no checkout. A senha pode ficar para a confirmação.",
    next: "Quem volta entra com o e-mail e vê os pedidos."
  },
  {
    id: "carrinho",
    phase: "Carrinho",
    title: "Carrinho",
    bucket: "carrinho",
    now: "Armações e acessórios ficam no mesmo pedido. Lente de contato é outro pedido. A lente de grau fica fora do total.",
    next: "O carrinho acompanha o navegador e a conta."
  },
  {
    id: "entrega",
    phase: "Checkout",
    title: "Entrega",
    bucket: "entrega",
    now: "Retirada na loja ou entrega. Abaixo de R$ 800 a entrega é R$ 28. A partir daí, grátis, só sobre o que está sendo pago agora.",
    next: "O endereço fica no pedido e na conta."
  },
  {
    id: "checkout",
    phase: "Pagamento",
    title: "Checkout aberto",
    bucket: "checkout",
    now: "O link da InfinitePay abre depois dos dados e da entrega. Vale 7 dias. O pedido guarda quem comprou.",
    next: "O link só abre depois dos dados e da entrega. O pedido guarda quem comprou."
  },
  {
    id: "pago",
    phase: "Pagamento",
    title: "Pagamento confirmado",
    bucket: "pago",
    now: "Pix ou cartão. A página Pedido confirma e abre a conta. A lente não entra neste valor.",
    next: "A confirmação mostra o que foi pago, o que falta e o número do pedido na conta."
  },
  {
    id: "receita",
    phase: "Depois do pagamento",
    title: "Receita",
    bucket: "receita",
    now: "No grau, a pessoa envia a foto da receita no pedido. Sem a foto, o laboratório não abre. Solar e acessório pulam esta etapa.",
    next: "A foto fica no pedido e a etapa passa para receita recebida."
  },
  {
    id: "lente",
    phase: "Depois do pagamento",
    title: "Lente",
    bucket: "lente",
    now: "A loja informa o valor e a pessoa paga só a lente neste pedido. Quem não quiser lente segue com a armação.",
    next: "O pagamento da lente também entra no caixa."
  },
  {
    id: "producao",
    phase: "Depois do pagamento",
    title: "Laboratório",
    bucket: "producao",
    now: "A etapa pede a data do laboratório. A pessoa vê o prazo na conta e na página do pedido.",
    next: "Armação e lente em produção, com o prazo visível para a pessoa e para a loja."
  },
  {
    id: "envio",
    phase: "Depois do pagamento",
    title: "Envio ou retirada",
    bucket: "envio",
    now: "Envio pede o código de rastreio. Retirada marca que ficou pronto na loja.",
    next: "Postado, com o código de rastreio, ou pronto para retirar na loja."
  },
  {
    id: "entregue",
    phase: "Depois do pagamento",
    title: "Entregue",
    bucket: "entregue",
    now: "Entregue grava a data e abre um ano de garantia da armação, visível na conta.",
    next: "Entregue encerra a compra. O prazo de garantia começa nessa data."
  },
  {
    id: "caixa",
    phase: "Caixa",
    title: "Lançado no caixa",
    bucket: "caixa",
    now: "Pagamento confirmado com nome de cliente já nasce como venda. Pedido antigo sem cliente continua na fila.",
    next: "Pagamento confirmado já nasce como venda, com o nome de quem comprou."
  }
];

let products = [];
let finance = null;
let orders = [];
let shopStats = { accounts: [], carts: [] };
let settings = null;
let settingsDraft = null;
let draft = null;
let financeDraft = null;
let query = "";
let group = "todos";
let lens = "";
let sort = "entrada";
let status = "";
let photoJobs = 0;
let financeMonth = "tudo";
let financeBook = "geral";
let financeQuery = "";
let financeLens = "";
let financeStatus = "";
let customerKey = "";
let orderFocus = "";
let funnelStep = "pago";
let funnelMonth = "tudo";
let funnelPicked = false;
let view = "painel";
let caixaMode = "";
let caixaStep = 0;
let caixaNotice = "";
let caixaPending = null;
let ready = false;
let paintedToken = "";
let editorStamp = "";
let financeStamp = "";
const selected = new Set();

const LENSES = {
  loja: { label: "No site", test: (product) => inStore(product) },
  fora: { label: "Fora do site", test: (product) => offStore(product) },
  venda: { label: "À venda", test: (product) => onSale(product) },
  falta: { label: "Sob encomenda", test: (product) => outOfStock(product) },
  classificar: { label: "A classificar", test: (product) => !inStore(product) && unclassified(product) },
  "sem-nome": { label: "Sem nome", test: (product) => !inStore(product) && unnamed(product) },
  "sem-preco": { label: "Sem preço", test: (product) => !inStore(product) && missingPrice(product) },
  "sem-medidas": { label: "Sem medidas", test: (product) => !inStore(product) && missingMeasures(product) },
  "sem-foto": { label: "Cor visível sem foto", test: (product) => !inStore(product) && colorWithoutPhoto(product) },
  "loja-titulo": { label: "No site, sem título", test: (product) => inStore(product) && unnamed(product) },
  "loja-medidas": { label: "No site, sem medidas", test: (product) => inStore(product) && missingMeasures(product) },
  "loja-descricao": { label: "No site, sem descrição", test: (product) => inStore(product) && missingDescription(product) }
};

function brl(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function countLabel(value) {
  return Number(value || 0).toLocaleString("pt-BR");
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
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

function cover(product) {
  const visible = (product.variants || []).find((variant) => variant.visible !== false && variant.image);
  return product.image || (visible && visible.image) || "";
}

function productPhotos(product) {
  const photos = [];
  const add = (src) => {
    if (src && !photos.includes(src)) photos.push(src);
  };
  add(product.image);
  (Array.isArray(product.photos) ? product.photos : []).forEach(add);
  (product.variants || []).forEach((variant) => {
    add(variant.image);
    (Array.isArray(variant.photos) ? variant.photos : []).forEach(add);
  });
  return photos.slice(0, 12);
}

function storeHref(product) {
  const path = /^solar/i.test(product.category || "")
    ? "/oculos-de-sol"
    : (/^acess/i.test(product.category || "") ? "/acessorios" : "/oculos-de-grau");
  return `${path}?modelo=${encodeURIComponent(product.code)}`;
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

function publishGaps(product) {
  const gaps = [];
  const code = clean(product.code).toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{1,20}$/.test(code)) gaps.push("Código");
  if (!clean(product.group) || clean(product.group).toLowerCase() === "a classificar") gaps.push("Coleção");
  if (!clean(product.category) || clean(product.category).toLowerCase() === "a classificar") gaps.push("Tipo");
  if (missingPrice(product)) gaps.push("Preço");
  if (colorWithoutPhoto(product) || !cover(product)) gaps.push("Foto");
  return gaps;
}

function qualityGaps(product) {
  const gaps = [];
  if (unnamed(product)) gaps.push("Título");
  if (missingMeasures(product)) gaps.push("Medidas");
  if (missingDescription(product)) gaps.push("Descrição");
  return gaps;
}

function marginText(product) {
  const price = Number(product.price);
  const cost = Number(product.cost);
  if (!(price >= 1) || product.cost == null || product.cost === "" || !Number.isFinite(cost)) return "";
  const pct = Math.round(((price - cost) / price) * 100);
  return `Margem ${pct}% · ${brl(price - cost)}`;
}

function collectionName(product) {
  return clean(product.group) || "Sem coleção";
}

function normalizeShape(value) {
  const raw = clean(value);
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

function choices(key, base) {
  const extra = products.map((item) => clean(item[key])).filter((value) => value && !base.includes(value));
  return [...base, ...[...new Set(extra)].sort((a, b) => a.localeCompare(b, "pt"))];
}

function monthLabel(value) {
  if (!value || value === "tudo") return "Tudo";
  if (value === "hoje") return "Hoje";
  if (value === "semana") return "Esta semana";
  const match = String(value).match(/^(\d{4})-(\d{2})$/);
  if (!match) return value;
  return `${MONTHS[Number(match[2]) - 1] || match[2]} ${match[1]}`;
}

function todayStamp() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function weekBounds(today) {
  const [year, month, day] = today.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  const mondayShift = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() + mondayShift);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return [monday.toISOString().slice(0, 10), sunday.toISOString().slice(0, 10)];
}

function showDay(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "—";
}

function showQty(value) {
  if (value == null || value === "") return "—";
  return Number(value).toLocaleString("pt-BR");
}

function spendKind(record) {
  const text = `${record.category || ""} ${record.description || ""} ${record.supplier || ""} ${record.note || ""}`.toLowerCase();
  if (/imposto|tribut|\bdas\b|simples nacional|\bicms\b|\biss\b|\binss\b|\bfgts\b|\birpj\b|\bcsll\b|cofins|\bpis\b/.test(text)) return "imposto";
  if (/custo fixo|aluguel|sal[aá]rio|pr[oó]-?labore|energia|\bluz\b|[aá]gua|internet|contador|condom[ií]nio|telefone/.test(text)) return "fixo";
  return "outro";
}

function isLaboratory(item) {
  const kind = String(item.item || "").toLowerCase();
  const reference = String(item.reference || "").toLowerCase();
  if (/solimax|espace|essilor|zeiss|hoya/.test(reference)) return true;
  return /^lente\b|adapta/.test(kind);
}

function needsService(items) {
  return (items || []).some((item) => /^lente\b/i.test(item.item || ""));
}

function isGradeLens(kind) {
  return /^lente$/i.test(String(kind || "").trim());
}

function blankEye(source) {
  const eye = source && typeof source === "object" ? source : {};
  return {
    esf: eye.esf || "",
    cil: eye.cil || "",
    eixo: eye.eixo || "",
    add: eye.add || "",
    dnp: eye.dnp || ""
  };
}

function blankRx(source) {
  const rx = source && typeof source === "object" ? source : {};
  return { od: blankEye(rx.od), oe: blankEye(rx.oe) };
}

function copyRx(target, source) {
  const next = blankRx(source);
  for (const eye of ["od", "oe"]) {
    for (const key of ["esf", "cil", "eixo", "add", "dnp"]) target[eye][key] = next[eye][key];
  }
}

function formatEye(label, eye) {
  const bits = RX_FIELDS.filter(([key]) => eye[key]).map(([key, name]) => `${name} ${eye[key]}`);
  return bits.length ? `${label} ${bits.join(" ")}` : "";
}

function formatRx(rx) {
  if (!rx) return "";
  return [formatEye("OD", rx.od || {}), formatEye("OE", rx.oe || {})].filter(Boolean).join("\n");
}

function rxFilled(rx) {
  return Boolean(formatRx(rx));
}

function blankFit(source) {
  const fit = source && typeof source === "object" ? source : {};
  return {
    acoOd: fit.acoOd || "",
    acoOe: fit.acoOe || "",
    ponte: fit.ponte || "",
    largura: fit.largura || "",
    dm: fit.dm || "",
    vertical: fit.vertical || ""
  };
}

function blankSaleItem() {
  return { item: "", reference: "", color: "", price: "", discount: "", material: "", coating: "", coatingNote: "", lab: "" };
}

function saleItemState(item) {
  const row = item || {};
  return {
    item: row.item || "",
    reference: row.reference || "",
    color: row.color || "",
    price: row.price != null ? row.price : "",
    discount: row.discount != null ? row.discount : "",
    material: row.material || "",
    coating: row.coating || "",
    coatingNote: row.coatingNote || "",
    lab: row.lab || ""
  };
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

function customerKeyOf(sale) {
  const phone = String(sale.whatsapp || "").replace(/\D/g, "");
  if (phone) return `w:${phone}`;
  const name = clean(sale.customer).toLowerCase();
  return name ? `n:${name}` : "";
}

function customers() {
  const map = new Map();
  const sales = [...((finance && finance.sales) || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  for (const sale of sales) {
    const key = customerKeyOf(sale);
    if (!key) continue;
    const current = map.get(key) || {
      key, name: "", sales: [], total: 0, open: 0, whatsapp: "", email: "", cpf: "", birth: "", address: "", doctor: "", prescription: "", rx: blankRx(), crm: ""
    };
    if (sale.customer) current.name = sale.customer;
    if (sale.whatsapp) current.whatsapp = sale.whatsapp;
    if (sale.email) current.email = sale.email;
    if (sale.cpf) current.cpf = sale.cpf;
    if (sale.birth) current.birth = sale.birth;
    if (sale.address) current.address = sale.address;
    if (sale.doctor) current.doctor = sale.doctor;
    if (sale.prescription) current.prescription = sale.prescription;
    if (rxFilled(sale.rx)) current.rx = blankRx(sale.rx);
    if (sale.crm) current.crm = sale.crm;
    current.sales.push(sale);
    current.total += Number(sale.gross) || 0;
    if (sale.status === "a-pagar") current.open += Number(sale.gross) || 0;
    map.set(key, current);
  }
  return [...map.values()].filter((item) => item.name).sort((a, b) => a.name.localeCompare(b.name, "pt"));
}

function saleForOrder(nsu) {
  return ((finance && finance.sales) || []).find((sale) => sale.orderNsu && sale.orderNsu === nsu) || null;
}

function sumBy(list, pick) {
  return list.reduce((sum, item) => sum + Number(pick(item) || 0), 0);
}

function encodePart(value) {
  return encodeURIComponent(value);
}

function readHash() {
  const raw = location.hash.replace(/^#/, "");
  const q = raw.indexOf("?");
  const path = q >= 0 ? raw.slice(0, q) : raw;
  const params = new URLSearchParams(q >= 0 ? raw.slice(q + 1) : "");
  const parts = path.split("/").filter(Boolean).map((part) => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  return { parts, params };
}

function buildHash() {
  const params = new URLSearchParams();
  if (view === "catalogo") {
    if (lens) params.set("lente", lens);
    if (group && group !== "todos") params.set("colecao", group);
    if (query) params.set("q", query);
    if (sort && sort !== "entrada") params.set("ordem", sort);
    const id = draft && draft.id ? `/${encodePart(draft.id)}` : "";
    const extra = params.toString();
    return `#catalogo${id}${extra ? `?${extra}` : ""}`;
  }
  if (view === "financeiro") {
    const parts = ["financeiro", financeBook || "geral"];
    if (financeBook === "clientes" && customerKey) parts.push(encodePart(customerKey));
    else if (financeDraft && financeDraft.fresh) parts.push("nova");
    else if (financeDraft && financeDraft.id) parts.push(encodePart(financeDraft.id));
    if (financeMonth && financeMonth !== "tudo") params.set("mes", financeMonth);
    if (financeQuery) params.set("q", financeQuery);
    if (financeLens) params.set("filtro", financeLens);
    if (financeDraft && financeDraft.fresh && financeDraft.orderNsu) params.set("pedido", financeDraft.orderNsu);
    if (financeDraft && financeDraft.fresh && financeDraft.customer && !financeDraft.orderNsu) params.set("cliente", financeDraft.customer);
    const extra = params.toString();
    return `#${parts.join("/")}${extra ? `?${extra}` : ""}`;
  }
  if (view === "pedidos") {
    return `#pedidos${orderFocus ? `/${encodePart(orderFocus)}` : ""}`;
  }
  if (view === "funil") {
    const params = new URLSearchParams();
    if (funnelMonth && funnelMonth !== "tudo") params.set("mes", funnelMonth);
    const extra = params.toString();
    return `#funil/${encodePart(funnelStep || "pago")}${extra ? `?${extra}` : ""}`;
  }
  if (view === "loja") return "#loja";
  if (view === "caixa") {
    if (caixaMode === "venda") return "#caixa/venda";
    if (caixaMode === "fechar") return "#caixa/fechar";
    if (caixaMode) return `#caixa/${encodePart(caixaMode)}`;
    return "#caixa";
  }
  return "#painel";
}

function writeHash(replace) {
  const next = buildHash();
  if (location.hash === next) return;
  const url = `${location.pathname}${location.search}${next}`;
  if (replace) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
}

function onRoute() {
  if (!ready) return;
  if (location.hash === buildHash()) return;
  applyHash();
  paint(true);
}

function applyHash() {
  const { parts, params } = readHash();
  const known = ["painel", "catalogo", "funil", "pedidos", "financeiro", "loja", "caixa"];
  const area = known.includes(parts[0]) ? parts[0] : (parts[0] ? "painel" : "caixa");
  view = area;
  if (parts[0] === "financeiro" && parts[1] === "vendas" && parts[2] === "nova") {
    financeBook = "vendas";
    view = "caixa";
    caixaMode = "venda";
    caixaStep = 0;
    financeDraft = freshFinance(params);
    financeDraft.kind = "venda";
    financeDraft.fresh = true;
    draft = null;
    editorStamp = "";
    financeStamp = "";
    return;
  }
  if (area === "catalogo") {
    lens = params.get("lente") || "";
    group = params.get("colecao") || "todos";
    query = params.get("q") || "";
    sort = params.get("ordem") || "entrada";
    const id = parts[1] || "";
    const product = id ? products.find((item) => item.id === id) : null;
    draft = product ? clone(product) : null;
    if (draft && draft.image && !(draft.photos || []).includes(draft.image)) {
      draft.photos = [draft.image, ...(draft.photos || [])].filter(Boolean).slice(0, 12);
    }
    status = "";
  } else {
    draft = null;
  }
  if (area === "financeiro") {
    financeBook = BOOKS.includes(parts[1]) ? parts[1] : "geral";
    financeMonth = params.get("mes") || "tudo";
    financeQuery = params.get("q") || "";
    financeLens = params.get("filtro") || "";
    customerKey = financeBook === "clientes" ? (parts[2] || "") : "";
    financeDraft = null;
    if (financeBook !== "clientes" && parts[2] === "nova") financeDraft = freshFinance(params);
    else if (financeBook !== "clientes" && parts[2]) financeDraft = recordFromHash(financeBook, parts[2]);
    financeStatus = "";
  } else if (area === "caixa") {
    const sub = parts[1] || "";
    if (sub === "venda") {
      caixaMode = "venda";
      if (!financeDraft || financeDraft.kind !== "venda") financeDraft = { kind: "venda", fresh: true };
    } else if (sub === "fechar") {
      caixaMode = "fechar";
      financeDraft = null;
    } else if (sub) {
      caixaMode = sub;
      financeDraft = null;
    } else {
      caixaMode = "";
      caixaStep = 0;
      financeDraft = null;
    }
  } else if (area !== "pedidos") {
    financeDraft = null;
  }
  if (area === "pedidos") orderFocus = parts[1] || "";
  if (area === "funil") {
    const asked = parts[1] || "";
    const known = FUNNEL_STEPS.some((step) => step.id === asked) || asked === "aberto" || asked === "sem-venda";
    funnelStep = known ? asked : defaultFunnelStep();
    if (known) funnelPicked = true;
    funnelMonth = params.get("mes") || "tudo";
  }
  editorStamp = "";
  financeStamp = "";
}

function freshFinance(params) {
  const kind = BOOK_KIND[financeBook] || "venda";
  const order = orders.find((item) => item.orderNsu === (params.get("pedido") || ""));
  if (order && !saleForOrder(order.orderNsu)) return draftFromOrder(order);
  const name = params.get("cliente") || "";
  if (name) return draftFromCustomer(name);
  return { kind, fresh: true };
}

function recordFromHash(book, id) {
  const kind = BOOK_KIND[book];
  const lists = {
    vendas: finance && finance.sales,
    compras: (finance && finance.purchases || []).filter((item) => item.source !== "item"),
    itens: (finance && finance.purchases || []).filter((item) => item.source === "item"),
    extrato: finance && finance.statement,
    estoque: finance && finance.stock,
    pendencias: finance && finance.tasks
  };
  const found = (lists[book] || []).find((item) => item.id === id);
  if (!found) return null;
  const copy = clone(found);
  copy.kind = kind;
  return copy;
}

function draftFromOrder(order) {
  const gross = Math.round(Number(order.cents || 0)) / 100;
  return {
    kind: "venda",
    fresh: true,
    orderNsu: order.orderNsu,
    date: String(order.createdAt || "").slice(0, 10),
    place: "Site",
    customer: "",
    payment: order.method === "pix" ? "Pix" : order.method === "credit_card" ? "Cartão" : "Site",
    gross,
    fee: "",
    note: "",
    status: order.paid ? "recebido" : "a-pagar",
    items: [{ item: "Armação", reference: order.code || "", color: order.color || "", price: gross, discount: "" }]
  };
}

function draftFromCustomer(name) {
  const found = customers().find((item) => item.name.toLowerCase() === String(name).trim().toLowerCase());
  return {
    kind: "venda",
    fresh: true,
    customer: found ? found.name : name,
    whatsapp: found ? found.whatsapp : "",
    email: found ? found.email : "",
    cpf: found ? found.cpf : "",
    birth: found ? found.birth : "",
    address: found ? found.address : "",
    doctor: found ? found.doctor : "",
    prescription: found ? found.prescription : "",
    rx: found ? blankRx(found.rx) : blankRx(),
    crm: found ? found.crm : ""
  };
}

function customerByQuery(value) {
  const raw = clean(value);
  if (!raw) return null;
  const id = raw.replace(/\D/g, "");
  const list = customers();
  if (id.length >= 11) {
    const byCpf = list.find((item) => String(item.cpf || "").replace(/\D/g, "") === id);
    if (byCpf) return byCpf;
  }
  const name = raw.split("·")[0].trim().toLowerCase();
  return list.find((item) => item.name.toLowerCase() === name) || null;
}

function paintLogin(message) {
  ready = false;
  paintedToken = "";
  const form = el("form", "admin-login");
  form.append(el("h1", "", "Luk for Me"), el("p", "", "Entre para ver o painel e editar as armações."), el("p", "admin-status", message || ""));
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

function ensureShell() {
  if (root.querySelector(":scope > .admin")) return;
  const shell = el("div", "admin");
  const bar = el("div", "admin-bar");
  const heading = el("div");
  heading.append(el("h1", "", "Painel"), el("p", "", ""));
  const nav = el("nav", "admin-nav");
  [
    ["painel", "Painel"],
    ["catalogo", "Catálogo"],
    ["funil", "Funil"],
    ["pedidos", "Pedidos"],
    ["caixa", "Caixa"],
    ["financeiro", "Financeiro"],
    ["loja", "Loja"]
  ].forEach(([key, label]) => {
    const button = el("button", "", label);
    button.type = "button";
    button.dataset.view = key;
    button.addEventListener("click", () => {
      if (key === "funil") {
        if (view !== "funil" && !funnelPicked) funnelStep = defaultFunnelStep();
        draft = null;
        status = "";
        financeDraft = null;
        customerKey = "";
        orderFocus = "";
        view = "funil";
        writeHash(false);
        paint(true);
        return;
      }
      view = key;
      if (key !== "catalogo") {
        draft = null;
        status = "";
      }
      if (key !== "financeiro") {
        financeDraft = null;
        customerKey = "";
      }
      if (key !== "pedidos") orderFocus = "";
      if (key === "financeiro") financeBook = financeBook || "geral";
      if (key === "caixa") {
        caixaMode = "";
        caixaStep = 0;
        financeDraft = null;
      }
      writeHash(false);
      paint(true);
    });
    nav.append(button);
  });
  const logout = el("button", "btn btn-line", "Sair");
  logout.type = "button";
  logout.addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST", body: "{}" });
    draft = null;
    financeDraft = null;
    selected.clear();
    history.replaceState(null, "", location.pathname);
    paintLogin();
  });
  const end = el("div", "admin-bar-end");
  end.append(nav, logout);
  bar.append(heading, end);
  shell.append(bar, el("div", "admin-main"));
  root.replaceChildren(shell);
}

function markNav() {
  const shell = root.querySelector(":scope > .admin");
  if (!shell) return;
  const [title, subtitle] = COPY[view] || COPY.painel;
  shell.querySelector("h1").textContent = title;
  shell.querySelector(".admin-bar p").textContent = subtitle;
  shell.querySelectorAll(".admin-nav button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.view === view));
  });
}

function paint(force) {
  ensureShell();
  markNav();
  const token = view === "financeiro" ? `financeiro:${financeBook}` : view;
  const main = root.querySelector(".admin-main");
  if (force || paintedToken !== token || !main.childElementCount) {
    paintedToken = token;
    editorStamp = "";
    financeStamp = "";
    main.className = "admin-main";
    main.replaceChildren();
    if (view === "painel") renderHome(main);
    else if (view === "catalogo") renderCatalog(main);
    else if (view === "financeiro") renderFinance(main);
    else if (view === "caixa") renderCaixa(main);
    else if (view === "funil") renderFunnel(main);
    else if (view === "pedidos") renderOrders(main);
    else renderStore(main);
    return;
  }
  if (view === "catalogo") refreshCatalog();
  else if (view === "financeiro") refreshFinance();
  else if (view === "funil") refreshFunnel();
  else if (view === "pedidos") refreshOrders();
}

function goCatalog(next) {
  view = "catalogo";
  draft = null;
  status = "";
  if (next) {
    if ("lens" in next) lens = next.lens;
    if ("group" in next) group = next.group;
    if ("query" in next) query = next.query;
  }
  writeHash(false);
  paint(paintedToken !== "catalogo");
}

function statCard(value, label, onClick) {
  const button = el("button", "admin-card");
  button.type = "button";
  button.append(el("span", "admin-card-value", countLabel(value)), el("span", "admin-card-label", label));
  button.addEventListener("click", onClick);
  return button;
}

function renderHome(main) {
  const home = el("div", "admin-home");
  const cards = el("div", "admin-cards");
  cards.append(
    statCard(products.length, "No catálogo", () => goCatalog({ lens: "", group: "todos", query: "" })),
    statCard(products.filter(inStore).length, "No site", () => goCatalog({ lens: "loja", group: "todos", query: "" })),
    statCard(products.filter(offStore).length, "Fora do site", () => goCatalog({ lens: "fora", group: "todos", query: "" }))
  );
  const split = el("div", "admin-card-split");
  split.append(
    statCard(products.filter(onSale).length, "À venda", () => goCatalog({ lens: "venda", group: "todos", query: "" })),
    statCard(products.filter(outOfStock).length, "Sob encomenda", () => goCatalog({ lens: "falta", group: "todos", query: "" }))
  );
  split.querySelectorAll(".admin-card").forEach((button) => button.classList.remove("admin-card"));
  cards.append(split);
  home.append(cards, gapSection("Para publicar", "Fora do site. Cada número abre essa lista.", [
    ["classificar", "A classificar"],
    ["sem-nome", "Sem nome"],
    ["sem-preco", "Sem preço"],
    ["sem-medidas", "Sem medidas"],
    ["sem-foto", "Cor visível sem foto"]
  ]), gapSection("Já no site", "Já aparecem na vitrine, com a ficha incompleta.", [
    ["loja-titulo", "Sem título"],
    ["loja-medidas", "Sem medidas"],
    ["loja-descricao", "Sem descrição"]
  ]));
  const stock = el("section", "admin-section");
  stock.append(el("h2", "", "Por coleção"), el("p", "", "Modelos e cores visíveis. Sob encomenda é o aviso da ficha, não a quantidade de peças."));
  stock.append(collectionTable());
  home.append(stock, ordersTeaser(), cashTeaser());
  main.append(home);
}

function gapSection(title, copy, rows) {
  const section = el("section", "admin-section");
  section.append(el("h2", "", title), el("p", "", copy));
  const row = el("div", "admin-pills");
  rows.forEach(([key, label]) => {
    const button = el("button", "admin-pill");
    button.type = "button";
    const count = products.filter((product) => LENSES[key].test(product)).length;
    button.append(el("strong", "", countLabel(count)), el("span", "", label));
    button.addEventListener("click", () => goCatalog({ lens: key, group: "todos", query: "" }));
    row.append(button);
  });
  section.append(row);
  return section;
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
    .sort((a, b) => (a.queue !== b.queue ? (a.queue ? 1 : -1) : b.items.length - a.items.length || a.name.localeCompare(b.name, "pt")));
}

function collectionTable() {
  const wrap = el("div", "admin-table-wrap");
  const table = el("table", "admin-table");
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["Coleção", "Modelos", "No site", "Fora do site", "À venda", "Sob encomenda", "Cores"].forEach((label) => headRow.append(el("th", "", label)));
  head.append(headRow);
  const body = document.createElement("tbody");
  collectionRows().forEach((row) => {
    const tr = document.createElement("tr");
    if (row.queue) tr.className = "admin-queue";
    const nameCell = document.createElement("td");
    const nameButton = el("button", "admin-num", row.name);
    nameButton.type = "button";
    nameButton.addEventListener("click", () => goCatalog({ lens: "", group: row.name, query: "" }));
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
      cell.append(countButton(value, () => goCatalog({ lens: key, group: row.name, query: "" })));
      tr.append(cell);
    });
    const colors = document.createElement("td");
    colors.append(countButton(row.items.reduce((sum, product) => sum + colorCount(product), 0), () => goCatalog({ lens: "", group: row.name, query: "" })));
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

function cashTeaser() {
  const section = el("section", "admin-section");
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(new Date());
  const sales = ((finance && finance.sales) || []).filter((sale) => String(sale.date || "").startsWith(month));
  const entries = ((finance && finance.statement) || []).filter((line) => line.direction === "Entrada" && String(line.date || "").startsWith(month));
  const received = sales.reduce((sum, sale) => sum + (Number(sale.received) || 0), 0);
  const entered = entries.reduce((sum, line) => sum + (Number(line.amount) || 0), 0);
  const gap = Math.round((received - entered) * 100) / 100;
  section.append(el("h2", "", "Caixa e extrato"), el("p", "", gap === 0 ? `Em ${monthLabel(month)}, o recebido das vendas fecha com as entradas do extrato.` : `Em ${monthLabel(month)}, vendas recebidas ${brl(received)} e entradas do extrato ${brl(entered)}. Diferença de ${brl(gap)}.`));
  const open = el("button", "linkish", "Abrir o extrato");
  open.type = "button";
  open.addEventListener("click", () => {
    view = "financeiro";
    financeBook = "extrato";
    financeMonth = month;
    writeHash(false);
    paint(true);
  });
  section.append(open);
  return section;
}

function ordersTeaser() {
  const section = el("section", "admin-section");
  const linked = new Set(((finance && finance.sales) || []).map((sale) => sale.orderNsu).filter(Boolean));
  const waiting = orders.filter((order) => order.paid && !linked.has(order.orderNsu));
  section.append(el("h2", "", "Pagos sem venda"), el("p", "", waiting.length ? `${countLabel(waiting.length)} pagos ainda não estão no caixa. Pedido novo com cliente entra sozinho.` : "Os pagamentos confirmados com cliente entram no caixa."));
  const row = el("div", "admin-pills");
  orders.slice(0, 5).forEach((order) => {
    const button = el("button", "admin-pill");
    button.type = "button";
    const label = `${order.code || "Pedido"} · ${brl((Number(order.cents) || 0) / 100)}`;
    button.append(el("strong", "", order.paid ? "Pago" : "Aberto"), el("span", "", label));
    button.addEventListener("click", () => openOrder(order.orderNsu));
    row.append(button);
  });
  if (!orders.length) row.append(el("p", "admin-empty", "Nenhum pagamento do site ainda."));
  const all = el("button", "linkish", "Ver pedidos");
  all.type = "button";
  all.addEventListener("click", () => openOrder(""));
  const funnel = el("button", "linkish", "Ver funil");
  funnel.type = "button";
  funnel.addEventListener("click", () => openFunnel(defaultFunnelStep()));
  section.append(row, all, funnel);
  return section;
}

function defaultFunnelStep() {
  const sets = funnelSets();
  if (sets.aberto.length && !sets.pago.length) return "aberto";
  if (sets["sem-venda"].length) return "sem-venda";
  return sets.pago.length ? "pago" : "checkout";
}

function openFunnel(step) {
  view = "funil";
  funnelStep = step || "pago";
  funnelPicked = true;
  writeHash(false);
  paint(true);
}

function openOrder(nsu) {
  view = "pedidos";
  orderFocus = nsu || "";
  writeHash(false);
  paint(true);
}

function matchesLens(product) {
  const rule = LENSES[lens];
  return !rule || rule.test(product);
}

function filtered() {
  const q = query.trim().toLowerCase();
  const list = products.filter((item) => {
    if (group !== "todos" && collectionName(item) !== group) return false;
    if (!matchesLens(item)) return false;
    if (!q) return true;
    return `${item.title} ${item.name} ${item.code} ${item.line} ${item.category} ${item.material} ${item.shape} ${item.brand} ${item.audience} ${item.supplier}`.toLowerCase().includes(q);
  });
  return sorted(list);
}

function sorted(list) {
  const rank = new Map(products.map((item, index) => [item.id, index]));
  const nameOf = (product) => clean(product.title || product.name || product.line || product.code);
  const copy = list.slice();
  copy.sort((a, b) => {
    if (sort === "nome") return nameOf(a).localeCompare(nameOf(b), "pt");
    if (sort === "codigo") return String(a.code).localeCompare(String(b.code), "pt");
    if (sort === "preco") return Number(b.price) - Number(a.price) || nameOf(a).localeCompare(nameOf(b), "pt");
    if (sort === "colecao") return collectionName(a).localeCompare(collectionName(b), "pt") || nameOf(a).localeCompare(nameOf(b), "pt");
    if (sort === "falta") {
      const score = (product) => publishGaps(product).length * 10 + qualityGaps(product).length + (clean(product.note) ? 5 : 0);
      return score(b) - score(a) || nameOf(a).localeCompare(nameOf(b), "pt");
    }
    return (rank.get(a.id) || 0) - (rank.get(b.id) || 0);
  });
  return copy;
}

function catalogMeta() {
  const active = [];
  if (group !== "todos") active.push(group);
  if (LENSES[lens]) active.push(LENSES[lens].label);
  const count = `${countLabel(filtered().length)} modelos`;
  return active.length ? `${active.join(" · ")} · ${count}` : count;
}

function catalogStamp() {
  if (!draft) return "";
  const shots = (draft.variants || []).map((variant) => [variant.image, ...(variant.photos || [])].join(",")).join(";");
  return `${draft.id}|${status}|${draft.image || ""}|${(draft.photos || []).length}|${(draft.variants || []).length}|${shots}`;
}

function renderCatalog(main) {
  main.classList.add("admin-catalog");
  if (draft) main.classList.add("has-draft");
  main.append(catalogTools(), el("div", "admin-bulk"), catalogLayout());
  refreshCatalog();
}

function catalogTools() {
  const tools = el("div", "admin-tools");
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Buscar código ou nome";
  search.value = query;
  search.dataset.focus = "catalog-search";
  search.addEventListener("input", () => {
    const start = search.selectionStart;
    const end = search.selectionEnd;
    query = search.value;
    writeHash(true);
    refreshCatalog();
    const again = document.querySelector("[data-focus='catalog-search']");
    if (again && again === search) search.setSelectionRange(start, end);
  });
  const select = document.createElement("select");
  select.dataset.catalogGroup = "true";
  fillGroupOptions(select);
  select.addEventListener("change", () => {
    group = select.value;
    writeHash(true);
    refreshCatalog();
  });
  const order = document.createElement("select");
  order.dataset.catalogSort = "true";
  [
    ["entrada", "Ordem do catálogo"],
    ["nome", "Nome"],
    ["codigo", "Código"],
    ["preco", "Preço"],
    ["colecao", "Coleção"],
    ["falta", "O que falta"]
  ].forEach(([value, label]) => order.append(new Option(label, value)));
  order.value = sort;
  order.addEventListener("change", () => {
    sort = order.value;
    writeHash(true);
    refreshCatalog();
  });
  const meta = el("p", "admin-meta");
  meta.dataset.catalogMeta = "true";
  const create = el("button", "btn btn-dark", "Nova armação");
  create.type = "button";
  create.addEventListener("click", createProduct);
  const filters = el("span");
  filters.dataset.catalogFilters = "true";
  tools.append(search, select, order, meta, create, filters);
  return tools;
}

function fillGroupOptions(select) {
  const names = ["todos", ...new Set(products.map(collectionName))];
  select.replaceChildren();
  names.forEach((name) => select.append(new Option(name === "todos" ? "Todas as coleções" : name, name)));
  select.value = names.includes(group) ? group : "todos";
}

function catalogLayout() {
  const layout = el("div", "admin-layout");
  layout.append(el("div", "admin-list"), el("div", "admin-editor"));
  return layout;
}

function refreshCatalog() {
  const main = root.querySelector(".admin-main");
  if (!main || !main.querySelector(".admin-list")) {
    paint(true);
    return;
  }
  main.classList.toggle("has-draft", Boolean(draft));
  const search = main.querySelector("[data-focus='catalog-search']");
  if (search && document.activeElement !== search) search.value = query;
  const select = main.querySelector("[data-catalog-group]");
  if (select && document.activeElement !== select) fillGroupOptions(select);
  const order = main.querySelector("[data-catalog-sort]");
  if (order && document.activeElement !== order && [...order.options].some((item) => item.value === sort)) order.value = sort;
  const meta = main.querySelector("[data-catalog-meta]");
  if (meta) meta.textContent = catalogMeta();
  const filters = main.querySelector("[data-catalog-filters]");
  if (filters) {
    filters.replaceChildren();
    if (lens || group !== "todos") {
      const clear = el("button", "linkish", "Ver todos");
      clear.type = "button";
      clear.addEventListener("click", () => goCatalog({ lens: "", group: "todos", query }));
      filters.append(clear);
    }
  }
  fillBulk(main.querySelector(".admin-bulk"));
  fillCatalogList(main.querySelector(".admin-list"));
  const stamp = catalogStamp();
  if (stamp !== editorStamp) {
    editorStamp = stamp;
    const y = window.scrollY;
    fillEditor(main.querySelector(".admin-editor"));
    window.scrollTo(0, y);
  }
}

function fillBulk(host) {
  if (!host) return;
  host.replaceChildren();
  const visible = filtered();
  const mark = el("button", "btn btn-line", "Marcar estas");
  mark.type = "button";
  mark.addEventListener("click", () => {
    visible.forEach((product) => selected.add(product.id));
    refreshCatalog();
  });
  host.append(mark);
  if (!selected.size) return;
  host.append(el("strong", "", `${countLabel(selected.size)} selecionadas`));
  const publish = el("button", "btn btn-dark", "Publicar");
  publish.type = "button";
  publish.addEventListener("click", () => applyBulk({ published: true }, "Publicar"));
  const hide = el("button", "btn btn-line", "Tirar do site");
  hide.type = "button";
  hide.addEventListener("click", () => applyBulk({ published: false }, "Tirar do site"));
  const missing = el("button", "btn btn-line", "Sob encomenda");
  missing.type = "button";
  missing.addEventListener("click", () => applyBulk({ note: "Sob encomenda" }, "Marcar sob encomenda"));
  const back = el("button", "btn btn-line", "Tirar encomenda");
  back.type = "button";
  back.addEventListener("click", () => applyBulk({ note: "" }, "Tirar a encomenda de"));
  const collection = document.createElement("select");
  choices("group", BASE_GROUPS).forEach((name) => collection.append(new Option(name, name)));
  const applyGroup = el("button", "btn btn-line", "Mudar coleção");
  applyGroup.type = "button";
  applyGroup.addEventListener("click", () => applyBulk({ group: collection.value }, `Mover para ${collection.value}`));
  const clear = el("button", "linkish", "Limpar seleção");
  clear.type = "button";
  clear.addEventListener("click", () => {
    selected.clear();
    refreshCatalog();
  });
  host.append(publish, hide, missing, back, collection, applyGroup, clear);
}

async function applyBulk(patch, label) {
  const ids = [...selected];
  if (!ids.length) return;
  const noun = ids.length === 1 ? "armação" : "armações";
  if (!window.confirm(`${label} ${ids.length} ${noun}?`)) return;
  try {
    const data = await api("/api/admin/products/bulk", { method: "POST", body: JSON.stringify({ ids, patch }) });
    for (const product of data.products || []) {
      const index = products.findIndex((item) => item.id === product.id);
      if (index >= 0) products[index] = product;
      if (draft && draft.id === product.id) draft = clone(product);
    }
    const failed = data.errors || [];
    status = failed.length
      ? `${countLabel((data.products || []).length)} atualizadas. ${countLabel(failed.length)} ficaram de fora: ${failed[0].code || ""} ${failed[0].error}`.trim()
      : `${countLabel((data.products || []).length)} atualizadas.`;
    editorStamp = "";
    refreshCatalog();
  } catch (error) {
    status = error.message;
    editorStamp = "";
    refreshCatalog();
  }
}

async function createProduct() {
  try {
    const data = await api("/api/admin/products", { method: "POST", body: "{}" });
    products.unshift(data.product);
    draft = clone(data.product);
    status = "Armação nova, ainda fora do site.";
    editorStamp = "";
    writeHash(false);
    paint(paintedToken !== "catalogo");
  } catch (error) {
    status = error.message;
    refreshCatalog();
  }
}

function fillCatalogList(list) {
  const top = list.scrollTop;
  list.replaceChildren();
  const visible = filtered();
  if (!visible.length) list.append(el("p", "admin-empty", "Nenhuma armação com esse filtro."));
  visible.forEach((product) => {
    const button = el("div", "admin-item");
    button.tabIndex = 0;
    button.setAttribute("role", "button");
    button.setAttribute("aria-pressed", String(Boolean(draft && draft.id === product.id)));
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = selected.has(product.id);
    box.title = "Selecionar";
    box.addEventListener("click", (event) => event.stopPropagation());
    box.addEventListener("change", () => {
      if (box.checked) selected.add(product.id);
      else selected.delete(product.id);
      fillBulk(document.querySelector(".admin-bulk"));
    });
    const src = cover(product);
    if (src) {
      const img = document.createElement("img");
      img.src = photoUrl(src);
      img.alt = "Ampliar a foto do óculos";
      img.className = "admin-zoom";
      img.title = "Ampliar foto";
      img.addEventListener("click", (event) => {
        event.stopPropagation();
        const photos = productPhotos(product);
        openPhoto(photos, Math.max(0, photos.indexOf(src)));
      });
      button.append(box, img);
    } else button.append(box, el("div", "admin-ph"));
    const copy = el("div");
    const photoCount = productPhotos(product).length;
    copy.append(
      el("strong", "", product.title || product.name || product.line || product.code),
      el("span", "", `${[product.code, product.brand, product.group].filter(Boolean).join(" · ")}${photoCount > 1 ? ` · ${photoCount} fotos` : ""}`)
    );
    button.append(copy, itemBadges(product));
    button.addEventListener("click", (event) => {
      if (event.target.closest("input")) return;
      openProduct(product);
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Enter") openProduct(product);
    });
    list.append(button);
  });
  list.scrollTop = top;
}

function itemBadges(product) {
  const side = el("div", "admin-badges");
  side.append(el("span", "", Number(product.price) >= 1 ? brl(product.price) : "Sem preço"));
  if (outOfStock(product)) side.append(el("span", "admin-badge is-gap", "Sob encomenda"));
  side.append(el("span", inStore(product) ? "admin-badge" : "admin-badge is-off", inStore(product) ? "No site" : "Fora"));
  if (publishGaps(product).length || qualityGaps(product).length) side.append(el("span", "admin-badge is-weak", "Incompleta"));
  return side;
}

function openProduct(product) {
  if (draft && draft.id === product.id) return;
  draft = clone(product);
  draft.shape = normalizeShape(draft.shape);
  if (draft.image && !(draft.photos || []).includes(draft.image)) {
    draft.photos = [draft.image, ...(draft.photos || [])].filter(Boolean).slice(0, 12);
  }
  status = "";
  editorStamp = "";
  writeHash(false);
  refreshCatalog();
}

function fillEditor(host) {
  if (!host) return;
  host.replaceChildren();
  const back = el("button", "admin-back", "Voltar à lista");
  back.type = "button";
  back.addEventListener("click", () => {
    draft = null;
    status = "";
    editorStamp = "";
    writeHash(true);
    refreshCatalog();
  });
  host.append(back);
  if (!draft) {
    host.append(el("h2", "", "Escolha uma armação"), el("p", "admin-meta", "A lista reúne todos os modelos do catálogo."));
    return;
  }
  host.append(editorForm());
}

function field(label, node) {
  const wrap = el("div", "admin-field");
  wrap.append(el("label", "", label), node);
  return wrap;
}

function paintChecklist() {
  const host = document.querySelector(".admin-check");
  if (!host || !draft) return;
  host.replaceChildren();
  publishGaps(draft).forEach((label) => host.append(el("li", "", label)));
  publishGaps(draft).length || host.append(el("li", "is-ok", "Pronta para publicar"));
  qualityGaps(draft).forEach((label) => host.append(el("li", "is-quality", label)));
  const margin = document.querySelector("[data-margin]");
  if (margin) margin.textContent = marginText(draft);
}

function choiceField(label, key, values, onPick) {
  const wrap = el("div", "admin-field admin-choice");
  wrap.append(el("label", "", label));
  const select = document.createElement("select");
  const current = clean(draft[key]);
  const options = [...new Set(values.filter(Boolean))];
  select.append(new Option("Escolher", ""));
  options.forEach((name) => select.append(new Option(name, name)));
  select.append(new Option("Outra…", "__nova__"));
  const custom = document.createElement("input");
  custom.maxLength = 40;
  custom.placeholder = `Nova ${label.toLowerCase()}`;
  const known = options.includes(current);
  if (current && !known) {
    select.value = "__nova__";
    custom.value = current;
  } else {
    custom.hidden = true;
    select.value = known ? current : "";
  }
  select.addEventListener("change", () => {
    custom.hidden = select.value !== "__nova__";
    const previous = draft[key];
    draft[key] = select.value === "__nova__" ? custom.value : select.value;
    if (onPick) onPick(previous, draft[key]);
    if (!custom.hidden) custom.focus();
    paintChecklist();
  });
  custom.addEventListener("input", () => {
    const previous = draft[key];
    draft[key] = custom.value;
    if (onPick) onPick(previous, draft[key]);
    paintChecklist();
  });
  wrap.append(select, custom);
  return wrap;
}

function textField(label, key, max, onType) {
  const input = document.createElement("input");
  input.maxLength = max;
  input.value = draft[key] || "";
  input.addEventListener("input", () => {
    draft[key] = input.value;
    if (onType) onType();
  });
  return field(label, input);
}

function fixedField(label, key, values) {
  const wrap = el("div", "admin-field");
  wrap.append(el("label", "", label));
  const select = document.createElement("select");
  const current = clean(draft[key]);
  const options = values.slice();
  if (current && !options.includes(current)) options.push(current);
  select.append(new Option("Escolher", ""));
  options.forEach((name) => select.append(new Option(name, name)));
  select.value = options.includes(current) ? current : "";
  select.addEventListener("change", () => {
    draft[key] = select.value;
    paintChecklist();
  });
  wrap.append(select);
  return wrap;
}

function followCollection(previous, next) {
  const group = clean(next);
  if (!group) return;
  const line = clean(draft.line);
  if (!line || /^a classificar$/i.test(line) || line === clean(previous)) {
    draft.line = group;
    const input = document.querySelector("[data-model]");
    if (input && document.activeElement !== input) input.value = draft.line;
  }
}

function editorForm() {
  const form = document.createElement("form");
  const summary = [draft.code, draft.brand, draft.group, draft.category].filter(Boolean).join(" · ");
  form.append(
    el("h2", "", draft.title || draft.name || draft.line || draft.code),
    el("p", "admin-meta", summary)
  );
  const checks = el("ul", "admin-check");
  form.append(checks);
  form.append(galleryField());
  const identity = el("div", "admin-grid");
  const model = textField("Modelo", "line", 40);
  const modelInput = model.querySelector("input");
  modelInput.dataset.model = "true";
  modelInput.placeholder = "Nome do modelo, se tiver";
  identity.append(
    textField("Código", "code", 21, paintChecklist),
    fixedField("Público", "age", AGES),
    fixedField("Gênero", "audience", GENDERS),
    choiceField("Marca", "brand", BRANDS),
    choiceField("Coleção", "group", choices("group", BASE_GROUPS), followCollection),
    choiceField("Tipo", "category", choices("category", BASE_CATEGORIES)),
    choiceField("Material", "material", MATERIALS),
    model
  );
  form.append(identity, el("p", "admin-meta", "A coleção entra na vitrine, no lugar da linha. A marca fica nesta ficha. O modelo é o nome no site quando o título está vazio."));
  const publish = document.createElement("input");
  publish.type = "checkbox";
  publish.checked = draft.published !== false;
  publish.addEventListener("change", () => {
    draft.published = publish.checked;
    const price = form.querySelector("[data-price]");
    if (price) price.required = publish.checked;
    paintChecklist();
    fillCatalogList(document.querySelector(".admin-list"));
  });
  const publishRow = el("label", "admin-publish");
  publishRow.append(publish, document.createTextNode("Aparece no site"));
  form.append(publishRow, el("p", "admin-meta", "É o site lukfor.me. A loja física não entra nesta caixa."));
  form.append(stockField());
  const title = document.createElement("input");
  title.value = draft.title || "";
  title.maxLength = 80;
  title.addEventListener("input", () => { draft.title = title.value; paintChecklist(); });
  const subtitle = document.createElement("input");
  subtitle.value = draft.subtitle || "";
  subtitle.maxLength = 120;
  subtitle.addEventListener("input", () => { draft.subtitle = subtitle.value; });
  const description = document.createElement("textarea");
  description.rows = 4;
  description.maxLength = 800;
  description.value = draft.description || "";
  description.addEventListener("input", () => { draft.description = description.value; paintChecklist(); });
  form.append(field("Título", title), field("Subtítulo", subtitle), field("Descrição", description));
  const measures = el("div", "admin-grid");
  measures.append(measure("Horizontal", "horizontal"), measure("Ponte", "bridge"), measure("Haste", "temple"), priceField());
  form.append(measures, el("p", "admin-meta", "Medidas em milímetros. Ponte, haste e horizontal aparecem na ficha do site."));
  form.append(el("p", "admin-meta", "Título, medidas e descrição não travam a publicação. Deixam a ficha melhor."));
  form.append(el("h2", "", "Ficha interna"), el("p", "admin-meta", "Custo e características ficam no admin. O site não mostra."));
  const internal = el("div", "admin-grid");
  internal.append(costField(), choiceField("Formato", "shape", SHAPES));
  const internalMore = el("div", "admin-grid");
  internalMore.append(textField("Fornecedor", "supplier", 40), textField("Tamanho", "fit", 8), textField("Detalhe", "detail", 80), textField("Pedir", "reorder", 20));
  form.append(internal, internalMore, el("h2", "", "Cores"), el("p", "admin-meta", "Cada cor tem até 4 fotos. A primeira é a capa dessa cor. A lista abre com a capa da primeira cor no site. Em outra cor, use Abrir a lista para ela passar a ser essa capa. Na loja vende na hora. Só no site aparece como encomenda. Fora do site some da vitrine."));
  const colors = el("div", "admin-colors");
  (draft.variants || []).forEach((variant, index) => colors.append(colorRow(variant, index)));
  form.append(colors);
  const add = el("button", "linkish", "Adicionar cor");
  add.type = "button";
  add.addEventListener("click", () => {
    draft.variants.push({ name: `C${draft.variants.length + 1}`, image: "", photos: [], color: "#8a6844", visible: false, availability: "loja" });
    editorStamp = "";
    refreshCatalog();
  });
  form.append(add);
  const actions = el("div", "admin-actions");
  const save = el("button", "btn btn-dark", "Salvar");
  save.type = "submit";
  const viewLink = el("a", "btn btn-line", "Ver no site");
  viewLink.href = storeHref(draft);
  viewLink.target = "_blank";
  const copy = el("button", "btn btn-line", "Duplicar");
  copy.type = "button";
  copy.addEventListener("click", duplicateProduct);
  const removeButton = el("button", "linkish admin-delete", "Excluir");
  removeButton.type = "button";
  removeButton.addEventListener("click", removeProduct);
  const note = el("p", `admin-status${statusLooksBad(status) ? " is-bad" : ""}`, status);
  actions.append(save, viewLink, copy, removeButton, note);
  form.append(actions);
  form.noValidate = true;
  form.addEventListener("submit", saveProduct);
  paintChecklist();
  return form;
}

function stockField() {
  const row = el("div", "admin-field");
  const missing = document.createElement("input");
  missing.type = "checkbox";
  missing.checked = Boolean(clean(draft.note));
  const note = document.createElement("input");
  note.value = draft.note || "";
  note.maxLength = 80;
  note.placeholder = "Sob encomenda";
  note.disabled = !missing.checked;
  const label = el("label", "admin-publish");
  label.append(missing, document.createTextNode("Sob encomenda"));
  missing.addEventListener("change", () => {
    if (missing.checked) {
      draft.note = clean(note.value) || "Sob encomenda";
      note.value = draft.note;
      note.disabled = false;
      note.focus();
    } else {
      draft.note = "";
      note.disabled = true;
    }
    fillCatalogList(document.querySelector(".admin-list"));
  });
  note.addEventListener("input", () => { draft.note = note.value; });
  row.append(el("label", "", "Aviso no site"), label, note, el("p", "admin-meta", "Marque quando não tem na loja física. O modelo continua no site e a pessoa escolhe receber em casa ou retirar na loja."));
  return row;
}

function openingVariant() {
  const list = draft.variants || [];
  return list.find((variant) => variant.visible !== false) || list[0] || null;
}

function colorHasOwnGallery(variant) {
  if (!variant) return false;
  const own = colorShots(variant);
  if (own.length < 2) return false;
  const shared = (Array.isArray(draft.photos) ? draft.photos : []).filter(Boolean);
  const outside = shared.filter((src) => !own.includes(src));
  return outside.length === 0 || own.length > shared.length;
}

function alignCover() {
  const variant = openingVariant();
  if (!variant || variant.visible === false) return;
  const shared = (Array.isArray(draft.photos) ? draft.photos : []).filter(Boolean);
  if (!colorHasOwnGallery(variant) && shared.length > 1) return;
  const image = colorShots(variant)[0];
  if (image) draft.image = image;
}

function openWithColor(index) {
  const list = draft.variants || [];
  if (!list[index]) return;
  const [item] = list.splice(index, 1);
  item.visible = true;
  list.unshift(item);
  alignCover();
  status = `${clean(item.name) || "Esta cor"} abre a lista. Salve para guardar.`;
  editorStamp = "";
  refreshCatalog();
}

function reorderColorPhoto(variant, index, delta) {
  const photos = colorShots(variant).slice();
  const next = index + delta;
  if (next < 0 || next >= photos.length) return;
  const [item] = photos.splice(index, 1);
  photos.splice(next, 0, item);
  variant.photos = photos;
  variant.image = photos[0] || "";
  alignCover();
  status = "Ordem das fotos alterada. Salve para guardar.";
  editorStamp = "";
  refreshCatalog();
}

function galleryField() {
  const variant = openingVariant();
  if (colorHasOwnGallery(variant)) return colorGalleryField(variant);
  return sharedGalleryField(variant);
}

function colorGalleryField(variant) {
  const wrap = el("div", "admin-field");
  const name = clean(variant.name) || "esta cor";
  wrap.append(el("label", "", `Fotos · ${name}`));
  const photos = colorShots(variant);
  const row = el("div", "admin-angles");
  photos.forEach((src, index) => {
    const card = el("div");
    const button = el("button", `admin-thumb${index === 0 ? " is-cover" : ""}`);
    button.type = "button";
    button.title = "Ampliar foto";
    const img = document.createElement("img");
    img.src = photoUrl(src);
    img.alt = `Foto ${index + 1} de ${name}`;
    button.append(img);
    button.addEventListener("click", () => openPhoto(colorShots(variant), index));
    const tools = el("div", "admin-photo-tools");
    const coverButton = el("button", "linkish", index === 0 ? "Capa" : "Tornar capa");
    coverButton.type = "button";
    coverButton.disabled = index === 0;
    coverButton.title = "Foto que abre a lista e a ficha";
    coverButton.addEventListener("click", () => reorderColorPhoto(variant, index, -index));
    const earlier = el("button", "linkish", "←");
    earlier.type = "button";
    earlier.disabled = index === 0;
    earlier.title = "Mover esta foto para antes";
    earlier.setAttribute("aria-label", "Mover para antes");
    earlier.addEventListener("click", () => reorderColorPhoto(variant, index, -1));
    const later = el("button", "linkish", "→");
    later.type = "button";
    later.disabled = index === photos.length - 1;
    later.title = "Mover esta foto para depois";
    later.setAttribute("aria-label", "Mover para depois");
    later.addEventListener("click", () => reorderColorPhoto(variant, index, 1));
    const remove = el("button", "linkish", "Tirar");
    remove.type = "button";
    remove.addEventListener("click", () => {
      putColorPhoto(variant, index, "");
      status = "Foto retirada. Salve para guardar.";
      editorStamp = "";
      refreshCatalog();
    });
    tools.append(coverButton, earlier, later, remove);
    card.append(button, tools);
    row.append(card);
  });
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "image/*";
  file.addEventListener("change", () => uploadInto(file, (image) => {
    const shots = colorShots(variant);
    if (shots.includes(image)) return;
    if (shots.length >= 4) {
      status = "Essa cor já tem 4 fotos. Tire uma para enviar outra.";
    } else {
      putColorPhoto(variant, shots.length, image);
      status = "Foto enviada. Salve para guardar.";
    }
    editorStamp = "";
    refreshCatalog();
  }));
  const others = (draft.variants || []).filter((item) => item !== variant && item.visible !== false).length;
  let note = `Estas são as fotos de ${name}, a cor que abre a lista. A capa é a primeira e aparece na vitrine. Na ficha entram todas.`;
  if (others) note += " Se a pessoa escolhe outra cor, a vitrine e a ficha passam a mostrar as fotos dessa cor.";
  wrap.append(row, file, el("p", "admin-meta", note));
  return wrap;
}

function sharedGalleryField(variant) {
  const wrap = el("div", "admin-field");
  wrap.append(el("label", "", "Fotos"));
  const photos = (Array.isArray(draft.photos) ? draft.photos : []).filter(Boolean).slice(0, 12);
  draft.photos = photos;
  const row = el("div", "admin-angles");
  photos.forEach((src, index) => {
    const card = el("div");
    const button = el("button", `admin-thumb${src === draft.image ? " is-cover" : ""}`);
    button.type = "button";
    button.title = "Ampliar foto";
    const img = document.createElement("img");
    img.src = photoUrl(src);
    img.alt = "Ampliar a foto do óculos";
    button.append(img);
    button.addEventListener("click", () => openPhoto(photos, index));
    const tools = el("div", "admin-photo-tools");
    const coverButton = el("button", "linkish", src === draft.image ? "Principal" : "Tornar principal");
    coverButton.type = "button";
    coverButton.disabled = src === draft.image;
    coverButton.title = "Foto que abre a ficha no site";
    coverButton.addEventListener("click", () => setCover(src));
    const earlier = el("button", "linkish", "←");
    earlier.type = "button";
    earlier.disabled = index === 0;
    earlier.title = "Mover esta foto para antes";
    earlier.setAttribute("aria-label", "Mover para antes");
    earlier.addEventListener("click", () => movePhoto(index, -1));
    const later = el("button", "linkish", "→");
    later.type = "button";
    later.disabled = index === photos.length - 1;
    later.title = "Mover esta foto para depois";
    later.setAttribute("aria-label", "Mover para depois");
    later.addEventListener("click", () => movePhoto(index, 1));
    const remove = el("button", "linkish", "Tirar");
    remove.type = "button";
    remove.addEventListener("click", () => removePhoto(src));
    tools.append(coverButton, earlier, later, remove);
    card.append(button, tools);
    row.append(card);
  });
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "image/*";
  file.addEventListener("change", () => uploadInto(file, (image) => {
    if (!draft.photos.includes(image) && draft.photos.length < 12) draft.photos.push(image);
    if (!draft.image) draft.image = image;
    status = "Foto enviada. Salve para publicar.";
    editorStamp = "";
    refreshCatalog();
  }));
  const name = variant && clean(variant.name);
  const several = (draft.variants || []).length > 1;
  let note = "Clique na foto para ampliar. Até 12 fotos. Principal é a foto de capa do site. As setas mudam a ordem. Tirar apaga a foto.";
  if (several && name) note += ` A lista abre com a capa de ${name}, a primeira cor marcada No site. Outra cor entra quando a pessoa escolhe essa cor, ou quando você marca Abrir a lista nela.`;
  wrap.append(row, file, el("p", "admin-meta", note));
  return wrap;
}

function setCover(src) {
  draft.image = src;
  if (draft.variants && draft.variants.length === 1) draft.variants[0].image = src;
  status = "Foto principal trocada. Salve para guardar.";
  editorStamp = "";
  refreshCatalog();
}

let photoView = null;

function openPhoto(photos, index) {
  const list = (photos || []).filter(Boolean);
  if (!list.length) return;
  const view = ensurePhotoView();
  view.photos = list;
  view.index = Math.min(Math.max(index || 0, 0), list.length - 1);
  paintPhoto();
  view.dialog.hidden = false;
  view.close.focus();
}

function closePhoto() {
  if (!photoView || photoView.dialog.hidden) return;
  photoView.dialog.hidden = true;
}

function stepPhoto(delta) {
  if (!photoView || photoView.dialog.hidden || photoView.photos.length < 2) return;
  const count = photoView.photos.length;
  photoView.index = (photoView.index + delta + count) % count;
  paintPhoto();
}

function paintPhoto() {
  const view = photoView;
  const many = view.photos.length > 1;
  view.img.src = photoUrl(view.photos[view.index]);
  view.prev.hidden = !many;
  view.next.hidden = !many;
  view.caption.hidden = !many;
  view.caption.textContent = many ? `${view.index + 1} de ${view.photos.length}` : "";
}

function ensurePhotoView() {
  if (photoView) return photoView;
  const dialog = el("div", "admin-viewer");
  dialog.hidden = true;
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", "Foto ampliada");
  const frame = el("div", "admin-viewer-frame");
  const img = document.createElement("img");
  img.alt = "Foto do óculos";
  const close = el("button", "admin-viewer-close", "Fechar");
  close.type = "button";
  const prev = el("button", "admin-viewer-nav is-prev", "Anterior");
  prev.type = "button";
  const next = el("button", "admin-viewer-nav is-next", "Próxima");
  next.type = "button";
  const caption = el("p", "admin-viewer-caption");
  frame.append(img);
  dialog.append(close, prev, frame, next, caption);
  close.addEventListener("click", closePhoto);
  prev.addEventListener("click", () => stepPhoto(-1));
  next.addEventListener("click", () => stepPhoto(1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closePhoto();
  });
  document.addEventListener("keydown", (event) => {
    if (!photoView || photoView.dialog.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closePhoto();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepPhoto(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepPhoto(1);
    }
  });
  document.body.append(dialog);
  photoView = { dialog, img, close, prev, next, caption, photos: [], index: 0 };
  return photoView;
}

function movePhoto(index, delta) {
  const next = index + delta;
  if (!draft.photos || next < 0 || next >= draft.photos.length) return;
  const [item] = draft.photos.splice(index, 1);
  draft.photos.splice(next, 0, item);
  status = "Ordem das fotos alterada. Salve para guardar.";
  editorStamp = "";
  refreshCatalog();
}

function removePhoto(src) {
  draft.photos = (draft.photos || []).filter((item) => item !== src);
  if (draft.image === src) draft.image = draft.photos[0] || "";
  status = "Foto retirada. Salve para guardar.";
  editorStamp = "";
  refreshCatalog();
}

function measure(label, key) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.max = "200";
  input.inputMode = "numeric";
  input.value = draft[key] || "";
  input.addEventListener("input", () => {
    draft[key] = input.value;
    paintChecklist();
  });
  return field(label, input);
}

function priceField() {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.step = "0.01";
  input.dataset.price = "true";
  input.required = draft.published !== false;
  input.value = draft.price ? draft.price : "";
  input.placeholder = "Preencha para publicar";
  input.addEventListener("input", () => {
    draft.price = Number(input.value);
    paintChecklist();
  });
  const wrap = field("Preço", input);
  wrap.classList.add("span-2");
  wrap.append(el("p", "admin-meta"));
  wrap.lastChild.dataset.margin = "true";
  return wrap;
}

function costField() {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "0.01";
  input.placeholder = "Só no admin";
  input.value = draft.cost != null && draft.cost !== "" ? draft.cost : "";
  input.addEventListener("input", () => {
    draft.cost = input.value === "" ? null : Number(input.value);
    paintChecklist();
  });
  return field("Custo", input);
}

function colorShots(variant) {
  if (!Array.isArray(variant.photos)) variant.photos = [];
  if (variant.image && !variant.photos.includes(variant.image)) variant.photos.unshift(variant.image);
  variant.photos = variant.photos.filter(Boolean).slice(0, 4);
  variant.image = variant.photos[0] || "";
  return variant.photos;
}

function putColorPhoto(variant, index, image) {
  const slots = [0, 1, 2, 3].map((slot) => colorShots(variant)[slot] || "");
  slots[index] = image;
  variant.photos = slots.filter(Boolean).slice(0, 4);
  variant.image = variant.photos[0] || "";
  if (!draft.image && variant.image) draft.image = variant.image;
  if (variant === openingVariant()) alignCover();
}

function colorPlace(variant) {
  if (variant.visible === false) return "fora";
  return variant.availability === "encomenda" ? "encomenda" : "loja";
}

function colorRow(variant, index) {
  const row = el("div", "admin-color");
  const place = document.createElement("select");
  place.append(new Option("Na loja", "loja"), new Option("Só no site", "encomenda"), new Option("Fora do site", "fora"));
  place.value = colorPlace(variant);
  place.title = "Na loja vende na hora. Só no site aparece como encomenda. Fora do site some da vitrine.";
  place.addEventListener("change", () => {
    const wasLead = variant === openingVariant();
    variant.visible = place.value !== "fora";
    variant.availability = place.value === "encomenda" ? "encomenda" : "loja";
    alignCover();
    if (wasLead || variant === openingVariant()) {
      status = place.value === "fora"
        ? "Cor fora do site. A lista abre com a próxima cor. Salve para guardar."
        : `${clean(variant.name) || "Esta cor"} entra no site. Salve para guardar.`;
      editorStamp = "";
      refreshCatalog();
      return;
    }
    paintChecklist();
  });
  const flag = el("label", "admin-color-flag");
  flag.append(place);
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
  const remove = el("button", "linkish", "Tirar cor");
  remove.type = "button";
  remove.addEventListener("click", () => {
    draft.variants.splice(index, 1);
    alignCover();
    editorStamp = "";
    refreshCatalog();
  });
  row.append(flag, name, label, color, remove);
  if ((draft.variants || []).length > 1) {
    if (variant.visible !== false && variant === openingVariant()) row.append(el("span", "admin-badge", "Abre a lista"));
    else {
      const lead = el("button", "linkish", "Abrir a lista");
      lead.type = "button";
      lead.title = "Esta cor passa a ser a primeira. A capa dela abre a lista do site.";
      lead.addEventListener("click", () => {
        if (!colorShots(variant)[0]) {
          status = "Envie a capa dessa cor antes de ela abrir a lista.";
          editorStamp = "";
          refreshCatalog();
          return;
        }
        openWithColor(index);
      });
      row.append(lead);
    }
  }
  const shots = el("div", "admin-color-shots");
  const current = colorShots(variant);
  for (let slot = 0; slot < 4; slot += 1) {
    const card = el("div", "admin-shot");
    const src = current[slot] || "";
    card.append(el("span", "", slot === 0 ? "Foto 1 · capa" : `Foto ${slot + 1}`));
    if (src) {
      const img = document.createElement("img");
      img.src = photoUrl(src);
      img.alt = `Foto ${slot + 1} da cor ${variant.name || ""}`;
      img.addEventListener("click", () => openPhoto(colorShots(variant), slot));
      card.append(img);
    } else {
      card.append(el("span", "admin-shot-empty", "Vazia"));
    }
    const file = document.createElement("input");
    file.type = "file";
    file.accept = "image/*";
    file.hidden = true;
    const pick = el("button", "linkish", src ? "Trocar" : "Enviar foto");
    pick.type = "button";
    pick.addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const chosen = file.files && file.files[0];
      if (chosen) previewShot(card, chosen);
      uploadInto(file, (image) => {
        putColorPhoto(variant, slot, image);
        status = "Foto da cor enviada. Salve para guardar.";
        editorStamp = "";
        refreshCatalog();
      });
    });
    card.append(file, pick);
    if (src) {
      const clear = el("button", "linkish", "Tirar");
      clear.type = "button";
      clear.addEventListener("click", () => {
        putColorPhoto(variant, slot, "");
        if (draft.image === src) draft.image = variant.image || "";
        status = "Foto da cor retirada. Salve para guardar.";
        editorStamp = "";
        refreshCatalog();
      });
      card.append(clear);
    }
    shots.append(card);
  }
  row.append(shots);
  return row;
}

function photoUrl(src) {
  const value = String(src || "");
  if (!value || /^(data:|blob:|https?:|\/)/i.test(value)) return value;
  return `/${value}`;
}

function statusLooksBad(text) {
  return Boolean(text) && !/^(Salvo|Salvando|Enviando|Foto |Ordem das|Cópia|Excluíd|Armação nova|\d)/.test(text);
}

function paintAdminStatus() {
  const statusNode = document.querySelector(".admin-editor .admin-status");
  if (!statusNode) return;
  statusNode.textContent = status;
  statusNode.classList.toggle("is-bad", statusLooksBad(status));
}

function previewShot(card, file) {
  const empty = card.querySelector(".admin-shot-empty");
  if (empty) empty.remove();
  let img = card.querySelector("img");
  if (!img) {
    img = document.createElement("img");
    img.alt = "Foto escolhida";
    card.insertBefore(img, card.querySelector("input"));
  }
  img.src = URL.createObjectURL(file);
}

function readBlob(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Não consegui ler essa foto."));
    reader.readAsDataURL(blob);
  });
}

function decodePhotoElement(file) {
  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ source: image, close: () => URL.revokeObjectURL(url) });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não consegui abrir essa foto. Se for do iPhone, envie em JPG."));
    };
    image.src = url;
  });
}

function decodePhoto(file) {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file)
      .then((bitmap) => ({ source: bitmap, close: () => bitmap.close && bitmap.close() }))
      .catch(() => decodePhotoElement(file));
  }
  return decodePhotoElement(file);
}

async function preparePhoto(file) {
  if (!file) throw new Error("Escolha uma foto.");
  if (!file.size) throw new Error("Não consegui ler essa foto. Escolha de novo.");
  if (file.size > 25 * 1024 * 1024) throw new Error("Essa foto passa de 25 MB. Escolha outra menor.");
  const decoded = await decodePhoto(file);
  try {
    const sourceWidth = decoded.source.width || decoded.source.naturalWidth;
    const sourceHeight = decoded.source.height || decoded.source.naturalHeight;
    if (!sourceWidth || !sourceHeight) throw new Error("Não consegui abrir essa foto. Se for do iPhone, envie em JPG.");
    const scale = Math.min(1, 1600 / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(decoded.source, 0, 0, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || !blob.size) throw new Error("Não consegui preparar essa foto.");
    const data = await readBlob(blob);
    const base = String(file.name || "foto").replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "foto";
    return { name: `${base}.jpg`, mime: "image/jpeg", data };
  } finally {
    decoded.close();
  }
}

function waitPhotos() {
  const start = Date.now();
  return new Promise((resolve) => {
    const tick = () => {
      if (!photoJobs || Date.now() - start > 45000) resolve();
      else setTimeout(tick, 150);
    };
    tick();
  });
}

function uploadInto(input, done) {
  const file = input.files && input.files[0];
  if (input) input.value = "";
  if (!file || !draft) return;
  photoJobs += 1;
  status = "Enviando a foto…";
  paintAdminStatus();
  preparePhoto(file)
    .then((prepared) => api("/api/admin/upload", {
      method: "POST",
      body: JSON.stringify({ code: draft.code, name: prepared.name, mime: prepared.mime, data: prepared.data })
    }))
    .then((data) => {
      if (!data.image) throw new Error("A foto não voltou do servidor.");
      done(data.image);
    })
    .catch((error) => {
      status = error.message || "Não consegui enviar a foto.";
      editorStamp = "";
      refreshCatalog();
    })
    .finally(() => {
      photoJobs = Math.max(0, photoJobs - 1);
    });
}

async function saveProduct(event) {
  event.preventDefault();
  const save = event.submitter;
  if (save) save.disabled = true;
  if (photoJobs) {
    status = "Enviando a foto…";
    paintAdminStatus();
    await waitPhotos();
  }
  if (photoJobs) {
    status = "A foto ainda está indo. Espere ela aparecer e salve de novo.";
    editorStamp = "";
    refreshCatalog();
    return;
  }
  status = "Salvando…";
  paintAdminStatus();
  alignCover();
  try {
    const data = await api(`/api/admin/products/${encodeURIComponent(draft.id)}`, { method: "PUT", body: JSON.stringify(draft) });
    const index = products.findIndex((item) => item.id === data.product.id);
    if (index >= 0) products[index] = data.product;
    draft = clone(data.product);
    status = "Salvo no site e no Google Shopping.";
  } catch (error) {
    status = error.message;
  }
  editorStamp = "";
  refreshCatalog();
  const saved = document.querySelector(".admin-editor .admin-status");
  if (saved) saved.scrollIntoView({ block: "nearest" });
}

async function duplicateProduct() {
  if (!draft) return;
  try {
    const data = await api(`/api/admin/products/${encodeURIComponent(draft.id)}/duplicate`, { method: "POST", body: "{}" });
    products.unshift(data.product);
    draft = clone(data.product);
    status = "Cópia fora do site, com código novo.";
    editorStamp = "";
    writeHash(false);
    refreshCatalog();
  } catch (error) {
    status = error.message;
    editorStamp = "";
    refreshCatalog();
  }
}

async function removeProduct() {
  if (!draft) return;
  const label = draft.title && draft.title !== "Sem nome" ? `${draft.title} (${draft.code})` : draft.code;
  if (!window.confirm(`Excluir ${label}? A armação sai do admin e do site.`)) return;
  try {
    const data = await api(`/api/admin/products/${encodeURIComponent(draft.id)}`, { method: "DELETE" });
    const gone = new Set(data.ids && data.ids.length ? data.ids : [draft.id]);
    gone.forEach((id) => selected.delete(id));
    products = products.filter((item) => !gone.has(item.id));
    draft = null;
    status = "Excluída do admin e do site.";
    editorStamp = "";
    writeHash(true);
  } catch (error) {
    status = error.message;
  }
  refreshCatalog();
}

function financeKeep(date) {
  const stamp = String(date || "").slice(0, 10);
  if (!financeMonth || financeMonth === "tudo") return true;
  if (financeMonth === "hoje") return stamp === todayStamp();
  if (financeMonth === "semana") {
    const [start, end] = weekBounds(todayStamp());
    return stamp >= start && stamp <= end;
  }
  return stamp.slice(0, 7) === financeMonth;
}

function financeRows() {
  const book = finance || { sales: [], purchases: [], statement: [], stock: [], tasks: [], months: ["tudo", "hoje", "semana"] };
  return {
    sales: book.sales.filter((item) => financeKeep(item.date)),
    payments: book.purchases.filter((item) => item.source !== "item" && financeKeep(item.date)),
    items: book.purchases.filter((item) => item.source === "item"),
    statement: book.statement.filter((item) => financeKeep(item.date)),
    stock: book.stock,
    tasks: book.tasks,
    months: book.months || ["tudo"]
  };
}

function financeMatch(record) {
  const q = financeQuery.trim().toLowerCase();
  if (!q) return true;
  const money = [record.gross, record.received, record.total, record.amount, record.fee].filter((value) => value != null).map((value) => String(value));
  return `${JSON.stringify(record)} ${money.join(" ")}`.toLowerCase().includes(q);
}

function lensKeep(record, book) {
  if (!financeLens) return true;
  if (book === "vendas" && financeLens === "a-receber") return record.status === "a-pagar";
  if (book === "compras" && ["imposto", "fixo", "outro"].includes(financeLens)) return spendKind(record) === financeLens;
  if (book === "extrato" && financeLens === "entrada") return record.direction === "Entrada";
  if (book === "extrato" && financeLens === "saida") return record.direction !== "Entrada";
  if (book === "pendencias" && financeLens === "aberto") return !record.done;
  if (book === "itens" && financeLens === "conferido") return record.checked;
  if (book === "itens" && financeLens === "aberto") return !record.checked;
  return true;
}

function narrow(records, book) {
  return records.filter((record) => lensKeep(record, book) && financeMatch(record));
}

function renderFinance(main) {
  if (!finance) {
    main.append(el("p", "", "Não consegui abrir o financeiro."));
    const retry = el("button", "btn btn-line", "Tentar de novo");
    retry.type = "button";
    retry.addEventListener("click", () => openPanel());
    main.append(retry);
    return;
  }
  main.append(financeTools(), el("div", "admin-card-host"), financeLayout());
  refreshFinance();
}

function financeTools() {
  const rows = financeRows();
  const tools = el("div", "admin-tools");
  const month = document.createElement("select");
  month.dataset.financeMonth = "true";
  const periods = [...new Set(["tudo", "hoje", "semana", ...(rows.months || [])])];
  periods.forEach((value) => month.append(new Option(monthLabel(value), value)));
  if (!periods.includes(financeMonth)) financeMonth = "tudo";
  month.value = financeMonth;
  month.addEventListener("change", () => {
    financeMonth = month.value;
    writeHash(true);
    refreshFinance();
  });
  const books = el("div", "admin-books");
  [
    ["geral", "Geral"],
    ["vendas", "Vendas"],
    ["compras", "Compras"],
    ["itens", "Itens"],
    ["extrato", "Extrato"],
    ["estoque", "Estoque"],
    ["pendencias", "Pendências"],
    ["clientes", "Clientes"]
  ].forEach(([key, label]) => {
    const button = el("button", "", label);
    button.type = "button";
    button.dataset.book = key;
    button.setAttribute("aria-pressed", String(financeBook === key));
    button.addEventListener("click", () => openFinanceBook(key, ""));
    books.append(button);
  });
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Buscar nome, referência ou valor";
  search.value = financeQuery;
  search.dataset.financeSearch = "true";
  search.addEventListener("input", () => {
    const start = search.selectionStart;
    const end = search.selectionEnd;
    financeQuery = search.value;
    writeHash(true);
    refreshFinance();
    if (document.activeElement === search) search.setSelectionRange(start, end);
  });
  const download = el("button", "btn btn-line", "Exportar Excel");
  download.type = "button";
  download.addEventListener("click", exportFinance);
  tools.append(month, books, search, download);
  return tools;
}

function openFinanceBook(book, nextLens) {
  const same = view === "financeiro" && financeBook === book;
  view = "financeiro";
  financeBook = book;
  financeLens = nextLens || "";
  if (!same) financeQuery = "";
  financeDraft = null;
  customerKey = "";
  financeStatus = "";
  writeHash(false);
  paint(false);
}

function financeLayout() {
  const split = el("div", "admin-split");
  const primary = el("div", "admin-primary");
  primary.append(el("section", "admin-section"));
  primary.firstChild.dataset.financeSection = "true";
  split.append(primary, el("aside", "admin-drawer"));
  return split;
}

function refreshFinance() {
  const main = root.querySelector(".admin-main");
  if (!main || !main.querySelector("[data-finance-section]")) {
    paint(true);
    return;
  }
  main.querySelectorAll(".admin-books button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.book === financeBook));
  });
  const month = main.querySelector("[data-finance-month]");
  if (month && document.activeElement !== month && [...month.options].some((item) => item.value === financeMonth)) month.value = financeMonth;
  const search = main.querySelector("[data-finance-search]");
  if (search && document.activeElement !== search) search.value = financeQuery;
  const cards = main.querySelector(".admin-card-host");
  if (cards) {
    cards.replaceChildren();
    const row = financeBook === "geral" ? null : bookCards(narrowRows());
    if (row) cards.append(row);
  }
  fillFinanceSection(main.querySelector("[data-finance-section]"));
  syncFinanceDrawer();
}

function narrowRows() {
  const rows = financeRows();
  return {
    sales: narrow(rows.sales, "vendas"),
    payments: narrow(rows.payments, "compras"),
    items: narrow(rows.items, "itens"),
    statement: narrow(rows.statement, "extrato"),
    stock: narrow(rows.stock, "estoque"),
    tasks: narrow(rows.tasks, "pendencias"),
    customers: customers().filter((item) => financeMatch(item))
  };
}

function bookCards(rows) {
  const cards = financeBook === "vendas" ? [
    [countLabel(rows.sales.length), "Vendas", ""],
    [brl(sumBy(rows.sales, (item) => item.gross)), "Vendido", ""],
    [brl(sumBy(rows.sales, (item) => item.received)), "Recebido", ""],
    [brl(sumBy(rows.sales.filter((item) => item.status === "a-pagar"), (item) => item.gross)), "A receber", "a-receber"],
    [brl(sumBy(rows.sales, (item) => item.fee)), "Taxa", ""]
  ] : financeBook === "compras" ? [
    [countLabel(rows.payments.length), "Compras", ""],
    [brl(sumBy(rows.payments, (item) => item.total)), "Pago", ""],
    [brl(sumBy(rows.payments.filter((item) => spendKind(item) === "imposto"), (item) => item.total)), "Impostos", "imposto"],
    [brl(sumBy(rows.payments.filter((item) => spendKind(item) === "fixo"), (item) => item.total)), "Custos fixos", "fixo"],
    [brl(sumBy(rows.payments.filter((item) => spendKind(item) === "outro"), (item) => item.total)), "Demais", "outro"]
  ] : financeBook === "itens" ? [
    [countLabel(rows.items.length), "Itens", ""],
    [brl(sumBy(rows.items, (item) => item.total)), "Total", ""],
    [countLabel(sumBy(rows.items, (item) => item.quantity)), "Unidades", ""],
    [countLabel(rows.items.filter((item) => item.checked).length), "Conferidos", "conferido"],
    [countLabel(rows.items.filter((item) => !item.checked).length), "Sem conferir", "aberto"]
  ] : financeBook === "extrato" ? [
    [brl(sumBy(rows.statement.filter((item) => item.direction === "Entrada"), (item) => item.amount)), "Entradas", "entrada"],
    [brl(sumBy(rows.statement.filter((item) => item.direction !== "Entrada"), (item) => item.amount)), "Saídas", "saida"],
    [brl(sumBy(rows.statement.filter((item) => item.direction === "Entrada"), (item) => item.amount) - sumBy(rows.statement.filter((item) => item.direction !== "Entrada"), (item) => item.amount)), "Saldo", ""],
    [countLabel(rows.statement.length), "Lançamentos", ""]
  ] : financeBook === "estoque" ? stockCards(rows.stock) : financeBook === "pendencias" ? [
    [countLabel(rows.tasks.length), "Pendências", ""],
    [countLabel(rows.tasks.filter((item) => !item.done).length), "Em aberto", "aberto"],
    [countLabel(rows.tasks.filter((item) => item.done).length), "Resolvidas", ""]
  ] : [
    [countLabel(rows.customers.length), "Clientes", ""],
    [brl(sumBy(rows.customers, (item) => item.open)), "A receber", ""]
  ];
  return cardRow(cards, (key) => {
    financeLens = key && financeLens === key ? "" : key;
    writeHash(true);
    refreshFinance();
  });
}

function stockCards(stock) {
  const lines = stockLines(stock);
  const pieces = sumBy(lines, (item) => item.quantity);
  const grau = sumBy(lines.filter((item) => /grau/i.test(item.kind)), (item) => item.quantity);
  const solar = sumBy(lines.filter((item) => /solar/i.test(item.kind)), (item) => item.quantity);
  const clip = sumBy(lines.filter((item) => /clip/i.test(item.kind)), (item) => item.quantity);
  return [
    [countLabel(pieces), "Peças", ""],
    [countLabel(grau), "Grau", ""],
    [countLabel(solar), "Solar", ""],
    [countLabel(clip), "Clip-on", ""],
    [countLabel(pieces - grau - solar - clip), "Outros", ""]
  ];
}

function stockLines(stock) {
  const dated = [...new Set(stock.map((item) => item.snapshot).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)))].sort();
  const snapshot = dated.length ? dated[dated.length - 1] : (stock[0] && stock[0].snapshot) || "";
  return (snapshot ? stock.filter((item) => item.snapshot === snapshot) : stock).filter((item) => !/^total$/i.test(item.item || ""));
}

function cardRow(cards, onClick) {
  const row = el("div", `admin-cards admin-cards-five cols-${cards.length}`);
  cards.forEach(([value, label, key]) => {
    const card = el(onClick ? "button" : "div", "admin-card");
    if (onClick) {
      card.type = "button";
      if (key && financeLens === key) card.classList.add("is-on");
      card.addEventListener("click", () => onClick(key));
    }
    card.append(el("span", "admin-card-value", value), el("span", "admin-card-label", label));
    row.append(card);
  });
  return row;
}

function fillFinanceSection(section) {
  const rows = financeRows();
  const shown = narrowRows();
  section.replaceChildren();
  if (financeLens) {
    const clear = el("button", "linkish", "Limpar filtro");
    clear.type = "button";
    clear.addEventListener("click", () => {
      financeLens = "";
      writeHash(true);
      refreshFinance();
    });
    section.append(clear);
  }
  if (financeBook === "geral") {
    const searched = {
      ...rows,
      sales: rows.sales.filter(financeMatch),
      payments: rows.payments.filter(financeMatch),
      items: rows.items.filter(financeMatch),
      statement: rows.statement.filter(financeMatch),
      stock: rows.stock.filter(financeMatch),
      tasks: rows.tasks.filter(financeMatch)
    };
    section.append(el("h2", "", "Painel geral"), el("p", "", "Recebido menos pago é o resultado das vendas e compras. O extrato confere o banco e não entra de novo nessa conta."));
    section.append(overviewPanel(searched));
  } else if (financeBook === "vendas") {
    section.append(sectionHead("Vendas", `${shown.sales.length} no período. A receber continua em aberto.`, "Nova venda", "venda"));
    section.append(shown.sales.length ? salesTable(shown.sales) : el("p", "admin-empty", "Nenhuma venda nesse período."));
  } else if (financeBook === "compras") {
    section.append(sectionHead("Compras", "Pagamentos com data. Entram no resultado do período.", "Nova compra", "compra"));
    section.append(shown.payments.length ? purchaseTable(shown.payments) : el("p", "admin-empty", "Nenhuma compra nesse período."));
  } else if (financeBook === "itens") {
    section.append(sectionHead("Itens de compra", "Lista detalhada, sem data. Não entra no resultado para não contar duas vezes.", "Novo item", "item"));
    section.append(shown.items.length ? purchaseTable(shown.items) : el("p", "admin-empty", "Nenhum item."));
  } else if (financeBook === "extrato") {
    section.append(sectionHead("Extrato", "Conferência do banco. Não soma de novo nas vendas.", "Novo lançamento", "extrato"));
    section.append(shown.statement.length ? statementTable(shown.statement) : el("p", "admin-empty", "Nenhum lançamento nesse período."));
  } else if (financeBook === "estoque") {
    section.append(sectionHead("Estoque", "Contagem da planilha, não a quantidade de cada armação.", "Nova contagem", "estoque"));
    section.append(stockTable(shown.stock));
  } else if (financeBook === "pendencias") {
    const open = shown.tasks.filter((task) => !task.done).length;
    section.append(sectionHead("Pendências", `${open} em aberto.`, "Nova pendência", "pendencia"));
    section.append(taskTable(shown.tasks));
  } else {
    section.append(el("h2", "", "Clientes"), el("p", "", "Quem já comprou, agrupado pelo WhatsApp ou pelo nome."));
    section.append(shown.customers.length ? customerTable(shown.customers) : el("p", "admin-empty", "Nenhum cliente com essa busca."));
  }
  if (financeStatus && financeBook !== "clientes") section.append(el("p", "admin-status", financeStatus));
}

function sectionHead(title, copy, action, kind) {
  const head = el("div");
  head.append(el("h2", "", title), el("p", "", copy));
  const button = el("button", "btn btn-dark", action);
  button.type = "button";
  button.addEventListener("click", () => {
    if (kind === "venda") goCaixaSale();
    else beginCreate(kind);
  });
  head.append(button);
  return head;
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
    ["Vendas", [[countLabel(rows.sales.length), "Vendas", () => openFinanceBook("vendas")], [brl(sold), "Vendido", () => openFinanceBook("vendas")], [brl(received), "Recebido", () => openFinanceBook("vendas")], [brl(open), "A receber", () => openFinanceBook("vendas", "a-receber")], [brl(fees), "Taxa", () => openFinanceBook("vendas")]]],
    ["Gastos", [[brl(paid), "Pago", () => openFinanceBook("compras")], [brl(taxes), "Impostos", () => openFinanceBook("compras", "imposto")], [brl(fixed), "Custos fixos", () => openFinanceBook("compras", "fixo")], [brl(paid - taxes - fixed), "Demais", () => openFinanceBook("compras", "outro")]], "Impostos e custos fixos são as compras lançadas com essa categoria."],
    ["Resultado", [[brl(received), "Recebido"], [brl(paid), "Pago"], [brl(received - paid), "Resultado"]]],
    ["Itens de compra", [[countLabel(rows.items.length), "Itens", () => openFinanceBook("itens")], [brl(sumBy(rows.items, (item) => item.total)), "Total", () => openFinanceBook("itens")], [countLabel(sumBy(rows.items, (item) => item.quantity)), "Unidades", () => openFinanceBook("itens")]], "Lista sem data. Não entra no resultado."],
    ["Extrato", [[brl(inbound), "Entradas", () => openFinanceBook("extrato", "entrada")], [brl(outbound), "Saídas", () => openFinanceBook("extrato", "saida")], [brl(inbound - outbound), "Saldo", () => openFinanceBook("extrato")], [countLabel(rows.statement.length), "Lançamentos", () => openFinanceBook("extrato")]]],
    ["Estoque", [[countLabel(pieces), "Peças", () => openFinanceBook("estoque")], [countLabel(grau), "Grau", () => openFinanceBook("estoque")], [countLabel(solar), "Solar", () => openFinanceBook("estoque")], [countLabel(clip), "Clip-on", () => openFinanceBook("estoque")], [countLabel(pieces - grau - solar - clip), "Outros", () => openFinanceBook("estoque")]]],
    ["Pendências", [[countLabel(rows.tasks.length), "Pendências", () => openFinanceBook("pendencias")], [countLabel(waiting), "Em aberto", () => openFinanceBook("pendencias", "aberto")], [countLabel(rows.tasks.length - waiting), "Resolvidas", () => openFinanceBook("pendencias")]]]
  ];
  blocks.forEach(([title, cards, note]) => {
    const block = el("div", "admin-block");
    block.append(el("h3", "", title));
    if (note) block.append(el("p", "", note));
    const row = el("div", `admin-cards admin-cards-five cols-${cards.length}`);
    cards.forEach(([value, label, onClick]) => {
      const card = el(onClick ? "button" : "div", "admin-card");
      if (onClick) {
        card.type = "button";
        card.addEventListener("click", onClick);
      }
      card.append(el("span", "admin-card-value", value), el("span", "admin-card-label", label));
      row.append(card);
    });
    block.append(row);
    wrap.append(block);
  });
  return wrap;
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
    const service = [];
    if (sale.serviceOrder) service.push(`O.S. ${sale.serviceOrder}`);
    if (sale.arrival) service.push(showDay(sale.arrival));
    if (sale.serviceDone) service.push("Baixada");
    const laboratory = [parts.laboratory, service.join(" · ")].filter(Boolean).join("\n");
    tr.append(cellText(showDay(sale.date)), cellText(sale.customer), cellLines(parts.reference), cellLines(laboratory), cellText(sale.payment), cellMoney(sale.gross), cellMoney(sale.status === "a-pagar" ? null : sale.received));
    tr.append(actionCell(() => beginEdit("venda", sale), () => removeEntry(`/api/admin/finance/sales/${encodeURIComponent(sale.id)}`)));
    return tr;
  });
}

function purchaseTable(records) {
  const items = records.some((record) => record.source === "item");
  const headers = items
    ? ["", "Descrição", "Categoria", "Qtd", "Preço un", "Total", ""]
    : ["Data", "Categoria", "Descrição", "Qtd", "Preço un", "Total", "Pagamento", ""];
  return financeTable(headers, records, (purchase) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === purchase.id) tr.classList.add("admin-editing");
    const who = [purchase.supplier, purchase.description].filter(Boolean).join(" · ");
    if (items) {
      const box = document.createElement("td");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = purchase.checked === true;
      input.title = "Conferido";
      input.addEventListener("change", () => toggleChecked(purchase, input.checked));
      box.append(input);
      tr.append(box);
    } else tr.append(cellText(purchase.date ? showDay(purchase.date) : ""));
    tr.append(cellText(items ? who : purchase.category), cellText(items ? purchase.category : who));
    const qty = document.createElement("td");
    qty.textContent = showQty(purchase.quantity);
    tr.append(qty, cellMoney(purchase.unit), cellMoney(purchase.total));
    if (!items) {
      const payment = purchase.installments ? `${purchase.payment || ""} · ${purchase.installments}x` : purchase.payment;
      tr.append(cellText(payment));
    }
    tr.append(actionCell(() => beginEdit(purchase.source === "item" ? "item" : "compra", purchase), () => removeEntry(`/api/admin/finance/purchases/${encodeURIComponent(purchase.id)}`)));
    return tr;
  });
}

function statementTable(records) {
  return financeTable(["Data", "Direção", "Onde", "Produto", "Valor", "Obs", ""], records, (line) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === line.id) tr.classList.add("admin-editing");
    tr.append(cellText(showDay(line.date)), cellText(line.direction), cellText(line.place), cellText(line.description), cellMoney(line.amount), cellText(line.note));
    tr.append(actionCell(() => beginEdit("extrato", line), () => removeEntry(`/api/admin/finance/statements/${encodeURIComponent(line.id)}`)));
    return tr;
  });
}

function stockTable(records) {
  return financeTable(["Contagem", "Item", "Qtd", "Público", "Material", "Tipo", ""], records, (line) => {
    const tr = document.createElement("tr");
    if (financeDraft && financeDraft.id === line.id) tr.classList.add("admin-editing");
    const qty = document.createElement("td");
    qty.className = "num";
    qty.textContent = countLabel(line.quantity);
    tr.append(cellText(showDay(line.snapshot) === "—" ? line.snapshot : showDay(line.snapshot)), cellText(line.item), qty, cellText(line.audience), cellText(line.material), cellText(line.kind || line.note));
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

function customerTable(records) {
  return financeTable(["Nome", "WhatsApp", "Compras", "Total", "A receber"], records, (customer) => {
    const tr = document.createElement("tr");
    if (customer.key === customerKey) tr.classList.add("admin-editing");
    tr.append(cellText(customer.name), cellText(customer.whatsapp), cellText(countLabel(customer.sales.length)), cellMoney(customer.total), cellMoney(customer.open));
    tr.addEventListener("click", () => openCustomer(customer.key));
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
  financeDraft = clone(record);
  financeDraft.kind = kind;
  financeDraft.fresh = false;
  customerKey = "";
  financeStatus = "";
  financeStamp = "";
  writeHash(false);
  refreshFinance();
}

function beginCreate(kind) {
  financeDraft = { kind, fresh: true };
  customerKey = "";
  financeStatus = "";
  financeStamp = "";
  writeHash(false);
  refreshFinance();
}

function openCustomer(key) {
  customerKey = key;
  financeDraft = null;
  financeStamp = "";
  writeHash(false);
  refreshFinance();
}

function drawerStamp() {
  if (financeBook === "clientes") return customerKey || "";
  if (!financeDraft) return "";
  return `${financeDraft.kind}|${financeDraft.id || "nova"}|${financeDraft.orderNsu || ""}|${financeDraft.customer || ""}`;
}

function syncFinanceDrawer() {
  const drawer = document.querySelector(".admin-drawer");
  const split = document.querySelector(".admin-split");
  if (!drawer) return;
  const stamp = drawerStamp();
  const open = Boolean(stamp);
  if (split) split.classList.toggle("no-drawer", !open);
  drawer.classList.toggle("is-open", open);
  drawer.hidden = !open;
  if (!open) {
    financeStamp = "";
    drawer.replaceChildren();
    return;
  }
  if (stamp === financeStamp && drawer.childElementCount) return;
  financeStamp = stamp;
  drawer.replaceChildren();
  const close = el("button", "linkish admin-close", "Fechar");
  close.type = "button";
  close.addEventListener("click", () => {
    financeDraft = null;
    customerKey = "";
    financeStatus = "";
    financeStamp = "";
    writeHash(true);
    refreshFinance();
  });
  drawer.append(close);
  if (financeBook === "clientes") drawer.append(customerDetail());
  else if (financeDraft.kind === "venda") drawer.append(saleForm());
  else if (financeDraft.kind === "compra" || financeDraft.kind === "item") drawer.append(purchaseForm(financeDraft.kind === "item" ? "item" : "compra"));
  else if (financeDraft.kind === "extrato") drawer.append(statementForm());
  else if (financeDraft.kind === "estoque") drawer.append(stockForm());
  else if (financeDraft.kind === "pendencia") drawer.append(taskForm());
}

function customerDetail() {
  const customer = customers().find((item) => item.key === customerKey);
  const wrap = el("div");
  if (!customer) {
    wrap.append(el("h2", "", "Cliente"), el("p", "", "Não encontrei esse cliente."));
    return wrap;
  }
  wrap.append(el("h2", "", customer.name), el("p", "admin-meta", [customer.whatsapp, customer.email, customer.cpf, customer.address].filter(Boolean).join(" · ") || "Sem contato além do nome."));
  if (customer.doctor || customer.crm) wrap.append(el("p", "", `Médico: ${[customer.doctor, customer.crm].filter(Boolean).join(" · ")}`));
  if (customer.prescription) wrap.append(el("p", "admin-rx-read", `Receita:\n${customer.prescription}`));
  const purchases = customer.sales.length;
  wrap.append(el("p", "", `${purchases === 1 ? "1 compra" : `${countLabel(purchases)} compras`} · ${brl(customer.total)} · a receber ${brl(customer.open)}`));
  const sell = el("button", "btn btn-dark", "Nova venda");
  sell.type = "button";
  sell.addEventListener("click", () => {
    customerKey = "";
    financeStamp = "";
    goCaixaSale(draftFromCustomer(customer.name));
  });
  wrap.append(sell);
  customer.sales.slice().reverse().forEach((sale) => {
    const button = el("button", "admin-item");
    button.type = "button";
    button.append(el("strong", "", showDay(sale.date)), el("span", "", `${brl(sale.gross)} · ${sale.status === "a-pagar" ? "A receber" : "Recebido"}`));
    button.addEventListener("click", () => {
      financeBook = "vendas";
      financeDraft = clone(sale);
      financeDraft.kind = "venda";
      customerKey = "";
      writeHash(false);
      paint(true);
    });
    wrap.append(button);
  });
  return wrap;
}

function currentSale() {
  return financeDraft && financeDraft.kind === "venda" && !financeDraft.fresh ? financeDraft : null;
}

function paymentSeed(seed) {
  if (Array.isArray(seed.payments) && seed.payments.length) {
    return seed.payments.map((part) => methodSeed(part.method, part.amount));
  }
  if (seed.payment || (seed.gross != null && seed.gross !== "")) return [methodSeed(seed.payment, seed.gross)];
  return [methodSeed("", "")];
}

function methodSeed(method, amount) {
  const value = clean(method);
  const known = PAY_METHODS.includes(value);
  return { pick: known ? value : (value ? "__outra__" : ""), custom: known ? "" : value, amount: amount != null ? amount : "" };
}

function methodName(row) {
  return row.pick === "__outra__" ? clean(row.custom) : row.pick;
}

function itemsTotal(items) {
  if (!items.some((item) => Number(item.price) > 0 || Number(item.discount) > 0)) return null;
  return items.reduce((sum, item) => sum + (Number(item.price) || 0) - (Number(item.discount) || 0), 0);
}

function itemsDiscount(items) {
  return items.reduce((sum, item) => sum + (Number(item.discount) || 0), 0);
}

function saleRefs(kind) {
  if (/acess/i.test(kind)) return ACCESSORY_REFS;
  if (/contato/i.test(kind)) return CONTACT_REFS;
  if (/manuten/i.test(kind)) return SERVICE_REFS;
  return [];
}

function fillReferenceList(list, kind) {
  list.replaceChildren();
  saleRefs(kind).forEach(([name]) => list.append(new Option(name, name)));
  if (/arma/i.test(kind)) {
    products.forEach((product) => {
      const label = [product.code, product.title || product.name || product.line].filter(Boolean).join(" · ");
      list.append(new Option(label, product.code));
    });
  }
}

function catalogPrice(kind, reference) {
  const found = saleRefs(kind).find(([name]) => name.toLowerCase() === clean(reference).toLowerCase());
  return found && found[1] !== "" ? found[1] : "";
}

function selectOf(options, value, onChange) {
  const select = document.createElement("select");
  select.append(new Option("Escolher", ""));
  const names = options.slice();
  if (value && !names.includes(value)) names.push(value);
  names.forEach((name) => select.append(new Option(name, name)));
  select.value = value || "";
  select.addEventListener("change", () => onChange(select.value));
  return select;
}

function rxEditor(rx, onChange) {
  const inputs = {};
  const table = el("div", "admin-rx");
  table.append(el("span", "admin-rx-corner", ""));
  RX_FIELDS.forEach(([, label]) => table.append(el("span", "admin-rx-head", label)));
  RX_EYES.forEach(([eye, label]) => {
    table.append(el("span", "admin-rx-eye", label));
    RX_FIELDS.forEach(([key]) => {
      const input = document.createElement("input");
      input.maxLength = 12;
      input.autocomplete = "off";
      input.value = rx[eye][key] || "";
      input.addEventListener("input", () => {
        rx[eye][key] = input.value;
        if (onChange) onChange();
      });
      inputs[`${eye}.${key}`] = input;
      table.append(input);
    });
  });
  const legacy = el("p", "admin-meta admin-rx-legacy", "");
  const wrap = el("div", "admin-rx-wrap");
  wrap.append(el("p", "admin-meta", "OD e OE: esférico, cilíndrico, eixo, adição e DNP."), table, legacy);
  return {
    wrap,
    showLegacy(note) {
      legacy.hidden = !note;
      legacy.textContent = note ? `Anotação anterior: ${note}` : "";
    },
    fill() {
      RX_EYES.forEach(([eye]) => {
        RX_FIELDS.forEach(([key]) => {
          inputs[`${eye}.${key}`].value = rx[eye][key] || "";
        });
      });
    }
  };
}

function lensSections(item) {
  const box = el("div", "admin-lens");
  const material = selectOf(LENS_MATERIALS, item.material, (value) => { item.material = value; });
  let noteWrap;
  const coating = selectOf(LENS_COATINGS, item.coating, (value) => {
    item.coating = value;
    noteWrap.hidden = value !== "Outros";
  });
  const note = inputOf(item.coatingNote || "", (value) => { item.coatingNote = value; });
  note.maxLength = 60;
  note.placeholder = "Qual tratamento";
  noteWrap = financeField("Qual", note);
  noteWrap.hidden = item.coating !== "Outros";
  const lab = selectOf(LENS_LABS, item.lab, (value) => { item.lab = value; });
  box.append(
    financeField("Material", material),
    financeField("Antirreflexo", coating),
    noteWrap,
    financeField("Laboratório", lab)
  );
  return box;
}

function fitGrid(fit) {
  const grid = el("div", "admin-grid");
  const pair = (label, key) => {
    const input = inputOf(fit[key], (value) => { fit[key] = value; });
    input.maxLength = 12;
    input.inputMode = "decimal";
    return financeField(label, input);
  };
  grid.append(
    pair("ACO OD", "acoOd"),
    pair("ACO OE", "acoOe"),
    pair("Ponte", "ponte"),
    pair("Largura", "largura"),
    pair("DM", "dm"),
    pair("Vertical", "vertical")
  );
  return grid;
}

function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function showClock(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(date);
}

function currentRegister() {
  return ((finance && finance.registers) || []).find((item) => item.status === "aberto") || null;
}

function gapLabel(diff) {
  const value = Number(diff) || 0;
  if (Math.abs(value) < 0.005) return "Fechou certo.";
  if (value > 0) return `Sobrou ${brl(value)}.`;
  return `Faltou ${brl(Math.abs(value))}.`;
}

function isSiteSale(sale) {
  return Boolean(sale.orderNsu) || sale.place === "Site";
}

function registerCounter(register) {
  return ((finance && finance.sales) || []).filter((sale) => sale.registerId === register.id);
}

function registerSite(register) {
  return ((finance && finance.sales) || []).filter((sale) => sale.date === register.day && isSiteSale(sale) && sale.registerId !== register.id).map((sale) => ({
    ...sale,
    late: register.status === "fechado" && Boolean(register.closedAt) && Boolean(sale.createdAt) && sale.createdAt > register.closedAt
  }));
}

function expectedDrawer(register) {
  if (register.status === "fechado" && register.expectedCash != null) return Number(register.expectedCash);
  const cash = registerCounter(register).reduce((sum, sale) => {
    if (sale.status === "a-pagar") return sum;
    const parts = Array.isArray(sale.payments) ? sale.payments : [];
    return sum + parts.filter((part) => /^dinheiro$/i.test(part.method)).reduce((inner, part) => inner + Number(part.amount || 0), 0);
  }, 0);
  return Math.round((Number(register.openingCash) + cash) * 100) / 100;
}

function methodTotals(sales) {
  const map = new Map();
  sales.forEach((sale) => {
    if (sale.status === "a-pagar") return;
    const parts = Array.isArray(sale.payments) && sale.payments.length
      ? sale.payments
      : (sale.payment ? [{ method: sale.payment, amount: sale.gross }] : []);
    parts.forEach((part) => {
      if (!part.method) return;
      map.set(part.method, (map.get(part.method) || 0) + Number(part.amount || 0));
    });
  });
  return [...map.entries()];
}

function describeSale(sale) {
  const bits = (sale.items || []).map((item) => item.reference || item.item).filter(Boolean).slice(0, 3).join(", ");
  const pay = sale.payments && sale.payments.length
    ? sale.payments.map((part) => `${part.method} ${brl(part.amount)}`).join(" + ")
    : (sale.payment || "Sem pagamento");
  const waiting = sale.status === "a-pagar" ? " · a receber" : "";
  return `${sale.customer || "Sem nome"} · ${bits || "Sem produto"} · ${pay}${waiting}`;
}

function totalsLine(sales) {
  const totals = methodTotals(sales);
  if (!totals.length) return el("p", "admin-meta", "Nenhum valor recebido.");
  return el("p", "admin-meta", totals.map(([method, amount]) => `${method} ${brl(amount)}`).join(" · "));
}

function saleList(sales, empty) {
  const wrap = el("div", "admin-caixa-list");
  if (!sales.length) {
    wrap.append(el("p", "admin-empty", empty));
    return wrap;
  }
  sales.forEach((sale) => {
    const line = el("p", "", describeSale(sale));
    if (sale.late) line.append(document.createTextNode(" "), el("span", "admin-badge", "Entrou depois do fechamento"));
    wrap.append(line);
  });
  return wrap;
}

function goCaixaSale(seed) {
  view = "caixa";
  caixaStep = 0;
  const draft = seed || { kind: "venda", fresh: true };
  draft.kind = "venda";
  draft.fresh = true;
  if (!currentRegister()) {
    caixaMode = "";
    caixaPending = draft;
    caixaNotice = "Abra o caixa antes de lançar a venda.";
    financeDraft = null;
  } else {
    caixaMode = "venda";
    caixaPending = null;
    financeDraft = draft;
    caixaNotice = "";
  }
  writeHash(false);
  paint(true);
}

function openForm() {
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", "Abrir o caixa"), el("p", "admin-meta", `Dia ${showDay(todayKey())}. Informe o dinheiro que está na gaveta.`));
  let amount = "";
  const status = el("p", "admin-status", "");
  form.append(financeField("Dinheiro na gaveta", inputOf("", (value) => { amount = value; }, "number")), status);
  const { row, save } = formButtons("Abrir o caixa");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (amount === "") {
      status.textContent = "Informe o dinheiro na gaveta.";
      status.classList.add("is-bad");
      return;
    }
    save.disabled = true;
    try {
      const payload = await api("/api/admin/finance/registers/open", {
        method: "POST",
        body: JSON.stringify({ openingCash: Number(amount) })
      });
      finance = payload.finance;
      if (caixaPending) {
        financeDraft = caixaPending;
        caixaPending = null;
        caixaMode = "venda";
        caixaStep = 0;
        caixaNotice = "";
      } else {
        caixaMode = "";
        caixaNotice = "Caixa aberto.";
      }
      writeHash(true);
      paint(true);
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("is-bad");
      save.disabled = false;
    }
  });
  return form;
}

function pastRegisters() {
  const closed = ((finance && finance.registers) || []).filter((item) => item.status === "fechado").slice().reverse();
  const wrap = el("section");
  wrap.append(el("h2", "", "Caixas fechados"));
  if (!closed.length) {
    wrap.append(el("p", "admin-empty", "Nenhum caixa fechado ainda."));
    return wrap;
  }
  closed.slice(0, 12).forEach((register) => {
    const button = el("button", "admin-item");
    button.type = "button";
    button.append(el("strong", "", showDay(register.day)), el("span", "", gapLabel(register.difference)));
    button.addEventListener("click", () => {
      caixaMode = register.id;
      writeHash(false);
      paint(true);
    });
    wrap.append(button);
  });
  return wrap;
}

function registerReport(register) {
  const wrap = el("section", "admin-caixa-report");
  const counter = registerCounter(register);
  const site = registerSite(register);
  wrap.append(el("h2", "", `Caixa de ${showDay(register.day)}`));
  wrap.append(el("h3", "", "Vendas do balcão"), totalsLine(counter), saleList(counter, "Nenhuma venda do balcão neste caixa."));
  wrap.append(el("h3", "", "Pedidos do site"), el("p", "admin-meta", "Pix e cartão do site aparecem aqui e não entram na gaveta."), totalsLine(site), saleList(site, "Nenhum pedido do site neste dia."));
  wrap.append(el("p", "", `Dinheiro na abertura ${brl(register.openingCash)} · esperado na gaveta ${brl(expectedDrawer(register))}`));
  if (register.status === "fechado") {
    wrap.append(el("p", "", `Dinheiro contado ${brl(register.countedCash)} · ${gapLabel(register.difference)}`));
    if (register.note) wrap.append(el("p", "admin-meta", register.note));
  }
  const back = el("button", "btn btn-line", "Voltar");
  back.type = "button";
  back.addEventListener("click", () => {
    caixaMode = "";
    writeHash(false);
    paint(true);
  });
  wrap.append(back);
  return wrap;
}

function closeForm(register) {
  const form = el("form", "admin-finance-form");
  const counter = registerCounter(register);
  const site = registerSite(register);
  const expected = expectedDrawer(register);
  let counted = "";
  let note = "";
  const diff = el("p", "", "Informe o dinheiro contado.");
  const status = el("p", "admin-status", "");
  form.append(
    el("h2", "", "Fechar o caixa"),
    el("p", "admin-meta", "Conte o dinheiro da gaveta. Pix e cartão, do balcão ou do site, não entram nessa conta."),
    el("h3", "", "Vendas do balcão"),
    totalsLine(counter),
    saleList(counter, "Nenhuma venda do balcão neste caixa."),
    el("h3", "", "Pedidos do site"),
    el("p", "admin-meta", "Pix e cartão do site aparecem aqui e não entram na gaveta."),
    totalsLine(site),
    saleList(site, "Nenhum pedido do site neste dia."),
    el("p", "", `Esperado na gaveta ${brl(expected)}.`),
    financeField("Dinheiro contado", inputOf("", (value) => {
      counted = value;
      if (value === "") {
        diff.textContent = "Informe o dinheiro contado.";
        return;
      }
      diff.textContent = gapLabel(Math.round((Number(value) - expected) * 100) / 100);
    }, "number")),
    diff,
    financeField("Observação", inputOf("", (value) => { note = value; }))
  );
  const { row, save } = formButtons("Fechar o caixa");
  const cancel = el("button", "btn btn-line", "Voltar");
  cancel.type = "button";
  cancel.addEventListener("click", () => {
    caixaMode = "";
    writeHash(false);
    paint(true);
  });
  row.prepend(cancel);
  form.append(status, row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (counted === "") {
      status.textContent = "Informe o dinheiro contado.";
      status.classList.add("is-bad");
      return;
    }
    save.disabled = true;
    try {
      const payload = await api("/api/admin/finance/registers/close", {
        method: "POST",
        body: JSON.stringify({ id: register.id, countedCash: Number(counted), note })
      });
      finance = payload.finance;
      caixaMode = payload.entry.id;
      caixaNotice = gapLabel(payload.entry.difference);
      writeHash(true);
      paint(true);
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("is-bad");
      save.disabled = false;
    }
  });
  return form;
}

function todayLists(register) {
  const wrap = el("div");
  const sell = el("button", "btn btn-dark", "Nova venda");
  sell.type = "button";
  sell.addEventListener("click", () => goCaixaSale());
  const counter = registerCounter(register);
  const site = registerSite(register);
  wrap.append(
    sell,
    el("h2", "", "Vendas do balcão"),
    totalsLine(counter),
    saleList(counter, "Nenhuma venda neste caixa ainda."),
    el("h2", "", "Pedidos do site"),
    el("p", "admin-meta", "Pix e cartão do site aparecem aqui e não entram na gaveta."),
    totalsLine(site),
    saleList(site, "Nenhum pedido do site neste dia."),
    el("p", "", `Esperado na gaveta ${brl(expectedDrawer(register))}.`)
  );
  return wrap;
}

function renderCaixa(main) {
  const open = currentRegister();
  if (!open && caixaMode === "fechar") {
    caixaMode = "";
    writeHash(true);
  }
  if (!open && caixaMode === "venda") {
    caixaPending = financeDraft || caixaPending || { kind: "venda", fresh: true };
    financeDraft = null;
    caixaMode = "";
    caixaNotice = caixaNotice || "Abra o caixa antes de lançar a venda.";
    writeHash(true);
  }
  if (caixaNotice) {
    const note = el("p", "admin-status", caixaNotice);
    caixaNotice = "";
    main.append(note);
  }
  if (!open) {
    if (caixaMode && caixaMode !== "venda" && caixaMode !== "fechar") {
      const past = ((finance && finance.registers) || []).find((item) => item.id === caixaMode);
      if (past) {
        main.append(registerReport(past));
        return;
      }
    }
    main.append(openForm());
    main.append(pastRegisters());
    return;
  }
  const band = el("div", "admin-caixa-band");
  const copy = el("div");
  const stale = open.day !== todayKey() ? ` Este caixa é de ${showDay(open.day)}. Feche antes de abrir o de hoje.` : "";
  copy.append(
    el("strong", "", `Caixa aberto · ${showDay(open.day)}`),
    el("p", "admin-meta", `Desde ${showClock(open.openedAt)} · dinheiro na gaveta ${brl(open.openingCash)}.${stale}`)
  );
  const close = el("button", "btn btn-line", "Fechar o caixa");
  close.type = "button";
  close.addEventListener("click", () => {
    caixaMode = "fechar";
    writeHash(false);
    paint(true);
  });
  band.append(copy, close);
  main.append(band);
  if (caixaMode === "venda") {
    const cancel = el("button", "linkish", "Cancelar venda");
    cancel.type = "button";
    cancel.addEventListener("click", () => {
      caixaMode = "";
      caixaStep = 0;
      financeDraft = null;
      writeHash(false);
      paint(true);
    });
    main.append(cancel, saleForm({ wizard: true }));
    return;
  }
  if (caixaMode === "fechar") {
    main.append(closeForm(open));
    return;
  }
  main.append(todayLists(open));
}

function saleForm(options) {
  const wizard = Boolean(options && options.wizard);
  const current = currentSale();
  const seed = financeDraft && financeDraft.kind === "venda" ? financeDraft : {};
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar venda" : "Nova venda"));
  if (seed.orderNsu) form.append(el("p", "admin-note", `Pedido do site ${seed.orderNsu}. Salvar não lança de novo.`));
  const state = {
    date: seed.date || "",
    place: seed.place || "",
    customer: seed.customer || "",
    whatsapp: seed.whatsapp || "",
    email: seed.email || "",
    cpf: seed.cpf || "",
    birth: seed.birth || "",
    address: seed.address || "",
    prescription: seed.prescription || "",
    rx: blankRx(seed.rx),
    doctor: seed.doctor || "",
    crm: seed.crm || "",
    fit: blankFit(seed.fit),
    fee: seed.fee != null ? seed.fee : "",
    note: seed.note || "",
    status: seed.status || "recebido",
    orderNsu: seed.orderNsu || "",
    serviceOrder: seed.serviceOrder || "",
    arrival: seed.arrival || "",
    serviceDone: seed.serviceDone === true,
    payments: paymentSeed(seed),
    items: (seed.items && seed.items.length ? seed.items : [blankSaleItem()]).map(saleItemState)
  };
  const rxUi = rxEditor(state.rx, () => paintLegacy());
  function paintLegacy() {
    const previous = clean(state.prescription);
    rxUi.showLegacy(previous && !rxFilled(state.rx) ? previous : "");
  }
  const names = document.createElement("datalist");
  names.id = "finance-customers";
  customers().forEach((person) => {
    const bits = [person.name, person.cpf, person.whatsapp].filter(Boolean).join(" · ");
    names.append(new Option(bits, person.name));
  });
  const contacts = {};
  const applyPerson = (found) => {
    if (!found) return;
    state.customer = found.name;
    state.whatsapp = found.whatsapp;
    state.email = found.email;
    state.cpf = found.cpf;
    state.birth = found.birth;
    state.address = found.address;
    state.prescription = found.prescription || "";
    copyRx(state.rx, found.rx);
    state.doctor = found.doctor;
    state.crm = found.crm;
    Object.entries(contacts).forEach(([key, input]) => {
      input.value = state[key] || "";
    });
    rxUi.fill();
    paintLegacy();
  };
  const lookup = (value) => applyPerson(customerByQuery(value));
  const when = el("div", "admin-grid");
  when.append(
    financeField("Data", inputOf(state.date, (value) => { state.date = value; }, "date")),
    financeField("Onde entrou", inputOf(state.place, (value) => { state.place = value; }))
  );
  const name = inputOf(state.customer, (value) => { state.customer = value; });
  name.setAttribute("list", "finance-customers");
  name.autocomplete = "off";
  contacts.customer = name;
  name.addEventListener("change", () => lookup(name.value));
  const cpf = inputOf(state.cpf, (value) => {
    state.cpf = value;
    if (value.replace(/\D/g, "").length >= 11) lookup(value);
  });
  cpf.inputMode = "numeric";
  cpf.autocomplete = "off";
  contacts.cpf = cpf;
  cpf.addEventListener("change", () => lookup(cpf.value));
  const cadastro = el("div", "admin-grid");
  const bind = (key, node) => {
    contacts[key] = node;
    return node;
  };
  cadastro.append(
    financeField("Nome", name),
    financeField("Zap", bind("whatsapp", inputOf(state.whatsapp, (value) => { state.whatsapp = value; }, "tel"))),
    financeField("CPF", cpf),
    financeField("Nascimento", bind("birth", inputOf(state.birth, (value) => { state.birth = value; }, "date"))),
    financeField("E-mail", bind("email", inputOf(state.email, (value) => { state.email = value; }, "email"))),
    financeField("Endereço", bind("address", inputOf(state.address, (value) => { state.address = value; }))),
    rxUi.wrap,
    financeField("Médico", bind("doctor", inputOf(state.doctor, (value) => { state.doctor = value; }))),
    financeField("CRM/CRO", bind("crm", inputOf(state.crm, (value) => { state.crm = value; })))
  );
  const payHost = el("div", "admin-lines");
  const paintPayments = () => {
    payHost.replaceChildren();
    state.payments.forEach((part, index) => {
      const line = el("div", "admin-line");
      const select = document.createElement("select");
      select.append(new Option("Escolher", ""));
      PAY_METHODS.forEach((method) => select.append(new Option(method, method)));
      select.append(new Option("Outra…", "__outra__"));
      select.value = part.pick;
      const custom = document.createElement("input");
      custom.maxLength = 40;
      custom.placeholder = "Qual forma";
      custom.value = part.custom;
      const customWrap = financeField("Outra", custom);
      customWrap.hidden = part.pick !== "__outra__";
      select.addEventListener("change", () => {
        part.pick = select.value;
        customWrap.hidden = select.value !== "__outra__";
        if (!customWrap.hidden) custom.focus();
      });
      custom.addEventListener("input", () => { part.custom = custom.value; });
      const amount = inputOf(part.amount, (value) => { part.amount = value; }, "number");
      line.append(financeField("Forma", select), customWrap, financeField("Valor", amount));
      if (state.payments.length > 1) {
        const remove = el("button", "linkish", "Tirar");
        remove.type = "button";
        remove.addEventListener("click", () => {
          state.payments.splice(index, 1);
          paintPayments();
        });
        line.append(remove);
      }
      payHost.append(line);
    });
    const addPay = el("button", "btn btn-line", "Adicionar forma de pagamento");
    addPay.type = "button";
    addPay.addEventListener("click", () => {
      state.payments.push(methodSeed("", ""));
      paintPayments();
    });
    payHost.append(addPay);
  };
  paintPayments();
  const lines = el("div", "admin-lines");
  const sum = el("p", "admin-sum", "");
  const serviceBox = el("div", "admin-service");
  const serviceInput = inputOf(state.serviceOrder, (value) => {
    state.serviceOrder = value;
    paintService();
  });
  serviceInput.maxLength = 40;
  serviceInput.placeholder = "Número da O.S.";
  const arrival = inputOf(state.arrival, (value) => { state.arrival = value; }, "date");
  const baixa = el("button", "btn btn-line", "Dar baixa");
  baixa.type = "button";
  const undo = el("button", "linkish", "Desfazer baixa");
  undo.type = "button";
  const serviceNote = el("p", "admin-meta", "");
  const paintService = () => {
    const openLab = needsService(state.items);
    serviceBox.hidden = !openLab;
    baixa.disabled = state.serviceDone || !clean(state.serviceOrder);
    baixa.textContent = state.serviceDone ? "Baixa feita" : "Dar baixa";
    undo.hidden = !state.serviceDone;
    serviceNote.textContent = state.serviceDone
      ? "O.S. baixada. Salve a venda para guardar."
      : "A O.S. é a ordem de serviço de todo pedido que vai para o laboratório. Dar baixa só libera depois de digitar o número.";
  };
  baixa.addEventListener("click", () => {
    if (!clean(state.serviceOrder)) return;
    state.serviceDone = true;
    paintService();
  });
  undo.addEventListener("click", () => {
    state.serviceDone = false;
    paintService();
  });
  const serviceGrid = el("div", "admin-grid");
  serviceGrid.append(financeField("O.S.", serviceInput), financeField("Previsão de chegada", arrival));
  serviceBox.append(
    el("h3", "", "Ordem de serviço"),
    serviceGrid,
    el("p", "admin-meta", "Aparece quando a venda tem lente ou lente de contato."),
    el("h3", "", "Medidas da armação"),
    fitGrid(state.fit),
    el("p", "admin-meta", "ACO, ponte, largura, DM e vertical, como na ficha da O.S."),
    baixa,
    undo,
    serviceNote
  );
  const syncTotals = () => {
    const discount = itemsDiscount(state.items);
    const total = itemsTotal(state.items);
    sum.textContent = total == null
      ? "Preencha o preço dos itens para ver o total."
      : `Desconto ${brl(discount)} · Total ${brl(total)}`;
    paintService();
  };
  repeatLines(lines, state.items, blankSaleItem, (line, item) => {
    const kind = document.createElement("select");
    kind.append(new Option("Escolher", ""));
    ITEM_KINDS.forEach((name) => kind.append(new Option(name, name)));
    if (item.item && !ITEM_KINDS.includes(item.item)) kind.append(new Option(item.item, item.item));
    kind.value = ITEM_KINDS.includes(item.item) || !item.item ? item.item : item.item;
    const list = document.createElement("datalist");
    const listId = `sale-refs-${Math.random().toString(36).slice(2, 8)}`;
    list.id = listId;
    const reference = inputOf(item.reference, (value) => { item.reference = value; });
    reference.maxLength = 80;
    reference.setAttribute("list", listId);
    const warn = el("p", "admin-warn", "");
    const lensBox = lensSections(item);
    const price = inputOf(item.price, (value) => { item.price = value; syncTotals(); }, "number");
    const tune = () => {
      fillReferenceList(list, item.item);
      const frame = /arma/i.test(item.item || "");
      reference.placeholder = !item.item ? "" : frame ? "Código do catálogo" : (/acess|contato|manuten/i.test(item.item || "") ? "Escolha ou digite" : "Nome no laboratório");
      const code = clean(reference.value).toUpperCase();
      warn.textContent = frame && code && !products.some((product) => product.code.toUpperCase() === code)
        ? "Esse código não está no catálogo."
        : "";
      lensBox.hidden = !isGradeLens(item.item);
      syncTotals();
    };
    const fillPrice = () => {
      const priced = catalogPrice(item.item, item.reference);
      if (priced !== "" && (item.price === "" || item.price == null)) {
        item.price = priced;
        price.value = priced;
      }
    };
    kind.addEventListener("change", () => {
      item.item = kind.value;
      fillPrice();
      tune();
    });
    reference.addEventListener("input", () => {
      fillPrice();
      tune();
    });
    const discount = inputOf(item.discount, (value) => { item.discount = value; syncTotals(); }, "number");
    const referenceField = financeField("Referência", reference);
    referenceField.append(list, warn);
    line.append(financeField("Item", kind), referenceField, financeField("Cor", inputOf(item.color, (value) => { item.color = value; })), financeField("Preço", price), financeField("Desconto", discount), lensBox);
    tune();
  });
  const money = el("div", "admin-grid");
  money.append(
    financeField("Taxa", inputOf(state.fee, (value) => { state.fee = value; }, "number")),
    financeField("Obs", inputOf(state.note, (value) => { state.note = value; }))
  );
  const open = document.createElement("input");
  open.type = "checkbox";
  open.checked = state.status === "a-pagar";
  open.addEventListener("change", () => { state.status = open.checked ? "a-pagar" : "recebido"; });
  const openRow = el("label", "admin-publish");
  openRow.append(open, document.createTextNode("Ainda não recebido"));
  const cadastroBlock = el("div");
  cadastroBlock.append(
    el("h3", "", "Cadastro"),
    el("p", "admin-meta", "Se a pessoa já comprou, o nome ou o CPF completo puxa o cadastro."),
    cadastro,
    names
  );
  const productBlock = el("div");
  productBlock.append(el("h3", "", "Produtos"), lines, sum, serviceBox);
  const payTitle = el("h3", "", "Forma de pagamento");
  const payCopy = el("p", "admin-meta", "Pix, crédito, débito, dinheiro ou boleto. Outra forma digita o nome. Dá para somar mais de uma.");
  const stepStatus = el("p", "admin-status", "");
  syncTotals();
  paintLegacy();
  const { row, save } = formButtons(wizard ? "Finalizar" : (current ? "Guardar venda" : "Lançar venda"));
  if (wizard) {
    const steps = el("ol", "admin-steps");
    ["Cadastro", "Produtos", "Pagamento"].forEach((label) => steps.append(el("li", "", label)));
    const blocks = [cadastroBlock, productBlock, el("div")];
    blocks[2].append(payTitle, payCopy, payHost, money, openRow);
    const back = el("button", "btn btn-line", "Voltar");
    back.type = "button";
    const next = el("button", "btn btn-dark", "Avançar");
    next.type = "button";
    const nav = el("div", "admin-form-actions");
    nav.append(back, next);
    const paintStep = () => {
      blocks.forEach((block, index) => { block.hidden = index !== caixaStep; });
      [...steps.children].forEach((node, index) => node.classList.toggle("is-on", index === caixaStep));
      back.hidden = caixaStep === 0;
      next.hidden = caixaStep === 2;
      row.hidden = caixaStep !== 2;
    };
    back.addEventListener("click", () => {
      caixaStep = Math.max(0, caixaStep - 1);
      stepStatus.textContent = "";
      stepStatus.classList.remove("is-bad");
      paintStep();
    });
    next.addEventListener("click", () => {
      if (caixaStep === 0 && !clean(state.customer)) {
        stepStatus.textContent = "Informe o nome de quem comprou.";
        stepStatus.classList.add("is-bad");
        return;
      }
      if (caixaStep === 1 && !state.items.some((item) => clean(item.item) || clean(item.reference))) {
        stepStatus.textContent = "Inclua um produto.";
        stepStatus.classList.add("is-bad");
        return;
      }
      stepStatus.textContent = "";
      stepStatus.classList.remove("is-bad");
      caixaStep += 1;
      paintStep();
    });
    form.append(steps, ...blocks, stepStatus, nav, row);
    paintStep();
  } else {
    form.append(when, cadastroBlock, payTitle, payCopy, payHost, productBlock, money, openRow, row);
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (wizard && caixaStep !== 2) return;
    save.disabled = true;
    try {
      const payments = state.payments.map((part) => ({
        method: methodName(part),
        amount: Number(part.amount || 0)
      })).filter((part) => part.method);
      const computed = itemsTotal(state.items);
      const paid = payments.reduce((total, part) => total + part.amount, 0);
      const gross = computed != null ? Math.max(0, Math.round(computed * 100) / 100) : Math.round(paid * 100) / 100;
      const openNow = wizard ? currentRegister() : null;
      if (wizard && !openNow) throw new Error("Abra o caixa antes de lançar a venda.");
      const payload = await api("/api/admin/finance/sales", {
        method: "POST",
        body: JSON.stringify({
          id: current ? current.id : undefined,
          date: wizard ? openNow.day : state.date,
          place: wizard ? "Loja" : state.place,
          customer: state.customer,
          whatsapp: state.whatsapp,
          email: state.email,
          cpf: state.cpf,
          birth: state.birth,
          address: state.address,
          prescription: formatRx(state.rx) || state.prescription,
          rx: state.rx,
          doctor: state.doctor,
          crm: state.crm,
          fit: state.fit,
          payment: payments.map((part) => part.method).join(" + "),
          payments,
          gross,
          fee: Number(state.fee || 0),
          note: state.note,
          status: state.status,
          orderNsu: state.orderNsu,
          serviceOrder: state.serviceOrder,
          arrival: state.arrival,
          serviceDone: state.serviceDone,
          items: state.items.filter((item) => item.item || item.reference).map((item) => {
            const lens = isGradeLens(item.item);
            return {
              item: item.item,
              reference: /arma/i.test(item.item) ? item.reference.toUpperCase() : item.reference,
              color: item.color,
              price: Number(item.price || 0),
              discount: Number(item.discount || 0),
              note: "",
              material: lens ? item.material : "",
              coating: lens ? item.coating : "",
              coatingNote: lens && item.coating === "Outros" ? item.coatingNote : "",
              lab: lens ? item.lab : ""
            };
          })
        })
      });
      finance = payload.finance;
      financeDraft = null;
      financeStamp = "";
      if (wizard) {
        caixaMode = "";
        caixaStep = 0;
        caixaNotice = "Venda lançada.";
        writeHash(true);
        paint(true);
        return;
      }
      financeStatus = current ? "Venda atualizada." : "Venda lançada.";
      writeHash(true);
      refreshFinance();
    } catch (error) {
      if (wizard) {
        stepStatus.textContent = error.message;
        stepStatus.classList.add("is-bad");
      } else showFinanceError(error.message);
      save.disabled = false;
    }
  });
  return form;
}

function showFinanceError(message) {
  financeStatus = message;
  let node = document.querySelector(".admin-drawer .admin-status");
  if (!node) {
    node = el("p", "admin-status");
    document.querySelector(".admin-drawer")?.append(node);
  }
  if (node) node.textContent = message;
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
  [...new Set([...known, ...current])].sort((a, b) => a.localeCompare(b, "pt")).forEach((name) => list.append(new Option(name, name)));
  form.append(list);
}

function purchaseForm(kind) {
  const source = kind === "item" ? "item" : "pagamento";
  const current = financeDraft && financeDraft.kind === (kind === "item" ? "item" : "compra") && !financeDraft.fresh ? financeDraft : null;
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? (source === "item" ? "Editar item" : "Editar compra") : (source === "item" ? "Novo item" : "Nova compra")));
  const seed = current ? purchaseState(current) : blankPurchase();
  const rows = [seed];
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
      fields.push(financeField("Pagamento", inputOf(row.payment, (value) => { row.payment = value; })), financeField("Parcelas", inputOf(row.installments, (value) => { row.installments = value; }, "number")));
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
      const payload = await api("/api/admin/finance/purchases", {
        method: "POST",
        body: JSON.stringify({
          batch: filled.map((entry, index) => ({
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
            note: entry.note,
            checked: index === 0 && current ? current.checked === true : false
          }))
        })
      });
      finance = payload.finance;
      financeDraft = null;
      financeStatus = current ? "Atualizado." : (filled.length > 1 ? `${filled.length} lançados.` : (source === "item" ? "Item lançado." : "Compra lançada."));
      financeStamp = "";
      writeHash(true);
      refreshFinance();
    } catch (error) {
      showFinanceError(error.message);
      save.disabled = false;
    }
  });
  return form;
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

function statementForm() {
  const current = financeDraft && financeDraft.kind === "extrato" && !financeDraft.fresh ? financeDraft : null;
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar lançamento" : "Novo lançamento"));
  const rows = [current ? {
    date: current.date || "",
    direction: current.direction || "Saída",
    place: current.place || "",
    description: current.description || "",
    amount: current.amount == null ? "" : current.amount,
    note: current.note || "",
    side: current.side || ""
  } : { date: "", direction: "Saída", place: "", description: "", amount: "", note: "", side: "" }];
  const lines = el("div", "admin-lines");
  form.append(el("p", "", "Cada linha é um movimento. Dá para lançar vários de uma vez."), lines);
  repeatLines(lines, rows, () => ({ date: "", direction: "Saída", place: "", description: "", amount: "", note: "", side: "" }), (line, row) => {
    const direction = document.createElement("select");
    direction.append(new Option("Saída", "Saída"), new Option("Entrada", "Entrada"));
    direction.value = row.direction || "Saída";
    direction.addEventListener("change", () => { row.direction = direction.value; });
    const product = inputOf(row.description, (value) => { row.description = value; });
    product.maxLength = 180;
    product.placeholder = "Armação, lente, código";
    line.append(
      financeField("Data", inputOf(row.date, (value) => { row.date = value; }, "date")),
      financeField("Direção", direction),
      financeField("Onde", inputOf(row.place, (value) => { row.place = value; })),
      financeField("Valor", inputOf(row.amount, (value) => { row.amount = value; }, "number")),
      financeField("Produto", product),
      financeField("Obs", inputOf(row.note, (value) => { row.note = value; }))
    );
  }, (previous) => ({ date: previous.date, direction: previous.direction, place: "", description: "", amount: "", note: "", side: "" }), "Adicionar movimento");
  const { row, save } = formButtons(current ? "Guardar lançamento" : "Lançar no extrato");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.place || entry.description || entry.amount);
    try {
      const payload = await api("/api/admin/finance/statements", {
        method: "POST",
        body: JSON.stringify({
          batch: filled.map((entry, index) => ({
            id: index === 0 && current ? current.id : undefined,
            date: entry.date,
            direction: entry.direction,
            place: entry.place,
            description: entry.description,
            amount: Number(entry.amount || 0),
            note: entry.note,
            side: index === 0 && current ? current.side : undefined
          }))
        })
      });
      finance = payload.finance;
      financeDraft = null;
      financeStatus = current ? "Lançamento atualizado." : (filled.length > 1 ? `${filled.length} lançamentos no extrato.` : "Lançamento no extrato.");
      financeStamp = "";
      writeHash(true);
      refreshFinance();
    } catch (error) {
      showFinanceError(error.message);
      save.disabled = false;
    }
  });
  return form;
}

function latestCountDate() {
  const stock = (finance && finance.stock) || [];
  const dated = [...new Set(stock.map((item) => item.snapshot).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)))].sort();
  if (dated.length) return dated[dated.length - 1];
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function stockForm() {
  const current = financeDraft && financeDraft.kind === "estoque" && !financeDraft.fresh ? financeDraft : null;
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar contagem" : "Nova contagem"));
  const rows = [current ? {
    snapshot: current.snapshot || "",
    item: current.item || "",
    quantity: current.quantity == null ? "" : current.quantity,
    audience: current.audience || "",
    material: current.material || "",
    kind: current.kind || ""
  } : { snapshot: latestCountDate(), item: "", quantity: "", audience: "", material: "", kind: "" }];
  const lines = el("div", "admin-lines");
  form.append(el("p", "", "Cada linha é um item da contagem. Dá para lançar vários de uma vez."), lines);
  repeatLines(lines, rows, () => ({ snapshot: rows[0] ? rows[0].snapshot : latestCountDate(), item: "", quantity: "", audience: "", material: "", kind: "" }), (line, row) => {
    line.append(
      financeField("Contagem", inputOf(row.snapshot, (value) => { row.snapshot = value; }, /^\d{4}-\d{2}-\d{2}$/.test(row.snapshot) || !row.snapshot ? "date" : "text")),
      financeField("Item", inputOf(row.item, (value) => { row.item = value; })),
      financeField("Quantidade", inputOf(row.quantity, (value) => { row.quantity = value; }, "number")),
      financeField("Público", inputOf(row.audience, (value) => { row.audience = value; })),
      financeField("Material", inputOf(row.material, (value) => { row.material = value; })),
      financeField("Tipo", inputOf(row.kind, (value) => { row.kind = value; }))
    );
  }, (previous) => ({ snapshot: previous.snapshot, item: "", quantity: "", audience: "", material: "", kind: "" }));
  const { row, save } = formButtons(current ? "Guardar contagem" : "Lançar no estoque");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.item);
    try {
      const payload = await api("/api/admin/finance/stock", {
        method: "POST",
        body: JSON.stringify({
          batch: filled.map((entry, index) => ({
            id: index === 0 && current ? current.id : undefined,
            snapshot: entry.snapshot,
            item: entry.item,
            quantity: entry.quantity === "" ? 0 : Number(entry.quantity),
            audience: entry.audience,
            material: entry.material,
            kind: entry.kind
          }))
        })
      });
      finance = payload.finance;
      financeDraft = null;
      financeStatus = current ? "Contagem atualizada." : (filled.length > 1 ? `${filled.length} itens no estoque.` : "Item no estoque.");
      financeStamp = "";
      writeHash(true);
      refreshFinance();
    } catch (error) {
      showFinanceError(error.message);
      save.disabled = false;
    }
  });
  return form;
}

function taskForm() {
  const current = financeDraft && financeDraft.kind === "pendencia" && !financeDraft.fresh ? financeDraft : null;
  const form = el("form", "admin-finance-form");
  form.append(el("h2", "", current ? "Editar pendência" : "Nova pendência"));
  const rows = [current ? { title: current.title || "", note: current.note || "" } : { title: "", note: "" }];
  const lines = el("div", "admin-lines");
  form.append(el("p", "", "Cada linha é uma pendência. Dá para lançar várias de uma vez."), lines);
  repeatLines(lines, rows, () => ({ title: "", note: "" }), (line, row) => {
    line.append(financeField("Pendência", inputOf(row.title, (value) => { row.title = value; })), financeField("Obs", inputOf(row.note, (value) => { row.note = value; })));
  });
  const { row, save } = formButtons(current ? "Guardar pendência" : "Lançar pendência");
  form.append(row);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    const filled = rows.filter((entry, index) => index === 0 || entry.title);
    try {
      const payload = await api("/api/admin/finance/tasks", {
        method: "POST",
        body: JSON.stringify({
          batch: filled.map((entry, index) => ({
            id: index === 0 && current ? current.id : undefined,
            title: entry.title,
            note: entry.note
          }))
        })
      });
      finance = payload.finance;
      financeDraft = null;
      financeStatus = current ? "Pendência atualizada." : (filled.length > 1 ? `${filled.length} pendências lançadas.` : "Pendência lançada.");
      financeStamp = "";
      writeHash(true);
      refreshFinance();
    } catch (error) {
      showFinanceError(error.message);
      save.disabled = false;
    }
  });
  return form;
}

function repeatLines(host, rows, blank, draw, seed, addLabel) {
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
    const add = el("button", "btn btn-line", addLabel || "Adicionar item");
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

async function removeEntry(url) {
  if (!window.confirm("Excluir este lançamento?")) return;
  try {
    const payload = await api(url, { method: "DELETE" });
    finance = payload.finance;
    financeDraft = null;
    financeStatus = "Lançamento excluído.";
    financeStamp = "";
    writeHash(true);
    refreshFinance();
  } catch (error) {
    financeStatus = error.message;
    refreshFinance();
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
    refreshFinance();
  } catch (error) {
    financeStatus = error.message;
    refreshFinance();
  }
}

async function toggleChecked(purchase, checked) {
  try {
    const payload = await api("/api/admin/finance/purchases", {
      method: "POST",
      body: JSON.stringify({ id: purchase.id, checked })
    });
    finance = payload.finance;
    refreshFinance();
  } catch (error) {
    financeStatus = error.message;
    refreshFinance();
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
    refreshFinance();
  }
}

function inFunnelMonth(iso) {
  return funnelMonth === "tudo" || String(iso || "").slice(0, 7) === funnelMonth;
}

function funnelOrders() {
  return orders.filter((order) => inFunnelMonth(order.createdAt));
}

function funnelSets() {
  const list = funnelOrders();
  const pago = list.filter((order) => order.paid);
  const at = (...stages) => list.filter((order) => stages.includes(order.stage));
  return {
    checkout: list,
    aberto: list.filter((order) => !order.paid),
    pago,
    caixa: pago.filter((order) => saleForOrder(order.orderNsu)),
    "sem-venda": pago.filter((order) => !saleForOrder(order.orderNsu)),
    conta: (shopStats.accounts || []).filter((item) => inFunnelMonth(item.createdAt)),
    carrinho: (shopStats.carts || []).filter((item) => inFunnelMonth(item.updatedAt)),
    entrega: list.filter((order) => order.deliveryMode),
    receita: at("receita", "receita-ok"),
    lente: at("lente", "lente-paga", "sem-lente"),
    producao: at("laboratorio"),
    envio: at("envio", "retirada"),
    entregue: at("entregue")
  };
}

function funnelMoney(list) {
  return list.reduce((sum, order) => sum + (Number(order.cents) || 0), 0) / 100;
}

function funnelShare(part, total) {
  if (!total) return "";
  return `${Math.round((part / total) * 100)}%`;
}

function funnelJourneyId() {
  if (funnelStep === "aberto") return "checkout";
  if (funnelStep === "sem-venda") return "caixa";
  return funnelStep;
}

function funnelListKey() {
  if (funnelStep === "aberto" || funnelStep === "sem-venda") return funnelStep;
  const step = FUNNEL_STEPS.find((item) => item.id === funnelStep);
  return step && step.bucket ? step.bucket : "";
}

function renderFunnel(main) {
  const tools = el("div", "admin-tools");
  const month = document.createElement("select");
  month.dataset.funnelMonth = "true";
  month.setAttribute("aria-label", "Período");
  month.addEventListener("change", () => {
    funnelMonth = month.value;
    writeHash(false);
    refreshFunnel();
  });
  tools.append(month, el("p", "admin-meta", ""));
  const body = el("div");
  body.dataset.funnelBody = "true";
  main.append(tools, body);
  refreshFunnel();
}

function refreshFunnel() {
  const body = document.querySelector("[data-funnel-body]");
  const month = document.querySelector("[data-funnel-month]");
  if (!body || !month) {
    paint(true);
    return;
  }
  const stamps = [
    ...orders.map((order) => order.createdAt),
    ...(shopStats.accounts || []).map((item) => item.createdAt),
    ...(shopStats.carts || []).map((item) => item.updatedAt)
  ];
  const months = [...new Set(stamps.map((value) => String(value || "").slice(0, 7)).filter((value) => /^\d{4}-\d{2}$/.test(value)))].sort().reverse();
  const values = ["tudo", ...months];
  if (!values.includes(funnelMonth)) funnelMonth = "tudo";
  const signature = values.join("|");
  if (month.dataset.signature !== signature) {
    month.dataset.signature = signature;
    month.replaceChildren();
    values.forEach((value) => month.append(new Option(monthLabel(value), value)));
  }
  if (month.value !== funnelMonth) month.value = funnelMonth;

  const sets = funnelSets();
  const meta = month.parentElement && month.parentElement.querySelector(".admin-meta");
  if (meta) {
    const paidRate = funnelShare(sets.pago.length, sets.checkout.length);
    const bookedRate = funnelShare(sets.caixa.length, sets.pago.length);
    meta.textContent = sets.checkout.length
      ? `${countLabel(sets.checkout.length)} checkouts · ${countLabel(sets.pago.length)} pagos${paidRate ? ` (${paidRate})` : ""} · ${countLabel(sets.caixa.length)} no caixa${bookedRate ? ` (${bookedRate} dos pagos)` : ""}`
      : "Nenhum checkout do site neste período.";
  }

  body.replaceChildren();
  const cards = el("div", "admin-cards");
  [
    ["checkout", sets.checkout.length, "Checkout aberto"],
    ["aberto", sets.aberto.length, "Sem pagamento"],
    ["pago", sets.pago.length, "Pagos"],
    ["caixa", sets.caixa.length, "No caixa"]
  ].forEach(([key, value, label]) => {
    const card = statCard(value, label, () => openFunnel(key));
    if (funnelStep === key) card.classList.add("is-on");
    cards.append(card);
  });
  body.append(cards);
  if (sets["sem-venda"].length) {
    const leak = el("button", "linkish", `${countLabel(sets["sem-venda"].length)} pagos ainda sem venda`);
    leak.type = "button";
    leak.addEventListener("click", () => openFunnel("sem-venda"));
    body.append(leak);
  }

  const journey = el("section", "admin-section");
  journey.append(el("h2", "", "Jornada da compra"), el("p", "", "Cada etapa é uma tela da pessoa. O número só existe quando o site já registra essa etapa."));
  const list = el("div", "admin-funnel");
  const base = Math.max(1, ...Object.values(sets).map((entry) => entry.length));
  FUNNEL_STEPS.forEach((step, index) => {
    const button = el("button", "admin-funnel-step");
    button.type = "button";
    const current = step.id === funnelJourneyId();
    button.classList.toggle("is-on", current);
    button.setAttribute("aria-pressed", String(current));
    button.append(el("span", "admin-funnel-index", String(index + 1).padStart(2, "0")));
    const copy = el("span", "admin-funnel-copy");
    copy.append(el("span", "admin-funnel-phase", step.phase), el("strong", "", step.title));
    if (step.bucket && sets[step.bucket].length && base) {
      const count = sets[step.bucket].length;
      const track = el("span", "admin-funnel-track");
      const bar = el("span", "");
      bar.style.width = `${Math.min(100, Math.max(8, Math.round((count / base) * 100)))}%`;
      track.append(bar);
      copy.append(track);
    }
    button.append(copy);
    const side = el("span", "admin-funnel-side");
    const measured = step.id === "vitrine" ? "admin-badge" : step.bucket ? "admin-badge" : "admin-badge is-weak";
    side.append(el("span", measured, step.bucket || step.id === "vitrine" ? "No ar" : "Ainda não"));
    if (step.bucket) {
      side.append(el("span", "admin-funnel-count", countLabel(sets[step.bucket].length)));
      const rate = step.bucket === "checkout"
        ? brl(funnelMoney(sets.checkout))
        : step.bucket === "pago"
          ? (funnelShare(sets.pago.length, sets.checkout.length) || "—")
          : step.bucket === "caixa"
            ? (funnelShare(sets.caixa.length, sets.pago.length) ? `${funnelShare(sets.caixa.length, sets.pago.length)} dos pagos` : "—")
            : "";
      if (rate) side.append(el("span", "admin-funnel-rate", rate));
    } else if (step.id === "vitrine") {
      side.append(el("span", "admin-funnel-rate", "sem contagem"));
    }
    button.append(side);
    button.addEventListener("click", () => openFunnel(step.id));
    list.append(button);
  });
  journey.append(list);
  body.append(journey, funnelDetail(sets));
}

function funnelDetail(sets) {
  const section = el("section", "admin-section");
  const step = FUNNEL_STEPS.find((item) => item.id === funnelJourneyId()) || FUNNEL_STEPS.find((item) => item.id === "pago");
  const title = funnelStep === "aberto" ? "Sem pagamento" : funnelStep === "sem-venda" ? "Pago e fora do caixa" : step.title;
  const today = funnelStep === "aberto"
    ? "O link foi criado e o pagamento ainda não entrou. Nos pedidos novos, o nome e o WhatsApp já estão no funil."
    : funnelStep === "sem-venda"
      ? "O pagamento foi confirmado e ainda não virou venda. O cliente não aparece no financeiro."
      : step.now;
  const upcoming = funnelStep === "aberto"
    ? "O checkout pede o contato antes do link. Quem não paga continua no funil, com WhatsApp para um retorno."
    : funnelStep === "sem-venda"
      ? "Pagamento confirmado já entra como venda, com o nome de quem comprou."
      : step.next;
  section.append(el("h2", "", title));
  const columns = el("div", "admin-funnel-detail");
  const todayBox = el("div");
  todayBox.append(el("h3", "", "Hoje"), el("p", "", today));
  const nextBox = el("div");
  nextBox.append(el("h3", "", "Na experiência"), el("p", "", upcoming));
  columns.append(todayBox, nextBox);
  section.append(columns);

  const key = funnelListKey();
  if (!key) return section;
  const records = sets[key] || [];
  if (key === "conta") {
    section.append(el("p", "", records.length ? countLabel(records.length) : "Nenhuma conta neste período."));
    if (!records.length) return section;
    section.append(financeTable(["Nome", "E-mail", "WhatsApp", "Desde"], records, (account) => {
      const tr = document.createElement("tr");
      tr.append(cellText(account.name), cellText(account.email), cellText(account.whatsapp), cellText(showDay(String(account.createdAt || "").slice(0, 10))));
      return tr;
    }));
    return section;
  }
  if (key === "carrinho") {
    section.append(el("p", "", records.length ? countLabel(records.length) : "Nenhum carrinho com peça neste período."));
    if (!records.length) return section;
    section.append(financeTable(["Peças", "E-mail", "Atualizado"], records, (cart) => {
      const tr = document.createElement("tr");
      tr.append(cellText(countLabel(cart.pieces)), cellText(cart.email), cellText(showDay(String(cart.updatedAt || "").slice(0, 10))));
      return tr;
    }));
    return section;
  }
  section.append(el("p", "", records.length ? `${countLabel(records.length)} · ${brl(funnelMoney(records))}` : "Nenhum pedido nesta etapa."));
  if (!records.length) return section;
  section.append(financeTable(["Data", "Peça", "Cor", "Valor", "Pagamento", "Caixa"], records, (order) => {
    const tr = document.createElement("tr");
    const sale = saleForOrder(order.orderNsu);
    tr.append(
      cellText(showDay(String(order.paidAt || order.createdAt || "").slice(0, 10))),
      cellText(order.code),
      cellText(order.color),
      cellMoney((Number(order.cents) || 0) / 100),
      cellText(order.paid ? (order.method === "pix" ? "Pix" : order.method === "credit_card" ? "Cartão" : "Pago") : "Em aberto"),
      cellText(sale ? "Lançada" : "—")
    );
    tr.addEventListener("click", () => openOrder(order.orderNsu));
    return tr;
  }));
  return section;
}

function stageForm(order) {
  const form = el("form");
  const select = document.createElement("select");
  [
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
  ].forEach(([value, label]) => select.append(new Option(label, value)));
  select.value = order.stage || (order.paid ? "pago" : "aberto");
  const lens = document.createElement("input");
  lens.type = "number";
  lens.min = "0";
  lens.step = "0.01";
  lens.placeholder = "Valor da lente";
  lens.value = order.lensCents ? (order.lensCents / 100).toFixed(2) : "";
  const deadline = document.createElement("input");
  deadline.type = "date";
  deadline.value = order.deadline || "";
  const tracking = document.createElement("input");
  tracking.maxLength = 40;
  tracking.placeholder = "Código de rastreio";
  tracking.value = order.tracking || "";
  const button = el("button", "btn btn-dark", "Atualizar etapa");
  button.type = "submit";
  const message = el("p", "admin-status", "");
  const row = el("div", "admin-order");
  row.append(select, lens, deadline, tracking, button);
  form.append(el("p", "", "Etapa do pedido. Lente orçada pede valor. Laboratório pede prazo. Envio pede rastreio. Grau sem receita não avança."), row, message);
  if (order.warrantyUntil) form.append(el("p", "admin-meta", `Garantia da armação até ${order.warrantyUntil}.`));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    message.textContent = "";
    try {
      const payload = await api("/api/admin/orders/stage", {
        method: "POST",
        body: JSON.stringify({
          orderNsu: order.orderNsu,
          stage: select.value,
          lensCents: lens.value,
          deadline: deadline.value,
          tracking: tracking.value
        })
      });
      orders = payload.orders || orders;
      shopStats = payload.shop || shopStats;
      refreshOrders();
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
    }
  });
  return form;
}

function renderOrders(main) {
  const tools = el("div", "admin-tools");
  const linked = orders.filter((order) => saleForOrder(order.orderNsu)).length;
  tools.append(el("p", "admin-meta", `${countLabel(orders.length)} pedidos · ${countLabel(orders.length - linked)} sem venda`));
  const split = el("div", "admin-split");
  const primary = el("div", "admin-primary");
  const section = el("section", "admin-section");
  section.dataset.orderSection = "true";
  primary.append(section);
  split.append(primary, el("aside", "admin-drawer"));
  main.append(tools, split);
  refreshOrders();
}

function refreshOrders() {
  const section = document.querySelector("[data-order-section]");
  if (!section) {
    paint(true);
    return;
  }
  section.replaceChildren();
  section.append(el("h2", "", "Pedidos"), el("p", "", "O pagamento não muda preço nem estoque. Lançar como venda leva o valor para o caixa."));
  section.append(orders.length ? financeTable(["Data", "Armação", "Cor", "Valor", "Status", "Venda"], orders, (order) => {
    const tr = document.createElement("tr");
    if (order.orderNsu === orderFocus) tr.classList.add("admin-editing");
    const sale = saleForOrder(order.orderNsu);
    tr.append(cellText(showDay(String(order.createdAt || "").slice(0, 10))), cellText(order.code), cellText(order.color), cellMoney((Number(order.cents) || 0) / 100), cellText(order.stageLabel || (order.paid ? "Pago" : "Em aberto")), cellText(sale ? "Lançada" : "—"));
    tr.addEventListener("click", () => {
      orderFocus = order.orderNsu;
      writeHash(false);
      refreshOrders();
    });
    return tr;
  }) : el("p", "admin-empty", "Nenhum pagamento do site ainda."));
  const drawer = document.querySelector(".admin-drawer");
  const split = document.querySelector(".admin-split");
  const order = orders.find((item) => item.orderNsu === orderFocus);
  if (split) split.classList.toggle("no-drawer", !order);
  if (!drawer) return;
  drawer.hidden = !order;
  drawer.classList.toggle("is-open", Boolean(order));
  drawer.replaceChildren();
  if (!order) return;
  const sale = saleForOrder(order.orderNsu);
  const close = el("button", "linkish admin-close", "Fechar");
  close.type = "button";
  close.addEventListener("click", () => {
    orderFocus = "";
    writeHash(true);
    refreshOrders();
  });
  drawer.append(close, el("h2", "", order.code || "Pedido"), el("p", "admin-meta", order.orderNsu));
  drawer.append(el("p", "", `${showDay(String(order.createdAt || "").slice(0, 10))} · ${order.color || "sem cor"} · ${brl((Number(order.cents) || 0) / 100)}`));
  drawer.append(el("p", "", order.paid ? `Pago${order.method ? ` · ${order.method === "pix" ? "Pix" : "Cartão"}` : ""}` : "Ainda sem confirmação de pagamento."));
  if (order.stageLabel) drawer.append(el("p", "", order.stageLabel));
  if (order.customer) drawer.append(el("p", "", [order.customer.name, order.customer.whatsapp, order.customer.email].filter(Boolean).join(" · ")));
  if (order.deliveryLine) drawer.append(el("p", "", order.deliveryLine));
  (order.items || []).forEach((item) => {
    const label = [item.qty > 1 ? `${item.qty}×` : "", item.brand, item.name, item.code, item.color].filter(Boolean).join(" ");
    drawer.append(el("p", "", `${label}${item.lensLater ? " · lente a orçar" : ""} · ${brl(item.cents / 100)}`));
  });
  if (order.description) drawer.append(el("p", "", order.description));
  if (order.hasReceipt) {
    const photo = el("a", "btn btn-line", "Receita");
    photo.href = `/api/pedido/receita?orderNsu=${encodeURIComponent(order.orderNsu)}`;
    photo.target = "_blank";
    drawer.append(photo);
  }
  drawer.append(stageForm(order));
  if (order.receiptUrl) {
    const receipt = el("a", "btn btn-line", "Recibo");
    receipt.href = order.receiptUrl;
    receipt.target = "_blank";
    drawer.append(receipt);
  }
  if (sale) {
    const open = el("button", "btn btn-dark", "Abrir venda");
    open.type = "button";
    open.addEventListener("click", () => {
      view = "financeiro";
      financeBook = "vendas";
      financeDraft = clone(sale);
      financeDraft.kind = "venda";
      writeHash(false);
      paint(true);
    });
    drawer.append(open);
  } else {
    const launch = el("button", "btn btn-dark", "Lançar como venda");
    launch.type = "button";
    launch.addEventListener("click", () => {
      view = "financeiro";
      financeBook = "vendas";
      financeMonth = "tudo";
      financeLens = "";
      financeDraft = draftFromOrder(order);
      writeHash(false);
      paint(true);
    });
    drawer.append(launch);
  }
}

function lastCampaignDay(ends) {
  const match = String(ends || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return "";
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function endsFromLastDay(day) {
  const match = String(day || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T00:00:00-03:00`;
}

function renderStore(main) {
  if (!settingsDraft) {
    main.append(el("p", "", "Não consegui abrir as configurações da loja."));
    return;
  }
  const form = el("form", "admin-section");
  form.append(el("h2", "", "Campanha"), el("p", "", "O site e o pagamento usam o mesmo percentual e a mesma data."));
  const enabled = document.createElement("input");
  enabled.type = "checkbox";
  enabled.checked = settingsDraft.campaign.enabled !== false;
  enabled.addEventListener("change", () => { settingsDraft.campaign.enabled = enabled.checked; });
  const enabledRow = el("label", "admin-publish");
  enabledRow.append(enabled, document.createTextNode("Campanha ligada"));
  const percent = inputOf(settingsDraft.campaign.percent, (value) => { settingsDraft.campaign.percent = Number(value); }, "number");
  const until = document.createElement("input");
  until.type = "date";
  until.value = lastCampaignDay(settingsDraft.campaign.ends);
  until.addEventListener("input", () => { settingsDraft.campaign.ends = endsFromLastDay(until.value); });
  const phrase = document.createElement("textarea");
  phrase.rows = 3;
  phrase.maxLength = 300;
  phrase.value = settingsDraft.campaign.text || "";
  phrase.addEventListener("input", () => { settingsDraft.campaign.text = phrase.value; });
  const grid = el("div", "admin-grid");
  grid.append(field("Desconto %", percent), field("Último dia", until));
  form.append(enabledRow, el("p", "admin-meta", "Fora do último dia, o desconto não entra no site nem no pagamento."), grid, field("Frase no WhatsApp", phrase));
  form.append(el("h2", "", "WhatsApp e faixa"));
  const phone = inputOf(settingsDraft.whatsapp, (value) => { settingsDraft.whatsapp = value.replace(/\D/g, ""); });
  const waText = document.createElement("textarea");
  waText.rows = 2;
  waText.maxLength = 300;
  waText.value = settingsDraft.waText || "";
  waText.addEventListener("input", () => { settingsDraft.waText = waText.value; });
  const topbar = document.createElement("input");
  topbar.maxLength = 180;
  topbar.value = settingsDraft.topbar || "";
  topbar.addEventListener("input", () => { settingsDraft.topbar = topbar.value; });
  form.append(field("WhatsApp", phone), field("Frase padrão", waText), field("Faixa do topo", topbar));
  form.append(el("h2", "", "Destaques"), el("p", "", "Até 8 armações na home, nesta ordem."));
  const featured = el("div");
  featured.dataset.featured = "true";
  form.append(featured);
  form.append(el("h2", "", "Coleções na vitrine"), el("p", "", "A ordem vira a ordem dos filtros na loja."));
  const groups = el("div");
  groups.dataset.groups = "true";
  form.append(groups);
  form.append(el("h2", "", "Banners da home"), el("p", "", "Cada linha vira um slide, depois da campanha de desconto. Fora da data, o slide some."));
  const banners = el("div");
  banners.dataset.banners = "true";
  form.append(banners);
  const actions = el("div", "admin-form-actions");
  const save = el("button", "btn btn-dark", "Salvar loja");
  save.type = "submit";
  const message = el("p", "admin-status", "");
  actions.append(save, message);
  form.append(actions);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    message.textContent = "Salvando…";
    try {
      const payload = await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ settings: settingsDraft }) });
      settings = payload.settings;
      settingsDraft = clone(settings);
      message.textContent = "Loja atualizada.";
      paintFeatured(featured);
      paintGroups(groups);
    } catch (error) {
      message.textContent = error.message;
    }
    save.disabled = false;
  });
  main.append(form);
  paintFeatured(featured);
  paintGroups(groups);
  paintBanners(banners);
}

function paintFeatured(host) {
  host.replaceChildren();
  settingsDraft.featured.forEach((code, index) => {
    const row = el("div", "admin-order");
    const select = document.createElement("select");
    products.forEach((product) => select.append(new Option(`${product.code} · ${product.title || product.name || product.line || ""}`.trim(), product.code)));
    if (code && ![...select.options].some((option) => option.value === code)) select.append(new Option(code, code));
    select.value = code;
    select.addEventListener("change", () => { settingsDraft.featured[index] = select.value; });
    row.append(select, moveButtons(settingsDraft.featured, index, () => paintFeatured(host)));
    const remove = el("button", "linkish", "Tirar");
    remove.type = "button";
    remove.addEventListener("click", () => {
      settingsDraft.featured.splice(index, 1);
      paintFeatured(host);
    });
    row.append(remove);
    host.append(row);
  });
  if (settingsDraft.featured.length < 8) {
    const add = el("button", "btn btn-line", "Adicionar destaque");
    add.type = "button";
    add.addEventListener("click", () => {
      const first = products.find((product) => !settingsDraft.featured.includes(product.code));
      if (!first) return;
      settingsDraft.featured.push(first.code);
      paintFeatured(host);
    });
    host.append(add);
  }
}

function paintGroups(host) {
  host.replaceChildren();
  settingsDraft.groups.forEach((name, index) => {
    const row = el("div", "admin-order");
    const input = document.createElement("input");
    input.value = name;
    input.maxLength = 40;
    input.addEventListener("input", () => { settingsDraft.groups[index] = input.value; });
    row.append(input, moveButtons(settingsDraft.groups, index, () => paintGroups(host)));
    const remove = el("button", "linkish", "Tirar");
    remove.type = "button";
    remove.addEventListener("click", () => {
      settingsDraft.groups.splice(index, 1);
      paintGroups(host);
    });
    row.append(remove);
    host.append(row);
  });
  const missing = [...new Set(products.map(collectionName))].filter((name) => !settingsDraft.groups.includes(name));
  if (missing.length) {
    const select = document.createElement("select");
    missing.forEach((name) => select.append(new Option(name, name)));
    const add = el("button", "btn btn-line", "Incluir coleção");
    add.type = "button";
    add.addEventListener("click", () => {
      settingsDraft.groups.push(select.value);
      paintGroups(host);
    });
    const row = el("div", "admin-order");
    row.append(select, add);
    host.append(row);
  }
}

function paintBanners(host) {
  host.replaceChildren();
  if (!Array.isArray(settingsDraft.banners)) settingsDraft.banners = [];
  settingsDraft.banners.forEach((banner, index) => {
    const row = el("div", "admin-order");
    const label = document.createElement("input");
    label.value = banner.label || "";
    label.placeholder = "Rótulo";
    label.maxLength = 40;
    label.addEventListener("input", () => { banner.label = label.value; });
    const title = document.createElement("input");
    title.value = banner.title || "";
    title.placeholder = "Título";
    title.maxLength = 80;
    title.addEventListener("input", () => { banner.title = title.value; });
    const copy = document.createElement("input");
    copy.value = banner.text || "";
    copy.placeholder = "Texto";
    copy.maxLength = 180;
    copy.addEventListener("input", () => { banner.text = copy.value; });
    const wa = document.createElement("input");
    wa.value = banner.waText || "";
    wa.placeholder = "Frase do WhatsApp";
    wa.maxLength = 300;
    wa.addEventListener("input", () => { banner.waText = wa.value; });
    const href = document.createElement("input");
    href.value = banner.href || "";
    href.placeholder = "/oculos-de-sol";
    href.maxLength = 180;
    href.addEventListener("input", () => { banner.href = href.value; });
    const ends = document.createElement("input");
    ends.type = "date";
    ends.value = String(banner.ends || "").slice(0, 10);
    ends.addEventListener("input", () => { banner.ends = ends.value ? `${ends.value}T23:59:59-03:00` : ""; });
    const enabled = document.createElement("input");
    enabled.type = "checkbox";
    enabled.checked = banner.enabled !== false;
    enabled.addEventListener("change", () => { banner.enabled = enabled.checked; });
    const remove = el("button", "linkish", "Tirar");
    remove.type = "button";
    remove.addEventListener("click", () => {
      settingsDraft.banners.splice(index, 1);
      paintBanners(host);
    });
    row.append(enabled, label, title, copy, wa, href, ends, remove);
    host.append(row);
  });
  if (settingsDraft.banners.length < 6) {
    const add = el("button", "btn btn-line", "Adicionar banner");
    add.type = "button";
    add.addEventListener("click", () => {
      settingsDraft.banners.push({ label: "", title: "Nova campanha", text: "", href: "/oculos-de-sol", waText: "", enabled: true, ends: "" });
      paintBanners(host);
    });
    host.append(add);
  }
}

function moveButtons(list, index, redraw) {
  const wrap = el("span");
  const up = el("button", "linkish", "Subir");
  up.type = "button";
  up.disabled = index === 0;
  up.addEventListener("click", () => {
    const [item] = list.splice(index, 1);
    list.splice(index - 1, 0, item);
    redraw();
  });
  const down = el("button", "linkish", "Descer");
  down.type = "button";
  down.disabled = index === list.length - 1;
  down.addEventListener("click", () => {
    const [item] = list.splice(index, 1);
    list.splice(index + 1, 0, item);
    redraw();
  });
  wrap.append(up, down);
  return wrap;
}

async function openPanel() {
  const data = await api("/api/admin/products");
  products = data.products || [];
  const [book, orderBook, storeSettings] = await Promise.all([
    api("/api/admin/finance").catch(() => null),
    api("/api/admin/orders").catch(() => ({ orders: [] })),
    api("/api/admin/settings").catch(() => null)
  ]);
  finance = book;
  orders = orderBook.orders || [];
  shopStats = orderBook.shop || { accounts: [], carts: [] };
  settings = storeSettings ? storeSettings.settings : null;
  settingsDraft = settings ? clone(settings) : null;
  ready = true;
  applyHash();
  paint(true);
  writeHash(true);
}

window.addEventListener("popstate", onRoute);
window.addEventListener("hashchange", onRoute);

api("/api/admin/session").then(openPanel).catch(() => paintLogin());
