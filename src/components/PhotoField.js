import React, { useState, useEffect } from "react";
import { View, Text, Image, Alert, ActivityIndicator } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import * as Picker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { useStore } from "../context/Store";
import { photo } from "../services/photos";
import { Btn, s, green } from "./ui";
export function Thumb({ id, size = 48, icon = "package" }) {
  const { user } = useStore();
  const [image, set] = useState(null);
  useEffect(() => {
    let active = true;
    photo(user, id)
      .then((uri) => {
        if (active) set({ uri, id });
      })
      .catch(() => {
        if (active) set(null);
      });
    return () => {
      active = false;
    };
  }, [user, id]);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: Math.min(20, size / 4),
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: "#e5f2ed",
      }}
    >
      {image?.id === id && image?.uri ? (
        <Image
          source={{ uri: image.uri }}
          style={{ width: size, height: size }}
          resizeMode="cover"
          onError={() => set(null)}
        />
      ) : (
        <Feather name={icon} size={22} color={green} />
      )}
    </View>
  );
}
export function PhotoField({ value, onChange }) {
  const [busy, set] = useState(false);
  async function pick() {
    set(true);
    try {
      const result = await Picker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      if (result.canceled) return;
      const { uri, width, height } = result.assets[0];
      const resize = width > height ? { width: 480 } : { height: 480 };
      const jpg = await manipulateAsync(uri, [{ resize }], {
        format: SaveFormat.JPEG,
        compress: 0.75,
        base64: true,
      });
      if (!jpg.base64 || jpg.base64.length > 690000) throw Error();
      onChange("data:image/jpeg;base64," + jpg.base64);
    } catch {
      Alert.alert(
        "Image indisponible",
        "Vérifiez l’accès aux photos ou choisissez une autre image.",
      );
    } finally {
      set(false);
    }
  }
  return (
    <View style={[s.card, s.row]}>
      <Thumb size={80} id={value} icon="image" />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={s.label}>Photo facultative</Text>
        {busy ? (
          <ActivityIndicator color={green} />
        ) : (
          <Btn
            light
            title={value ? "Remplacer" : "Choisir une image"}
            onPress={pick}
          />
        )}
        {!!value && !busy && (
          <Btn light danger title="Retirer" onPress={() => onChange(null)} />
        )}
      </View>
    </View>
  );
}
