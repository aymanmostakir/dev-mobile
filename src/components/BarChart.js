// Graphique en barres simple, construit avec des View (aucune bibliothèque).
import React from "react";
import { View, Text } from "react-native";
import { green, ink } from "./ui";
export default function BarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6 }}>
      {data.map((d) => (
        <View key={d.label} style={{ flex: 1, alignItems: "center", gap: 4 }}>
          <Text style={{ fontSize: 10, color: ink }}>
            {d.value ? Math.round(d.value) : ""}
          </Text>
          <View
            style={{
              width: "70%",
              height: 4 + (d.value / max) * 110,
              borderRadius: 6,
              backgroundColor: d.value ? green : "#dee7e4",
            }}
          />
          <Text style={{ fontSize: 10, color: "#496361" }}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}
