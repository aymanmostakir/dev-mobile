export const empty = {
  name: "",
  categories: [],
  products: [],
  alerts: false,
  sales: [],
  expenses: [],
};
export const demo = {
  ...empty,
  name: "Épicerie Atlas",
  categories: ["Boissons", "Épicerie"],
  products: [
    {
      id: "1",
      name: "Thé vert 200 g",
      category: "Épicerie",
      barcode: "",
      price: 24,
      cost: 18,
      quantity: 12,
      min: 4,
    },
    {
      id: "2",
      name: "Eau minérale 1 L",
      category: "Boissons",
      barcode: "",
      price: 6,
      cost: 4,
      quantity: 8,
      min: 5,
    },
    {
      id: "3",
      name: "Café moulu",
      category: "Épicerie",
      barcode: "",
      price: 35,
      cost: 28,
      quantity: 0,
      min: 3,
    },
  ],
};
export const low = (p) => p.quantity <= p.min;
function integer(value) {
  if (
    !/^\d+$/.test(String(value).trim()) ||
    !Number.isSafeInteger(Number(value))
  )
    throw Error("Saisissez une quantité entière positive ou nulle.");
  return Number(value);
}
export function saveProduct(db, input) {
  const name = input.name.trim(),
    barcode = input.barcode.trim(),
    price = String(input.price).trim().replace(",", "."),
    cost = String(input.cost ?? "")
      .trim()
      .replace(",", ".");
  if (!name) throw Error("Le nom du produit est obligatoire.");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(price))
    throw Error("Prix invalide. Exemple : 12,50");
  // Coût d'achat facultatif, utilisé pour la marge du bilan.
  if (cost && !/^\d{1,9}(\.\d{1,2})?$/.test(cost))
    throw Error("Coût d’achat invalide. Exemple : 4,50");
  if (
    barcode &&
    db.products.some((p) => p.id !== input.id && p.barcode === barcode)
  )
    throw Error("Code-barres déjà utilisé.");
  if (input.category && !db.categories.includes(input.category))
    throw Error("Catégorie inconnue.");
  const product = {
    ...input,
    id: input.id || String(Date.now()),
    name,
    barcode,
    price: Number(price),
    cost: cost ? Number(cost) : 0,
    quantity: integer(input.quantity),
    min: integer(input.min),
  };
  return {
    ...db,
    products: [product, ...db.products.filter((p) => p.id !== product.id)],
  };
}
export function move(db, p, value, sign) {
  const n = integer(value);
  if (!n || ![1, -1].includes(sign))
    throw Error("Saisissez une quantité supérieure à zéro.");
  if (p.quantity + n * sign < 0) throw Error("Stock insuffisant.");
  return saveProduct(db, { ...p, quantity: p.quantity + n * sign });
}
export function category(db, old, value, photo) {
  const name = value?.trim();
  if (value !== null && !name) throw Error("Nom obligatoire.");
  if (
    name &&
    db.categories.some(
      (c) => c !== old && c.toLowerCase() === name.toLowerCase(),
    )
  )
    throw Error("Cette catégorie existe déjà.");
  return {
    ...db,
    categoryPhotos: Object.fromEntries([
      ...Object.entries(db.categoryPhotos || {}).filter(([key]) => key !== old),
      ...(name && (photo === undefined ? db.categoryPhotos?.[old] : photo)
        ? [[name, photo === undefined ? db.categoryPhotos[old] : photo]]
        : []),
    ]),
    categories: [
      ...db.categories.filter((c) => c !== old),
      ...(name ? [name] : []),
    ],
    products: db.products.map((p) =>
      old && p.category === old ? { ...p, category: name || "" } : p,
    ),
  };
}
