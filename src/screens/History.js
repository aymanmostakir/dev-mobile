// Historique des ventes : recherche par date (ex. 26/12) ou numéro de facture.
import React, { useState } from "react";
import { Text, View, FlatList, Pressable } from "react-native";
import { useStore } from "../context/Store";
import { s, Field, green } from "../components/ui";
import { money, day, hour, invoiceNumber, round } from "../utils/sales";
export default function History({ navigation }) {
  const { db } = useStore();
  const [search, setSearch] = useState("");
  const q = search.trim();
  const list = (db.sales || []).filter(
    (sale) => day(sale.date).includes(q) || invoiceNumber(sale).includes(q),
  );
  const total = round(list.reduce((t, sale) => t + sale.total, 0));
  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={list}
      keyExtractor={(sale) => sale.id}
      contentContainerStyle={s.page}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <Field
            label="Rechercher une date ou une facture"
            placeholder="Exemple : 26/12/2026 ou 26/12"
            keyboardType="numbers-and-punctuation"
            value={search}
            onChangeText={setSearch}
          />
          <Text style={s.label}>
            {list.length} vente(s) · {money(total)}
          </Text>
        </View>
      }
      ListEmptyComponent={<Text style={s.label}>Aucune vente trouvée.</Text>}
      renderItem={({ item: sale }) => (
        <Pressable
          accessibilityRole="button"
          style={s.card}
          onPress={() => navigation.navigate("Facture", { id: sale.id })}
        >
          <View style={s.row}>
            <Text style={[s.strong, { flex: 1 }]}>
              Facture {invoiceNumber(sale)}
            </Text>
            <Text style={{ fontWeight: "800", color: green }}>
              {money(sale.total)}
            </Text>
          </View>
          <Text style={s.label}>
            {day(sale.date)} à {hour(sale.date)} ·{" "}
            {sale.lines.reduce((n, l) => n + l.quantity, 0)} article(s)
          </Text>
        </Pressable>
      )}
    />
  );
}
