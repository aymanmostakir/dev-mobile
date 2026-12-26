// Écran Ventes : choisir des produits, modifier les quantités, valider la vente.
import React, { useState } from "react";
import { Text, View, FlatList, Pressable, Alert } from "react-native";
import { useStore } from "../context/Store";
import { s, Btn, Field, green, red } from "../components/ui";
import { cartLines, cartTotal, checkout, money } from "../utils/sales";
import { low } from "../utils/stock";
const orange = "#c77a12";
export default function Sale({ navigation }) {
  const { db, save } = useStore();
  // Panier local : { idProduit: quantité }. Rien n'est enregistré avant la validation.
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState("");
  const lines = cartLines(db, cart);
  const total = cartTotal(lines);
  function change(p, delta) {
    const quantity = (cart[p.id] || 0) + delta;
    if (quantity > p.quantity)
      return Alert.alert(
        "Stock insuffisant",
        p.name + " : " + p.quantity + " en stock.",
      );
    const next = { ...cart };
    if (quantity > 0) next[p.id] = quantity;
    else delete next[p.id];
    setCart(next);
  }
  function validate() {
    try {
      const result = checkout(db, cart);
      // Une seule écriture : la vente et toutes les déductions de stock ensemble.
      save(result.db, () => {
        setCart({});
        navigation.navigate("Facture", { id: result.sale.id });
      });
    } catch (e) {
      Alert.alert("Vente impossible", e.message);
    }
  }
  function cancel() {
    Alert.alert(
      "Annuler la vente",
      "Le panier sera vidé. Le stock ne change pas.",
      [
        { text: "Non" },
        {
          text: "Vider le panier",
          style: "destructive",
          onPress: () => setCart({}),
        },
      ],
    );
  }
  const list = db.products.filter((p) =>
    (p.name + " " + p.barcode)
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={list}
      contentContainerStyle={s.page}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={s.row}>
            <Text style={[s.title, { flex: 1 }]}>Panier</Text>
            <Btn
              light
              title="Historique"
              onPress={() => navigation.navigate("Historique")}
            />
          </View>
          <View style={s.card}>
            {lines.length ? (
              lines.map(({ product: p, quantity }) => (
                <View key={p.id} style={s.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.strong}>{p.name}</Text>
                    <Text style={s.label}>
                      {quantity} × {money(p.price)} ={" "}
                      {money(p.price * quantity)}
                    </Text>
                  </View>
                  <Btn light title="−" onPress={() => change(p, -1)} />
                  <Text style={s.strong}>{quantity}</Text>
                  <Btn light title="+" onPress={() => change(p, 1)} />
                </View>
              ))
            ) : (
              <Text style={s.label}>
                Touchez un produit ci-dessous pour l’ajouter.
              </Text>
            )}
            <View style={s.row}>
              <Text style={[s.strong, { flex: 1 }]}>Total</Text>
              <Text style={[s.title, { color: green }]}>{money(total)}</Text>
            </View>
            <Btn
              title="Valider la vente"
              disabled={!lines.length}
              onPress={validate}
            />
            {!!lines.length && (
              <Btn light danger title="Annuler" onPress={cancel} />
            )}
          </View>
          <Field
            label="Ajouter un produit"
            placeholder="Nom ou code-barres"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      }
      ListEmptyComponent={
        <Text style={s.label}>Aucun produit à afficher.</Text>
      }
      renderItem={({ item: p }) => (
        <Pressable
          accessibilityRole="button"
          disabled={!p.quantity}
          style={[s.card, { opacity: p.quantity ? 1 : 0.5 }]}
          onPress={() => change(p, 1)}
        >
          <View style={s.row}>
            <Text style={[s.strong, { flex: 1 }]}>{p.name}</Text>
            <Text
              style={{
                fontWeight: "800",
                color: !p.quantity ? red : low(p) ? orange : green,
              }}
            >
              {p.quantity ? p.quantity + " en stock" : "Rupture"}
            </Text>
          </View>
          <Text style={s.label}>
            {money(p.price)}
            {cart[p.id] ? " · " + cart[p.id] + " dans le panier" : ""}
          </Text>
        </Pressable>
      )}
    />
  );
}
