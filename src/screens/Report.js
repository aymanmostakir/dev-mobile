// Bilan : ventes, dépenses, résultat estimé, graphique et rapport PDF.
import React, { useState } from "react";
import { Text, View, Pressable, Alert } from "react-native";
import { useStore } from "../context/Store";
import { s, Page, Btn, green, red, Hero } from "../components/ui";
import BarChart from "../components/BarChart";
import { summary, periods, lastDays, money, day } from "../utils/sales";
import { low } from "../utils/stock";
import { reportHtml, sharePdf } from "../services/pdf";
function Line({ label, value, color }) {
  return (
    <View style={s.row}>
      <Text style={[s.label, { flex: 1 }]}>{label}</Text>
      <Text style={[s.strong, color && { color }]}>{value}</Text>
    </View>
  );
}
export default function Report({ navigation }) {
  const { db } = useStore();
  const [period, setPeriod] = useState("today");
  const [busy, setBusy] = useState(false);
  const r = summary(db, period);
  const lows = db.products.filter(low);
  async function exportPdf() {
    setBusy(true);
    try {
      await sharePdf(reportHtml(db.name, period, r));
    } catch (e) {
      Alert.alert("Export impossible", e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page>
      <View style={s.row}>
        {Object.entries(periods).map(([key, label]) => (
          <Btn
            key={key}
            light={period !== key}
            title={label}
            onPress={() => setPeriod(key)}
          />
        ))}
      </View>
      <Hero
        icon="trending-up"
        label={"RÉSULTAT ESTIMÉ • " + periods[period].toUpperCase()}
        title={money(r.result)}
      >
        <Text style={{ color: "#d7f8e8" }}>
          {r.sales.length} ventes / {money(r.revenue)} de chiffre d’affaires
        </Text>
      </Hero>
      <View style={s.card}>
        <Line
          label={"Ventes (" + r.sales.length + ")"}
          value={money(r.revenue)}
        />
        <Line label="Coût des articles vendus" value={"− " + money(r.cost)} />
        <Line label="Dépenses hors achats" value={"− " + money(r.charges)} />
        <Line
          label="Achats de marchandises (non déduits)"
          value={money(r.purchases)}
        />
        {r.missingCost && (
          <Text style={[s.label, { color: red }]}>
            Certains articles vendus n’ont pas de coût d’achat : la marge est
            surestimée.
          </Text>
        )}
      </View>
      <View style={s.card}>
        <Text style={s.strong}>Ventes des 7 derniers jours (MAD)</Text>
        <BarChart data={lastDays(db)} />
      </View>
      <View style={s.card}>
        <Text style={s.strong}>Stock faible</Text>
        <Text style={s.label}>
          {lows.length
            ? lows.map((p) => p.name + " (" + p.quantity + ")").join(", ")
            : "Aucun produit"}
        </Text>
      </View>
      <Btn
        title={busy ? "Génération…" : "Exporter le rapport PDF"}
        disabled={busy}
        onPress={exportPdf}
      />
      <View style={s.row}>
        <Text style={[s.title, { flex: 1, fontSize: 22 }]}>Dépenses</Text>
        <Btn title="+ Dépense" onPress={() => navigation.navigate("Dépense")} />
      </View>
      {r.expenses.length ? (
        r.expenses.map((e) => (
          <Pressable
            key={e.id}
            accessibilityRole="button"
            style={s.card}
            onPress={() => navigation.navigate("Dépense", { id: e.id })}
          >
            <Line
              label={e.label + (e.purchase ? " · achat" : "")}
              value={money(e.amount)}
            />
            <Text style={s.label}>{day(e.date)} · toucher pour modifier</Text>
          </Pressable>
        ))
      ) : (
        <Text style={s.label}>Aucune dépense sur cette période.</Text>
      )}
    </Page>
  );
}
