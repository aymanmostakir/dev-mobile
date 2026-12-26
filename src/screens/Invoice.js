// Facture d'une vente : lignes aux prix figés et export PDF.
import React, { useState } from "react";
import { Text, View, Alert } from "react-native";
import { useStore } from "../context/Store";
import { s, Page, Btn, green } from "../components/ui";
import { money, day, hour, invoiceNumber } from "../utils/sales";
import { invoiceHtml, sharePdf } from "../services/pdf";
export default function Invoice({ route }) {
  const { db } = useStore();
  const [busy, setBusy] = useState(false);
  const sale = (db.sales || []).find((x) => x.id === route.params.id);
  if (!sale)
    return (
      <Page>
        <Text>Vente introuvable.</Text>
      </Page>
    );
  async function exportPdf() {
    setBusy(true);
    try {
      await sharePdf(invoiceHtml(db.name, sale));
    } catch (e) {
      Alert.alert("Export impossible", e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Page>
      <Text style={s.title}>Facture {invoiceNumber(sale)}</Text>
      <Text style={s.label}>
        {db.name || "Mon commerce"} · {day(sale.date)} à {hour(sale.date)}
      </Text>
      {sale.lines.map((l) => {
        const product = db.products.find((p) => p.id === l.productId);
        return (
          <View key={l.productId} style={s.card}>
            <View style={s.row}>
              <Text style={[s.strong, { flex: 1 }]}>
                {l.name} × {l.quantity}
              </Text>
              <Text style={s.strong}>{money(l.price * l.quantity)}</Text>
            </View>
            <Text style={s.label}>
              {l.quantity} × {money(l.price)} · Stock restant{" "}
              {product ? product.quantity : "—"}
            </Text>
          </View>
        );
      })}
      <View style={[s.card, s.row]}>
        <Text style={[s.strong, { flex: 1 }]}>Payé</Text>
        <Text style={[s.title, { color: green }]}>{money(sale.total)}</Text>
      </View>
      <Btn
        title={busy ? "Génération…" : "Exporter en PDF"}
        disabled={busy}
        onPress={exportPdf}
      />
    </Page>
  );
}
