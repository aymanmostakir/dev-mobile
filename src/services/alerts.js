import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { low } from "../utils/stock";
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
export async function enableAlerts() {
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync("stock", {
      name: "Stock faible",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  if (!(await Notifications.requestPermissionsAsync()).granted)
    throw Error("Autorisez les notifications dans les réglages du téléphone.");
}
export async function notify(prev, next) {
  if (!next.alerts) return;
  for (const p of next.products) {
    const old = prev.products.find((q) => q.id === p.id);
    if (
      low(p) &&
      (!old || !low(old) || (old.quantity > 0 && p.quantity === 0))
    ) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: p.quantity ? "Stock faible" : "Rupture de stock",
          body: p.name + " · " + p.quantity + " en stock",
        },
        trigger: Platform.OS === "android" ? { channelId: "stock" } : null,
      });
    }
  }
}
