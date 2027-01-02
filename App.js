import React, { useEffect, useState, useRef } from "react";
import { ActivityIndicator, Alert, View, Text, Modal } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Store } from "./src/context/Store";
import { restore, logout, inventory } from "./src/services/backend";
import { preparePhotos, cleanPhotos } from "./src/services/photos";
import { notify } from "./src/services/alerts";
import { demo, empty } from "./src/utils/stock";
import { Account } from "./src/screens/Account";
import { Btn, s } from "./src/components/ui";
import Navigation from "./src/navigation/Navigation";
export default function App() {
  const [state, set] = useState(null),
    [busy, setBusy] = useState(true),
    [error, fail] = useState("");
  const lock = useRef(false);
  async function run(
    job,
    onError = (e) => Alert.alert("Action impossible", e.message),
  ) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await job();
    } catch (e) {
      onError(e);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function open(user, signingIn = false) {
    if (!user) return;
    const { data, version } = await inventory(user).catch(async (error) => {
      if (signingIn && user.online) await logout();
      throw error;
    });
    set({ user, version, db: data || (user.demo ? demo : empty) });
  }
  function start() {
    run(
      async () => {
        fail("");
        await open(await restore());
      },
      (e) => fail(e.message),
    );
  }
  useEffect(() => {
    start();
  }, []);
  function exit() {
    run(async () => {
      if (!state?.user.demo) await logout();
      set(null);
      fail("");
    });
  }
  async function write(next, done) {
    next = await preparePhotos(state.user, next);
    const { version } = await inventory(state.user, next, state.version);
    cleanPhotos(state.user, state.db, next);
    set({ ...state, version, db: next });
    done?.();
    try {
      await notify(state.db, next);
    } catch {
      Alert.alert(
        "Stock enregistré",
        "Notification indisponible sur cet appareil.",
      );
    }
  }
  const save = (next, done) => run(() => write(next, done));
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Store.Provider
        value={{
          ...state,
          run,
          save,
          write,
          exit,
          refresh: () => run(() => open(state.user)),
        }}
      >
        {state ? (
          <Navigation />
        ) : (
          <SafeAreaView style={{ flex: 1, backgroundColor: "#f3f7f5" }}>
            {error ? (
              <View style={s.page}>
                <Text>{error}</Text>
                <Btn title="Réessayer" onPress={start} />
                <Btn light title="Oublier la session" onPress={exit} />
              </View>
            ) : (
              <Account run={run} open={(user) => open(user, true)} />
            )}
          </SafeAreaView>
        )}
        <Modal transparent visible={busy} onRequestClose={() => {}}>
          <View
            style={{
              flex: 1,
              backgroundColor: "#ffffffbb",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="large" color="#096652" />
          </View>
        </Modal>
      </Store.Provider>
    </SafeAreaProvider>
  );
}
