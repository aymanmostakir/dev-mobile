import test from "node:test";
import assert from "node:assert/strict";
import { demo, category, saveProduct, move, low } from "../src/utils/stock.js";
const p = demo.products[0];
test("prix décimal et conservation du zéro initial", () => {
  const next = saveProduct(demo, { ...p, barcode: "0123", price: "11,50" });
  assert.equal(next.products[0].price, 11.5);
  assert.equal(next.products[0].barcode, "0123");
  assert.throws(
    () => saveProduct(next, { ...demo.products[1], barcode: "0123" }),
    /déjà/,
  );
});
test("stock invalide refusé", () => {
  for (const q of [-1, "", "1.2", NaN])
    assert.throws(() => saveProduct(demo, { ...p, quantity: q }));
  assert.throws(() => move(demo, p, 13, -1), /insuffisant/);
});
test("entrée, sortie et seuil inclus", () => {
  const db = move(demo, p, 8, -1);
  assert.ok(low(db.products[0]));
  assert.ok(!low(move(db, db.products[0], 1, 1).products[0]));
  assert.equal(p.quantity, 12);
});
test("renommer et retirer une catégorie conserve ses produits", () => {
  const db = category(demo, "Épicerie", "Sec");
  assert.equal(db.products[0].category, "Sec");
  assert.throws(() => category(db, "", "sec"));
  const next = category(db, "Sec", null);
  assert.equal(next.products.length, 3);
  assert.equal(next.products[0].category, "");
});
test("photo de catégorie conservée au renommage puis retirée à la suppression", () => {
  const db = category(demo, "", "Fruits", "cover");
  const next = category(db, "Fruits", "Fruits frais");
  assert.deepEqual(next.categoryPhotos, { "Fruits frais": "cover" });
  assert.deepEqual(category(next, "Fruits frais", null).categoryPhotos, {});
});
test("la photo du produit suit les mouvements de stock", () => {
  const db = saveProduct(demo, { ...p, photo: "photo1" });
  assert.equal(move(db, db.products[0], 1, -1).products[0].photo, "photo1");
});
