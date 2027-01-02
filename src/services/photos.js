import storage from "@react-native-async-storage/async-storage";
import { randomUUID } from "expo-crypto";
import { cloudPhoto } from "./firebase";
const prefix = "data:image/jpeg;base64,";
export async function photo(user, id, value) {
  if (typeof id !== "string") return null;
  if (id.startsWith(prefix)) return id;
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const key = "stockpilot.photo." + (user.demo ? "demo" : user.uid) + "." + id;
  if (user.online) return cloudPhoto(user, id, value);
  if (value === null) return storage.removeItem(key);
  if (value) return storage.setItem(key, value);
  return storage.getItem(key);
}
// Seules les nouvelles photos du formulaire contiennent encore le JPEG.
export async function preparePhotos(user, db) {
  async function store(value) {
    if (!value?.startsWith(prefix)) return value;
    const id = randomUUID();
    await photo(user, id, value);
    return id;
  }
  const categoryPhotos = { ...db.categoryPhotos };
  for (const key of Object.keys(categoryPhotos))
    categoryPhotos[key] = await store(categoryPhotos[key]);
  const products = await Promise.all(
    db.products.map(async (p) =>
      p.photo ? { ...p, photo: await store(p.photo) } : p,
    ),
  );
  return { ...db, categoryPhotos, products };
}
function ids(db) {
  return new Set(
    [
      ...db.products.map((p) => p.photo),
      ...Object.values(db.categoryPhotos || {}),
    ].filter(Boolean),
  );
}
export function cleanPhotos(user, prev, next) {
  const kept = ids(next);
  for (const id of ids(prev))
    if (!kept.has(id))
      photo(user, id, null).catch(() =>
        console.warn("Nettoyage de photo indisponible"),
      );
}
