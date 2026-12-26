// Règles métier des ventes, dépenses et du bilan.
// Fonctions pures : elles reçoivent l'inventaire (db) et renvoient une copie modifiée.
import { move } from "./stock.js";

// ---------- Formatage ----------
export const round = (n) => Math.round(n * 100) / 100;
export const money = (n) => round(n).toFixed(2).replace(".", ",") + " MAD";
const pad = (n) => String(n).padStart(2, "0");
// Date locale au format JJ/MM/AAAA
export function day(iso) {
  const d = new Date(iso);
  return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
}
export function hour(iso) {
  const d = new Date(iso);
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
}
export const invoiceNumber = (sale) => String(sale.number).padStart(3, "0");
const sum = (items, value) => items.reduce((total, x) => total + value(x), 0);

// ---------- Panier ----------
// Le panier est un objet { idProduit: quantité }.
// Les produits supprimés du catalogue entre-temps sont ignorés.
export function cartLines(db, cart) {
  return Object.entries(cart)
    .map(([id, quantity]) => ({
      product: db.products.find((p) => p.id === id),
      quantity,
    }))
    .filter((line) => line.product);
}
export const cartTotal = (lines) =>
  round(sum(lines, (l) => l.product.price * l.quantity));

// Valide le panier : vérifie tous les stocks, déduit toutes les quantités
// et enregistre une seule vente. Si une ligne échoue, une erreur est levée
// et l'inventaire d'origine n'est pas modifié.
export function checkout(db, cart, date = new Date()) {
  const lines = cartLines(db, cart);
  if (!lines.length) throw Error("Le panier est vide.");
  let next = db;
  for (const { product, quantity } of lines) {
    const current = next.products.find((p) => p.id === product.id);
    try {
      next = move(next, current, quantity, -1);
    } catch (e) {
      throw Error(product.name + " : " + e.message);
    }
  }
  const sales = db.sales || [];
  const sale = {
    id: String(date.getTime()),
    number: sales.reduce((max, s) => Math.max(max, s.number), 0) + 1,
    date: date.toISOString(),
    // Prix et coût figés : la facture ne change pas si le catalogue change.
    lines: lines.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      quantity,
      price: product.price,
      cost: product.cost || 0,
    })),
    total: cartTotal(lines),
  };
  return { db: { ...next, sales: [sale, ...sales] }, sale };
}

// ---------- Dépenses ----------
// Transforme « 26/12/2026 » en date ISO (midi, heure locale).
export function parseDay(text) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(text).trim());
  const d = m && new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12);
  if (!d || d.getDate() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1)
    throw Error("Date invalide. Exemple : 26/12/2026");
  return d.toISOString();
}
export function saveExpense(db, input) {
  const label = input.label.trim(),
    amount = String(input.amount).trim().replace(",", ".");
  if (!label) throw Error("Le libellé est obligatoire.");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(amount) || Number(amount) === 0)
    throw Error("Montant invalide. Exemple : 150,00");
  const expense = {
    // Horodatage + suffixe aléatoire : deux saisies rapides n'ont pas le même id.
    id: input.id || Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    label,
    amount: Number(amount),
    date: parseDay(input.day),
    // Achat de marchandises : déjà compté dans le coût des articles vendus.
    purchase: Boolean(input.purchase),
  };
  const others = (db.expenses || []).filter((e) => e.id !== expense.id);
  return {
    ...db,
    expenses: [expense, ...others].sort((a, b) => b.date.localeCompare(a.date)),
  };
}
export const removeExpense = (db, id) => ({
  ...db,
  expenses: (db.expenses || []).filter((e) => e.id !== id),
});

// ---------- Bilan ----------
export const periods = {
  today: "Aujourd’hui",
  week: "7 jours",
  month: "Ce mois",
  all: "Tout",
};
// Début de la période (null = depuis toujours)
export function since(period, now = new Date()) {
  if (period === "today")
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === "week")
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  if (period === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
  return null;
}
// Résultat estimé = ventes − coût des articles vendus − dépenses hors achats
export function summary(db, period, now = new Date()) {
  const from = since(period, now);
  const inPeriod = (x) => !from || new Date(x.date) >= from;
  const sales = (db.sales || []).filter(inPeriod);
  const expenses = (db.expenses || []).filter(inPeriod);
  const lines = sales.flatMap((s) => s.lines);
  const revenue = round(sum(sales, (s) => s.total));
  const cost = round(sum(lines, (l) => l.cost * l.quantity));
  const purchases = round(
    sum(
      expenses.filter((e) => e.purchase),
      (e) => e.amount,
    ),
  );
  const charges = round(
    sum(
      expenses.filter((e) => !e.purchase),
      (e) => e.amount,
    ),
  );
  return {
    sales,
    expenses,
    revenue,
    cost,
    purchases,
    charges,
    result: round(revenue - cost - charges),
    missingCost: lines.some((l) => !l.cost),
  };
}
// Chiffre d'affaires des derniers jours, pour le graphique.
export function lastDays(db, count = 7, now = new Date()) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - (count - 1 - i),
    );
    const key = day(d);
    const total = sum(
      (db.sales || []).filter((s) => day(s.date) === key),
      (s) => s.total,
    );
    return { label: key.slice(0, 5), value: round(total) };
  });
}
