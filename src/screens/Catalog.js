import { PhotoField, Thumb } from "../components/PhotoField";
import Feather from "@expo/vector-icons/Feather";
import React, { useState } from "react";
import { Text, View, FlatList, Pressable, Alert } from "react-native";
import { useStore } from "../context/Store";
import { low, move, category, saveProduct } from "../utils/stock";
import { s, Page, Btn, Field, red, green, Hero, Badge } from "../components/ui";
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
          <Hero
            icon="box"
            label={
              user.online
                ? "STOCK • FIREBASE"
                : user.demo
                  ? "STOCK • DÉMO"
                  : "STOCK LOCAL"
            }
            title={db.name || "Mon inventaire"}
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Actualiser le stock"
                onPress={refresh}
                hitSlop={9}
              >
                <Feather name="refresh-cw" size={19} color="white" />
              </Pressable>
            }
          >
            <View style={s.row}>
              {[
                ["Références", db.products.length],
                [
                  "Stock faible",
                  count - db.products.filter((p) => !p.quantity).length,
                ],
                ["Ruptures", db.products.filter((p) => !p.quantity).length],
              ].map(([label, n], i) => (
                <View key={label} style={{ flex: 1, gap: 3 }}>
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: "800",
                      color: ["white", "#ffe09a", "#ffb9aa"][i],
                    }}
                  >
                    {n}
                  </Text>
                  <Text style={{ color: "#e2f3eb", fontSize: 12 }}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </Hero>
          <View style={s.row}>
            <Btn
              title="+ Produit"
              onPress={() => navigation.navigate("Produit")}
            />
            <Btn
              light={!only}
              title={only ? "Tout afficher" : "À commander · " + count}
              onPress={() => toggle(!only)}
            />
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
        <View style={[s.card, { alignItems: "center" }]}>
          <Feather name="inbox" size={28} color={green} />
          <Text style={s.strong}>
            {!db.products.length
              ? "Votre catalogue est vide"
              : "Aucun résultat"}
          </Text>
          <Text style={s.label}>
            {!db.products.length
              ? "Ajoutez un premier produit."
              : "Modifiez la recherche ou les filtres."}
          </Text>
        </View>
      }
      renderItem={({ item: p }) => (
        <Pressable
          accessibilityRole="button"
          style={s.card}
          onPress={() => navigation.navigate("Stock", { id: p.id })}
        >
          <View style={s.row}>
            <Thumb id={p.photo || db.categoryPhotos?.[p.category]} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.strong}>{p.name}</Text>
              <Text style={[s.label, { fontSize: 12 }]}>
                {p.category || "Sans catégorie"}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end", gap: 5 }}>
              <Badge product={p} />
              <Text style={s.label}>
                {p.price.toFixed(2).replace(".", ",")} MAD
              </Text>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}
export function Categories() {
  const { db, save } = useStore();
  const [old, edit] = useState(""),
    [name, set] = useState("");
  const [photo, setPhoto] = useState(null);
  function reset() {
    setPhoto(null);
    edit("");
    set("");
  }
  return (
    <Page>
      <Hero
        icon="grid"
        label="CLASSEMENT"
        title={db.categories.length + " catégories"}
      />
      <PhotoField value={photo} onChange={setPhoto} />
      <Field
        label={old ? "Modifier " + old : "Nouvelle catégorie"}
        value={name}
        onChangeText={set}
      />
      <Btn
        title={old ? "Enregistrer" : "Ajouter"}
        onPress={() =>
          validate(() => save(category(db, old, name, photo), reset))
        }
      />
      {!!old && <Btn light title="Annuler" onPress={reset} />}
      {db.categories.map((c) => (
        <View key={c} style={s.card}>
          <View style={s.row}>
            <Thumb id={db.categoryPhotos?.[c]} icon="grid" />
            <Text style={[s.strong, { flex: 1 }]}>
              {c} · {db.products.filter((p) => p.category === c).length}{" "}
              produits
            </Text>
          </View>
          <View style={s.row}>
            <Btn
              light
              title="Modifier"
              onPress={() => {
                edit(c);
                setPhoto(
                  Object.hasOwn(db.categoryPhotos || {}, c)
                    ? db.categoryPhotos[c]
                    : null,
                );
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
        barcode: "",
        category: "",
        quantity: "0",
        price: "",
        cost: "",
        min: "3",
      },
  );

  const [adding, show] = useState(false);
  const [newCategory, setCategory] = useState("");
  const [cover, setCover] = useState(null);
  function submit() {
    validate(() => {
      const base = adding ? category(db, "", newCategory, cover) : db;
      const product = adding ? { ...form, category: newCategory.trim() } : form;
      save(saveProduct(base, product), () => navigation.goBack());
    });
  }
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
      <PhotoField
        value={form.photo}
        onChange={(photo) => set((f) => ({ ...f, photo }))}
      />
      {field("name", "Nom du produit")}
      {field("barcode", "Code-barres (facultatif)")}

      <Text style={s.label}>Catégorie</Text>
      {!adding && (
        <Choices
          label="Sans catégorie"
          items={db.categories}
          value={form.category}
          change={(category) => set({ ...form, category })}
        />
      )}
      <Btn
        light
        title={
          adding ? "Choisir une catégorie existante" : "+ Nouvelle catégorie"
        }
        onPress={() => show(!adding)}
      />
      {adding && (
        <View style={s.card}>
          <Field
            label="Nom de la nouvelle catégorie"
            value={newCategory}
            onChangeText={setCategory}
          />
          <PhotoField value={cover} onChange={setCover} />
          <Text style={s.label}>La catégorie sera créée avec le produit.</Text>
        </View>
      )}
      {field("price", "Prix de vente (MAD)", "decimal-pad")}
      {field("cost", "Coût d’achat unitaire (MAD, facultatif)", "decimal-pad")}
      {field("quantity", "Quantité en stock", "number-pad")}
      {field("min", "Seuil d’alerte", "number-pad")}
      <Btn title="Enregistrer" onPress={submit} />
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
      <Thumb size={140} id={p.photo || db.categoryPhotos?.[p.category]} />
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
