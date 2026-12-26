import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
const keys = new Map(),
  data = new Map();
mock.module("expo-crypto", {
  namedExports: {
    CryptoDigestAlgorithm: { SHA256: "sha256" },
    digestStringAsync: (a, s) => createHash(a).update(s).digest("hex"),
    getRandomBytesAsync: randomBytes,
  },
});
mock.module("expo-secure-store", {
  namedExports: {
    getItemAsync: (k) => keys.get(k) ?? null,
    setItemAsync: (k, v) => keys.set(k, v),
    deleteItemAsync: (k) => keys.delete(k),
  },
});
mock.module("@react-native-async-storage/async-storage", {
  defaultExport: {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
  },
});
const { login, logout, restore, inventory } =
  await import("../src/services/local.js");
test("session locale et inventaires séparés", async () => {
  const a = await login("A@example.org", "exemple1", true);
  assert.deepEqual(await restore(), a);
  await inventory(a, { products: [1] });
  await logout();
  assert.equal(await restore(), null);
  await assert.rejects(login(a.email, "incorrect", false));
  await assert.rejects(login(a.email, "exemple1", true));
  const b = await login("b@example.org", "exemple2", true);
  assert.equal(await inventory(b), null);
  assert.equal(await inventory({ demo: true }), null);
  assert.deepEqual(await inventory(await login(a.email, "exemple1", false)), {
    products: [1],
  });
});
