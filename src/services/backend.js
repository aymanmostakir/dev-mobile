import * as cloud from "./firebase.js";
import * as local from "./local.js";
export const configured = cloud.configured;

// Un compte distant ne doit jamais basculer sur un inventaire local en cas de panne.
export async function login(email, password, register, online) {
  const user = await (online ? cloud : local).login(email, password, register);
  await (online ? local : cloud).logout();
  return { ...user, online };
}
export async function restore() {
  const user = configured ? await cloud.restore() : null;
  return user ? { ...user, online: true } : local.restore();
}
export async function logout() {
  await Promise.all([local.logout(), cloud.logout()]);
}
export async function inventory(user, next, version) {
  if (user.online) return cloud.inventory(user, next, version);
  return { data: await local.inventory(user, next) };
}
