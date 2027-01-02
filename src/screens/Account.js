import React, { useState } from "react";
import { Text, View, Alert } from "react-native";
import { Page, Btn, Field, s, Hero } from "../components/ui";
import { login, configured } from "../services/backend";
import { useStore } from "../context/Store";
import { enableAlerts } from "../services/alerts";
export function Account({ open, run }) {
  const [register, toggle] = useState(false),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState("");

  const [online, setOnline] = useState(configured);
  return (
    <Page>
      <Hero icon="box" label="STOCKPILOT" title="Mon commerce">
        <Text style={{ color: "#d6eee8", fontSize: 15, lineHeight: 22 }}>
          Suivez vos stocks, encaissez vos ventes et consultez votre bilan.
        </Text>
      </Hero>
      <View style={[s.card, { gap: 16 }]}>
        <Text style={s.title}>
          {register ? "Créer un compte" : "Connexion"}
        </Text>
        {configured && (
          <View style={s.row}>
            {[true, false].map((v) => (
              <Btn
                key={String(v)}
                title={v ? "Firebase" : "Sur cet appareil"}
                light={v !== online}
                onPress={() => {
                  setOnline(v);
                  setPassword("");
                }}
              />
            ))}
          </View>
        )}
        <Text style={s.label}>
          {online
            ? "Données en ligne • Connexion Internet requise"
            : "Compte local • Données sur cet appareil uniquement"}
        </Text>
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
              open(await login(email.trim(), password, register, online)),
            )
          }
        />
        <Btn
          light
          title={register ? "Déjà inscrit ? Se connecter" : "Créer un compte"}
          onPress={() => toggle(!register)}
        />
      </View>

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
      <Hero
        icon="user"
        label={user.online ? "FIREBASE" : user.demo ? "DÉMO" : "COMPTE LOCAL"}
        title={db.name || "Mon commerce"}
      >
        <Text style={{ color: "white" }}>{user.email || "Démonstration"}</Text>
      </Hero>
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
