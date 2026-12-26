import React, { useState } from "react";
import { Text, View, FlatList, Pressable, Alert } from "react-native";
import { useStore } from "../context/Store";
import { low, move, category, saveProduct } from "../utils/stock";
import { s, Page, Btn, Field, red, green } from "../components/ui";
function validate(fn) {
  try {
    fn();
  } catch (e) {
    Alert.alert("Vérifiez les champs", e.message);
  }
}
function confirm(message, fn) {
  Alert.alert("Confirmer la suppression", message, [
    { text: "Annuler" },
    { text: "Supprimer", style: "destructive", onPress: fn },
  ]);
}
function Choices({ items, value, change, label }) {
  return (
    <View style={s.row}>
      {["", ...items].map((c) => (
        <Btn
          key={c}
          light={value !== c}
          title={c || label}
          onPress={() => change(c)}
        />
      ))}
    </View>
  );
}
export function Catalog({ navigation }) {
  const { db, user, refresh } = useStore();
  const [search, query] = useState(""),
    [filter, choose] = useState(""),
    [only, toggle] = useState(false);
  const active = db.categories.includes(filter) ? filter : "";
  const list = db.products.filter(
    (p) =>
      (!active || active === p.category) &&
      (!only || low(p)) &&
      (p.name + " " + p.barcode)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const count = db.products.filter(low).length;
  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={list}
      contentContainerStyle={s.page}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View
            style={[s.card, { backgroundColor: "#103c39", borderWidth: 0 }]}
          >
            <Text style={{ color: "#a3efd1", fontWeight: "700" }}>
              {user.demo ? "DÉMO LOCALE" : "STOCKPILOT"}
            </Text>
            <Text style={[s.title, { color: "white" }]}>
              {db.name || "Mon stock"}
            </Text>
            <Text style={{ color: "white" }}>
              {db.products.length} références ·{" "}
              {db.products.filter((p) => !p.quantity).length} en rupture
            </Text>
            <Btn
              light
              title={
                only
                  ? "Afficher tout le stock"
                  : "À réapprovisionner  ·  " + count
              }
              onPress={() => toggle(!only)}
            />
          </View>
          <View style={s.row}>
            <Btn
              title="+ Produit"
              onPress={() => navigation.navigate("Produit")}
            />
            <Btn
              light
              title="Scanner"
              onPress={() => navigation.navigate("Scanner")}
            />
            <Btn light title="Actualiser" onPress={refresh} />
          </View>
          <Field
            label="Recherche"
            placeholder="Nom ou code-barres"
            value={search}
            onChangeText={query}
          />
          <Choices
            label="Tout"
            items={db.categories}
            value={active}
            change={choose}
          />
        </View>
      }
      ListEmptyComponent={
        <Text style={s.label}>Aucun produit à afficher.</Text>
      }
      renderItem={({ item: p }) => (
        <Pressable
          accessibilityRole="button"
          style={s.card}
          onPress={() => navigation.navigate("Stock", { id: p.id })}
        >
          <View style={s.row}>
            <Text style={[s.strong, { flex: 1 }]}>{p.name}</Text>
            <Text style={{ fontWeight: "800", color: low(p) ? red : green }}>
              {p.quantity
                ? (low(p) ? "Faible · " : "En stock · ") + p.quantity
                : "Rupture"}
            </Text>
          </View>
          <Text style={s.label}>
            {p.category || "Sans catégorie"} · {p.price.toFixed(2)} MAD
          </Text>
        </Pressable>
      )}
    />
  );
}
export function Categories() {
  const { db, save } = useStore();
  const [old, edit] = useState(""),
    [name, set] = useState("");
  function reset() {
    edit("");
    set("");
  }
  return (
    <Page>
      <Field
        label={old ? "Renommer " + old : "Nouvelle catégorie"}
        value={name}
        onChangeText={set}
      />
      <Btn
        title={old ? "Enregistrer" : "Ajouter"}
        onPress={() => validate(() => save(category(db, old, name), reset))}
      />
      {!!old && <Btn light title="Annuler" onPress={reset} />}
      {db.categories.map((c) => (
        <View key={c} style={s.card}>
          <Text style={s.strong}>
            {c} · {db.products.filter((p) => p.category === c).length}
          </Text>
          <View style={s.row}>
            <Btn
              light
              title="Renommer"
              onPress={() => {
                edit(c);
                set(c);
              }}
            />
            <Btn
              light
              danger
              title="Supprimer"
              onPress={() =>
                confirm(
                  c + " sera supprimée. Les produits seront conservés.",
                  () => save(category(db, c, null), reset),
                )
              }
            />
          </View>
        </View>
      ))}
    </Page>
  );
}
export function Product({ route, navigation }) {
  const { db, save } = useStore();
  const [form, set] = useState(
    () =>
      db.products.find((p) => p.id === route.params?.id) || {
        name: "",
        barcode: route.params?.barcode || "",
        category: "",
        quantity: "0",
        price: "",
        cost: "",
        min: "3",
      },
  );
  React.useEffect(() => {
    if (route.params?.scan)
      set((f) => ({ ...f, barcode: route.params.scan.code }));
  }, [route.params?.scan]);
  const field = (key, label, keyboardType = "default") => (
    <Field
      label={label}
      keyboardType={keyboardType}
      value={String(form[key] ?? "")}
      onChangeText={(v) => set({ ...form, [key]: v })}
    />
  );
  return (
    <Page>
      {field("name", "Nom du produit")}
      {field("barcode", "Code-barres (facultatif)")}
      <Btn
        light
        title="Lire avec la caméra"
        onPress={() => navigation.navigate("Scanner", { editing: true })}
      />
      <Text style={s.label}>Catégorie</Text>
      <Choices
        label="Sans catégorie"
        items={db.categories}
        value={form.category}
        change={(category) => set({ ...form, category })}
      />
      {field("price", "Prix de vente (MAD)", "decimal-pad")}
      {field("cost", "Coût d’achat unitaire (MAD, facultatif)", "decimal-pad")}
      {field("quantity", "Quantité en stock", "number-pad")}
      {field("min", "Seuil d’alerte", "number-pad")}
      <Btn
        title="Enregistrer"
        onPress={() =>
          validate(() => save(saveProduct(db, form), () => navigation.goBack()))
        }
      />
    </Page>
  );
}
export function Stock({ route, navigation }) {
  const { db, save } = useStore();
  const p = db.products.find((p) => p.id === route.params.id);
  const [amount, set] = useState("1");
  if (!p)
    return (
      <Page>
        <Text>Produit supprimé.</Text>
      </Page>
    );
  const adjust = (sign) =>
    validate(() => save(move(db, p, amount, sign), () => set("1")));
  return (
    <Page>
      <Text style={s.title}>{p.name}</Text>
      <Text style={s.label}>
        {p.category || "Sans catégorie"} · {p.price.toFixed(2)} MAD
      </Text>
      <Text>Code-barres · {p.barcode || "Non renseigné"}</Text>
      <View style={s.card}>
        <Text style={[s.title, { color: low(p) ? red : green }]}>
          {p.quantity} en stock
        </Text>
        <Text style={s.label}>Seuil d’alerte · {p.min}</Text>
        <Field
          label="Quantité à ajouter ou retirer"
          keyboardType="number-pad"
          value={amount}
          onChangeText={set}
        />
        <View style={s.row}>
          <Btn title="+ Entrée" onPress={() => adjust(1)} />
          <Btn light title="− Sortie" onPress={() => adjust(-1)} />
        </View>
      </View>
      <Btn
        light
        title="Modifier le produit"
        onPress={() => navigation.navigate("Produit", { id: p.id })}
      />
      <Btn
        light
        danger
        title="Supprimer"
        onPress={() =>
          confirm(p.name, () =>
            save(
              { ...db, products: db.products.filter((q) => q.id !== p.id) },
              () => navigation.goBack(),
            ),
          )
        }
      />
    </Page>
  );
}
