import Feather from "@expo/vector-icons/Feather";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Text,
  TextInput,
  Pressable,
  ScrollView,
  View,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
export const green = "#006858",
  ink = "#102F34",
  red = "#ac372c";
export const s = StyleSheet.create({
  page: {
    padding: 18,
    gap: 14,
    alignSelf: "center",
    width: "100%",
    maxWidth: 740,
    paddingBottom: 48,
  },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 9 },
  card: {
    padding: 17,
    boxShadow: "0px 3px 10px rgba(16,47,52,0.045)",
    borderRadius: 18,
    backgroundColor: "white",
    gap: 12,
    borderWidth: 1,
    borderColor: "#DBE7E5",
  },
  title: { fontSize: 28, fontWeight: "800", color: ink, letterSpacing: -0.6 },
  strong: { fontSize: 16, fontWeight: "700", color: ink },
  label: { color: "#496361", fontSize: 14, fontWeight: "600" },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cededb",
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 50,
    fontSize: 16,
    color: ink,
  },
});
export function Page({ children }) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.page}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Field({ label, ...props }) {
  const [focus, setFocus] = React.useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={[s.input, focus && { borderColor: green, borderWidth: 2 }]}
        autoCapitalize="none"
        placeholderTextColor="#68817d"
        {...props}
      />
    </View>
  );
}
export function Btn({ title, onPress, light, danger, disabled }) {
  const color = danger ? red : green;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        paddingHorizontal: 14,
        minHeight: 44,
        justifyContent: "center",
        borderRadius: 13,
        flexShrink: 1,
        backgroundColor: light ? (danger ? "#ffebe9" : "#deefea") : color,
      })}
    >
      <Text
        style={{
          textAlign: "center",
          color: light ? color : "white",
          fontWeight: "700",
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Hero({ icon, label, title, children, action }) {
  return (
    <LinearGradient
      colors={["#102f39", "#075247", "#087463"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 24, padding: 20, gap: 13, overflow: "hidden" }}
    >
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          right: -65,
          top: -92,
          width: 230,
          height: 230,
          borderRadius: 115,
          borderWidth: 32,
          borderColor: "#ffffff09",
        }}
      />
      <View style={s.row}>
        <Feather name={icon} size={20} color="#bcf9d6" />
        <Text
          style={{
            flex: 1,
            color: "#bcf9d6",
            fontWeight: "800",
            fontSize: 12,
            letterSpacing: 1.3,
          }}
        >
          {label}
        </Text>
        {action}
      </View>
      <Text style={[s.title, { color: "white" }]}>{title}</Text>
      {children}
    </LinearGradient>
  );
}
export function Badge({ product: p }) {
  const tone =
    p.quantity === 0
      ? ["#ffe9e6", red, "Rupture"]
      : p.quantity <= p.min
        ? ["#fff2d6", "#874608", "Faible · " + p.quantity]
        : ["#e0f6ec", green, "Stock · " + p.quantity];
  return (
    <View
      style={{
        backgroundColor: tone[0],
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
      }}
    >
      <Text style={{ color: tone[1], fontSize: 12, fontWeight: "700" }}>
        {tone[2]}
      </Text>
    </View>
  );
}
