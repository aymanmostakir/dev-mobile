import React, { useState } from "react";
import { Text, View, Alert } from "react-native";
import { Page, Btn, Field, s, green } from "../components/ui";
import { configured, login } from "../services/firebase";
import { useStore } from "../context/Store";
import { enableAlerts } from "../services/alerts";
export function Account({ open, run }) {
  const [register, toggle] = useState(false),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  return (
    <Page>
      <Text
        style={{
          color: green,
          fontWeight: "900",
          letterSpacing: 3,
          marginTop: 32,
        }}
      >
        STOCKPILOT
      </Text>
      <Text style={s.title}>
        {register ? "Créer un compte" : "Mon commerce"}
      </Text>
      {configured ? (
        <View style={s.card}>
          <Field
            label="Adresse e-mail"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Field
            label="Mot de passe"
            placeholder="6 caractères minimum"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <Btn
            title={register ? "Créer mon compte" : "Se connecter"}
            onPress={() =>
              run(async () =>
                open(await login(email.trim(), password, register)),
              )
            }
          />
          <Btn
            light
            title={register ? "Déjà inscrit ? Se connecter" : "Créer un compte"}
            onPress={() => toggle(!register)}
          />
        </View>
      ) : (
        <Text style={s.label}>
          Les comptes nécessitent la configuration Firebase. La démo reste sur
          ce téléphone et est accessible sans mot de passe.
        </Text>
      )}
      <Btn
        light
        title="Ouvrir la démo locale"
        onPress={() => run(() => open({ demo: true }))}
      />
    </Page>
  );
}
export function Profile() {
  const { user, db, save, exit, run, write } = useStore();
  const [name, set] = useState(db.name);
  return (
    <Page>
      <Text style={s.title}>{user.email || "Démo locale"}</Text>
      <Field label="Nom du commerce" value={name} onChangeText={set} />
      <Btn
        title="Enregistrer le profil"
        onPress={() =>
          save({ ...db, name: name.trim() }, () =>
            Alert.alert("Profil enregistré"),
          )
        }
      />
      <Text style={s.label}>
        Une notification locale est envoyée quand un produit passe sous son
        seuil ou tombe à zéro.
      </Text>
      <Btn
        light
        title={
          db.alerts
            ? "Désactiver les notifications"
            : "Activer les notifications"
        }
        onPress={() =>
          run(async () => {
            if (!db.alerts) await enableAlerts();
            await write({ ...db, alerts: !db.alerts });
          })
        }
      />
      <Btn danger title="Se déconnecter" onPress={exit} />
    </Page>
  );
}
