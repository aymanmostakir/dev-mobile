import * as SecureStore from "expo-secure-store";

const project = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
const key = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
export const configured = Boolean(project && key);
const sessionKey = "stockpilot." + (project || "offline");
const errors = {
  INVALID_REFRESH_TOKEN: "Session expirée. Reconnectez-vous.",
  TOKEN_EXPIRED: "Session expirée. Reconnectez-vous.",
  INVALID_API_KEY: "Vérifiez la configuration Firebase.",
  ABORTED: "Données modifiées ailleurs. Actualisez avant de réessayer.",
  EMAIL_EXISTS: "Cette adresse est déjà utilisée.",
  INVALID_LOGIN_CREDENTIALS: "Adresse ou mot de passe incorrect.",
  INVALID_PASSWORD: "Mot de passe incorrect.",
  EMAIL_NOT_FOUND: "Compte introuvable.",
  USER_DISABLED: "Ce compte est désactivé.",
  OPERATION_NOT_ALLOWED: "Activez Email/Password dans Firebase.",
  TOO_MANY_ATTEMPTS_TRY_LATER: "Trop de tentatives. Réessayez plus tard.",
  PERMISSION_DENIED: "Accès refusé. Vérifiez les règles Firestore.",
  FAILED_PRECONDITION: "Le stock a changé. Actualisez avant de réessayer.",
  ALREADY_EXISTS: "Le stock a changé. Actualisez avant de réessayer.",
};
async function request(url, options, missing = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const data = await response.json();
    if (
      missing &&
      response.status === 404 &&
      data.error?.message?.toLowerCase().includes("document")
    )
      return null;
    if (!response.ok) {
      const code = data.error?.message?.split(" : ")[0];
      throw new Error(
        errors[code] ||
          errors[data.error?.status] ||
          "Firebase : " + (code || response.status),
      );
    }
    return data;
  } catch (e) {
    if (e.name === "AbortError" || e instanceof TypeError)
      throw new Error("Connexion impossible. Vérifiez le réseau et réessayez.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
const post = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
async function remember(session) {
  await SecureStore.setItemAsync(sessionKey, session.refreshToken);
  return {
    uid: session.localId,
    email: session.email,
    token: session.idToken,
    expires: Date.now() + 3300000,
  };
}
export async function login(email, password, register) {
  if (!configured) throw new Error("Configuration Firebase manquante.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6)
    throw new Error(
      "Adresse invalide ou mot de passe de moins de 6 caractères.",
    );
  return remember(
    await request(
      "https://identitytoolkit.googleapis.com/v1/accounts:" +
        (register ? "signUp" : "signInWithPassword") +
        "?key=" +
        key,
      post({ email, password, returnSecureToken: true }),
    ),
  );
}
export const logout = () => SecureStore.deleteItemAsync(sessionKey);
export async function restore() {
  const refresh = await SecureStore.getItemAsync(sessionKey);
  if (!refresh || !configured) return null;
  const result = await request(
    "https://securetoken.googleapis.com/v1/token?key=" + key,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body:
        "grant_type=refresh_token&refresh_token=" + encodeURIComponent(refresh),
    },
  );
  const { users } = await request(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + key,
    post({ idToken: result.id_token }),
  );
  return remember({
    ...users[0],
    idToken: result.id_token,
    refreshToken: result.refresh_token,
  });
}

async function documentPath(user) {
  if (!configured || !user.uid || !user.token)
    throw Error("Session Firebase indisponible.");
  if (Date.now() > user.expires) {
    const fresh = await restore();
    if (fresh?.uid !== user.uid) throw new Error("Reconnectez-vous.");
    Object.assign(user, fresh);
  }
  // Une précondition protège les modifications faites sur un autre appareil.
  const path =
    "https://firestore.googleapis.com/v1/projects/" +
    project +
    "/databases/(default)/documents/inventories/" +
    user.uid;
  return path;
}
export async function cloudPhoto(user, id, value) {
  const url = (await documentPath(user)) + "/photos/" + id;
  const doc = await request(url, {
    method: value === null ? "DELETE" : value ? "PATCH" : "GET",
    headers: {
      Authorization: "Bearer " + user.token,
      "Content-Type": "application/json",
    },
    body: value
      ? JSON.stringify({ fields: { jpeg: { stringValue: value } } })
      : undefined,
  });
  return doc.fields?.jpeg.stringValue;
}
export async function inventory(user, next, version) {
  const path = await documentPath(user);
  const condition = version
    ? "updateTime=" + encodeURIComponent(version)
    : "exists=false";
  const doc = await request(
    path + (next ? "?currentDocument." + condition : ""),
    {
      method: next ? "PATCH" : "GET",
      headers: {
        Authorization: "Bearer " + user.token,
        "Content-Type": "application/json",
      },
      body: next
        ? JSON.stringify({
            fields: { inventory: { stringValue: JSON.stringify(next) } },
          })
        : undefined,
    },
    !next,
  );
  return {
    data: doc ? JSON.parse(doc.fields.inventory.stringValue) : null,
    version: doc?.updateTime,
  };
}
