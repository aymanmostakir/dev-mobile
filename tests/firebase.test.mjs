import { test, mock } from "node:test";
import assert from "node:assert/strict";
process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID = "test";
process.env.EXPO_PUBLIC_FIREBASE_API_KEY = "test";
let stored = null;
mock.module("expo-secure-store", {
  namedExports: {
    setItemAsync: async (k, v) => {
      stored = v;
    },
    getItemAsync: async () => stored,
    deleteItemAsync: async () => {
      stored = null;
    },
  },
});
mock.module("@react-native-async-storage/async-storage", { defaultExport: {} });
const { login, restore, logout, inventory } =
  await import("../src/services/firebase.js");
const reply = (data, status = 200) => Response.json(data, { status });
test("session simulée : validation, jeton, restauration, déconnexion", async () => {
  await assert.rejects(login("a", "x", true));
  global.fetch = async () =>
    reply({ localId: "1", idToken: "id", refreshToken: "refresh" });
  await login("test@example.org", "pass123", true);
  assert.equal(stored, "refresh");
  global.fetch = async (url) =>
    url.includes("securetoken")
      ? reply({ id_token: "new", refresh_token: "renewed" })
      : reply({ users: [{ localId: "1" }] });
  assert.equal((await restore()).token, "new");
  await logout();
  assert.equal(await restore(), null);
});
test("Firestore simulé : premier accès, écriture et conflit", async () => {
  const user = { uid: "abc", token: "jwt", expires: Infinity };
  global.fetch = async () =>
    reply({ error: { message: "Document not found" } }, 404);
  assert.equal((await inventory(user)).data, null);
  global.fetch = async (url, options) => {
    assert.ok(url.endsWith("/inventories/abc?currentDocument.exists=false"));
    assert.equal(options.headers.Authorization, "Bearer jwt");
    return reply({ ...JSON.parse(options.body), updateTime: "v1" });
  };
  const db = { products: [] };
  assert.deepEqual(await inventory(user, db), { data: db, version: "v1" });
  global.fetch = async () =>
    reply({ error: { status: "FAILED_PRECONDITION" } }, 400);
  await assert.rejects(inventory(user, db, "v1"), /Actualisez/);
});
test("Firestore conserve la version et les ventes lors de la mise à jour", async () => {
  const user = { uid: "abc", token: "jwt", expires: Infinity };
  const data = {
    products: [{ id: "1", quantity: 4 }],
    sales: [{ number: 1, total: 6 }],
    expenses: [],
  };
  global.fetch = async (url, opts) => {
    assert.ok(url.endsWith("currentDocument.updateTime=v1"));
    assert.equal(opts.method, "PATCH");
    return reply({ ...JSON.parse(opts.body), updateTime: "v2" });
  };
  assert.deepEqual(await inventory(user, data, "v1"), { data, version: "v2" });
});
test("Une panne réseau ne crée pas un stock vide", async () => {
  global.fetch = async () => {
    throw new TypeError("Network request failed");
  };
  await assert.rejects(
    inventory({ uid: "abc", token: "jwt", expires: Infinity }),
    /réseau/,
  );
});
