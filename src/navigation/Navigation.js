import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text } from "react-native";
import { Catalog, Categories, Product, Stock } from "../screens/Catalog";
import Scanner from "../screens/Scanner";
import { Profile } from "../screens/Account";
import { green, ink } from "../components/ui";
const Tab = createBottomTabNavigator(),
  Stack = createNativeStackNavigator();
const icons = { Produits: "▦", Catégories: "≡", Profil: "◎" };
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 22, color }}>{icons[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Produits" component={Catalog} />
      <Tab.Screen name="Catégories" component={Categories} />
      <Tab.Screen name="Profil" component={Profile} />
    </Tab.Navigator>
  );
}
export default function Navigation() {
  return (
    <NavigationContainer
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: green,
          text: ink,
          background: "#f3f7f5",
        },
      }}
    >
      <Stack.Navigator>
        <Stack.Screen
          name="Accueil"
          component={Tabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Produit" component={Product} />
        <Stack.Screen name="Stock" component={Stock} />
        <Stack.Screen name="Scanner" component={Scanner} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
