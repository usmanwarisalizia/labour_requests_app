import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/**
 * Native push registration (replaces the web-only firebase/messaging
 * getToken/VAPID snippet, which does not run in React Native).
 * Returns the FCM device token to send to your server, or null.
 */
export async function registerForPush(): Promise<string | null> {
  if (Platform.OS === "web" || !Device.isDevice) return null;
  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== "granted") status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== "granted") return null;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", { name: "default", importance: Notifications.AndroidImportance.HIGH });
  }
  try {
    const token = await Notifications.getDevicePushTokenAsync(); // FCM token on Android, APNs on iOS
    return String(token.data);
  } catch {
    return null;
  }
}
