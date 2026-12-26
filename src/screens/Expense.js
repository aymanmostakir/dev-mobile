// Formulaire de dépense : création, correction et suppression.
import React, { useState } from "react";
import { Text, Alert } from "react-native";
import { useStore } from "../context/Store";
import { s, Page, Btn, Field } from "../components/ui";
import { saveExpense, removeExpense, day } from "../utils/sales";
export default function Expense({ route, navigation }) {
  const { db, save } = useStore();
  const old = (db.expenses || []).find((e) => e.id === route.params?.id);
  const [form, set] = useState(
    old
      ? {
          ...old,
          amount: String(old.amount).replace(".", ","),
          day: day(old.date),
        }
      : { label: "", amount: "", day: day(new Date()), purchase: false },
  );
  function submit() {
    try {
      save(saveExpense(db, form), () => navigation.goBack());
    } catch (e) {
      Alert.alert("Vérifiez les champs", e.message);
    }
  }
  function remove() {
    Alert.alert("Confirmer la suppression", old.label, [
      { text: "Annuler" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () =>
          save(removeExpense(db, old.id), () => navigation.goBack()),
      },
    ]);
  }
  return (
    <Page>
      <Field
        label="Libellé"
        placeholder="Loyer, électricité…"
        autoCapitalize="sentences"
        value={form.label}
        onChangeText={(label) => set({ ...form, label })}
      />
      <Field
        label="Montant (MAD)"
        keyboardType="decimal-pad"
        value={form.amount}
        onChangeText={(amount) => set({ ...form, amount })}
      />
      <Field
        label="Date (JJ/MM/AAAA)"
        keyboardType="numbers-and-punctuation"
        value={form.day}
        onChangeText={(value) => set({ ...form, day: value })}
      />
      <Btn
        light={!form.purchase}
        title={(form.purchase ? "✓ " : "") + "Achat de marchandises"}
        onPress={() => set({ ...form, purchase: !form.purchase })}
      />
      <Text style={s.label}>
        Un achat de marchandises n’est pas déduit du résultat : son coût est
        déjà compté dans le coût des articles vendus.
      </Text>
      <Btn title="Enregistrer" onPress={submit} />
      {!!old && <Btn light danger title="Supprimer" onPress={remove} />}
    </Page>
  );
}
