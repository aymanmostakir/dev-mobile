import * as secure from "expo-secure-store";
import * as crypto from "expo-crypto";
import bcrypt from "bcryptjs";
import storage from "@react-native-async-storage/async-storage";
const session = "stockpilot.session.local.v1";
export async function login(address, password, register) {
  const email = address.trim().toLowerCase();
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 6 ||
    bcrypt.truncates(password)
  )
    throw Error(
      "Vérifiez l’adresse et le mot de passe (6 caractères minimum, 72 octets maximum).",
    );
  const uid = await crypto.digestStringAsync(
    crypto.CryptoDigestAlgorithm.SHA256,
    email,
  );
  const key = "stockpilot.account." + uid;
  const hash = await secure.getItemAsync(key);
  if (register) {
    if (hash) throw Error("Compte déjà enregistré sur cet appareil.");
    const bytes = await crypto.getRandomBytesAsync(16);
    const salt = "$2b$10$" + bcrypt.encodeBase64(Array.from(bytes), 16);
    await secure.setItemAsync(key, await bcrypt.hash(password, salt));
  } else if (!hash || !(await bcrypt.compare(password, hash)))
    throw Error("Adresse ou mot de passe incorrect.");
  const user = { email, uid };
  await secure.setItemAsync(session, JSON.stringify(user));
  return user;
}
export const logout = () => secure.deleteItemAsync(session);
export async function restore() {
  return JSON.parse(await secure.getItemAsync(session));
}
export async function inventory(user, next) {
  const key = user.demo ? "stockpilot.demo.v1" : "stockpilot.local." + user.uid;
  if (next) await storage.setItem(key, JSON.stringify(next));
  return next || JSON.parse(await storage.getItem(key));
}
