import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Feather from "@expo/vector-icons/Feather";
import { Catalog, Categories, Product, Stock } from "../screens/Catalog";
import { Profile } from "../screens/Account";
import Sale from "../screens/Sale";
import History from "../screens/History";
import Invoice from "../screens/Invoice";
import Report from "../screens/Report";
import Expense from "../screens/Expense";
import { green, ink } from "../components/ui";
const Tab = createBottomTabNavigator(),
  Stack = createNativeStackNavigator();
const icons = {
  Produits: "package",
  Catégories: "grid",
  Ventes: "shopping-bag",
  Bilan: "bar-chart-2",
  Profil: "user",
};
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShadowVisible: false,
        headerTitleAlign: "left",
        headerTitleStyle: { fontWeight: "800", fontSize: 21, color: ink },
        tabBarActiveTintColor: green,
        tabBarInactiveTintColor: "#587070",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, focused }) => (
          <Feather
            name={icons[route.name]}
            color={color}
            size={focused ? 23 : 20}
          />
        ),
      })}
    >
      <Tab.Screen name="Produits" component={Catalog} />
      <Tab.Screen name="Catégories" component={Categories} />
      <Tab.Screen name="Ventes" component={Sale} />
      <Tab.Screen name="Bilan" component={Report} />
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
        <Stack.Screen name="Historique" component={History} />
        <Stack.Screen name="Facture" component={Invoice} />
        <Stack.Screen name="Dépense" component={Expense} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
