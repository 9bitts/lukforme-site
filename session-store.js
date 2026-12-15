const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const FILE = path.join(DATA_DIR, "sessions.json");

function empty() {
  return { admin: 1, customers: {} };
}

function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, "utf8"));
    const customers = raw && raw.customers && typeof raw.customers === "object" ? raw.customers : {};
    const admin = Number(raw && raw.admin);
    return { admin: Number.isInteger(admin) && admin > 0 ? admin : 1, customers };
  } catch {
    return empty();
  }
}

function save(book) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = `${FILE}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(book)}\n`);
  fs.renameSync(temporary, FILE);
}

function adminVersion() {
  return load().admin;
}

function bumpAdmin() {
  const book = load();
  book.admin += 1;
  save(book);
  return book.admin;
}

function customerVersion(email) {
  const key = String(email || "").toLowerCase();
  const version = Number(load().customers[key]);
  return Number.isInteger(version) && version > 0 ? version : 1;
}

function bumpCustomer(email) {
  const key = String(email || "").toLowerCase();
  const book = load();
  const current = Number(book.customers[key]);
  book.customers[key] = (Number.isInteger(current) && current > 0 ? current : 1) + 1;
  save(book);
  return book.customers[key];
}

module.exports = {
  adminVersion,
  bumpAdmin,
  customerVersion,
  bumpCustomer
};
