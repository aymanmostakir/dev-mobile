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
export const green = "#096652",
  ink = "#142f35",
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
    padding: 16,
    borderRadius: 18,
    backgroundColor: "white",
    gap: 9,
    borderWidth: 1,
    borderColor: "#dee7e4",
  },
  title: { fontSize: 27, fontWeight: "800", color: ink, letterSpacing: -0.6 },
  strong: { fontSize: 17, fontWeight: "700", color: ink },
  label: { color: "#496361", fontSize: 14, fontWeight: "600" },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#bfceca",
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 48,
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
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={s.input}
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
        opacity: disabled || pressed ? 0.55 : 1,
        paddingHorizontal: 14,
        minHeight: 44,
        justifyContent: "center",
        borderRadius: 13,
        backgroundColor: light ? "#e2eeea" : color,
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
