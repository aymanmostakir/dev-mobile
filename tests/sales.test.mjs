import test from "node:test";
import assert from "node:assert/strict";
import {
  checkout,
  saveExpense,
  removeExpense,
  summary,
  since,
  lastDays,
  parseDay,
  money,
} from "../src/utils/sales.js";
import { saveProduct } from "../src/utils/stock.js";
const shop = {
  name: "Épicerie",
  categories: [],
  alerts: false,
  products: [
    {
      id: "eau",
      name: "Eau 1 L",
      category: "",
      barcode: "",
      price: 6,
      cost: 4,
      quantity: 8,
      min: 5,
    },
    {
      id: "the",
      name: "Thé vert",
      category: "",
      barcode: "",
      price: 24,
      cost: 18,
      quantity: 2,
      min: 1,
    },
  ],
};
const now = new Date(2026, 11, 26, 15);
test("scénario de référence : 3 bouteilles à 6 MAD", () => {
  const { db, sale } = checkout(shop, { eau: 3 }, now);
  assert.equal(sale.total, 18);
  assert.equal(money(sale.total), "18,00 MAD");
  const eau = db.products.find((p) => p.id === "eau");
  assert.equal(eau.quantity, 5);
  assert.ok(eau.quantity <= eau.min, "doit apparaître à réapprovisionner");
  assert.equal(db.sales.length, 1);
  assert.equal(sale.number, 1);
});
test("prix figés même si le catalogue change", () => {
  const { db, sale } = checkout(shop, { eau: 3 }, now);
  const changed = saveProduct(db, {
    ...db.products.find((p) => p.id === "eau"),
    price: "9",
  });
  assert.equal(changed.sales[0].lines[0].price, 6);
  assert.equal(sale.lines[0].cost, 4);
});
test("quantité excessive : rien n'est modifié", () => {
  assert.throws(
    () => checkout(shop, { eau: 1, the: 3 }),
    /Thé vert : Stock insuffisant/,
  );
  assert.equal(shop.products[0].quantity, 8);
  assert.equal(shop.sales, undefined);
  assert.throws(() => checkout(shop, {}), /vide/);
});
test("plusieurs lignes déduites ensemble et numéro suivant", () => {
  const first = checkout(shop, { eau: 1 }, now).db;
  const { db, sale } = checkout(first, { eau: 2, the: 2 }, now);
  assert.equal(sale.number, 2);
  assert.equal(sale.total, 60);
  assert.deepEqual(db.products.map((p) => p.quantity).sort(), [0, 5]);
});
test("dépenses : saisie, correction, refus, suppression", () => {
  let db = saveExpense(shop, {
    label: "Loyer",
    amount: "1500,50",
    day: "01/12/2026",
  });
  const id = db.expenses[0].id;
  assert.equal(db.expenses[0].amount, 1500.5);
  db = saveExpense(db, {
    id,
    label: "Loyer",
    amount: "1600",
    day: "01/12/2026",
  });
  assert.equal(db.expenses.length, 1);
  assert.equal(db.expenses[0].amount, 1600);
  assert.throws(
    () => saveExpense(db, { label: "X", amount: "-5", day: "01/12/2026" }),
    /Montant/,
  );
  assert.throws(
    () => saveExpense(db, { label: "", amount: "5", day: "01/12/2026" }),
    /libellé/,
  );
  assert.throws(() => parseDay("31/02/2026"), /Date invalide/);
  assert.equal(removeExpense(db, id).expenses.length, 0);
});
test("bilan : ventes − coût des ventes − dépenses hors achats", () => {
  let db = checkout(shop, { eau: 3 }, now).db;
  db = saveExpense(db, {
    label: "Électricité",
    amount: "5",
    day: "26/12/2026",
  });
  db = saveExpense(db, {
    label: "Achat eau",
    amount: "40",
    day: "26/12/2026",
    purchase: true,
  });
  const r = summary(db, "today", now);
  assert.equal(r.revenue, 18);
  assert.equal(r.cost, 12);
  assert.equal(r.charges, 5);
  assert.equal(r.purchases, 40);
  assert.equal(r.result, 1);
  assert.equal(r.missingCost, false);
  assert.equal(summary(db, "today", new Date(2026, 11, 27)).revenue, 0);
});
test("périodes et graphique des 7 derniers jours", () => {
  assert.equal(since("all", now), null);
  assert.equal(since("week", now).getDate(), 20);
  assert.equal(since("month", now).getDate(), 1);
  const db = checkout(shop, { eau: 3 }, now).db;
  const days = lastDays(db, 7, now);
  assert.equal(days.length, 7);
  assert.deepEqual(days[6], { label: "26/12", value: 18 });
  assert.equal(days[0].value, 0);
});
