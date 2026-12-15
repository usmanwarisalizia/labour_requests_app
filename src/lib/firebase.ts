// Native Firebase (config comes from google-services.json / GoogleService-Info.plist).
// The web `firebase/messaging` + VAPID snippets are browser-only; on React Native
// the equivalent is @react-native-firebase/messaging, used here.
import messaging from "@react-native-firebase/messaging";
import { Platform } from "react-native";

export async function getFcmToken(): Promise<string | null> {
  if (Platform.OS === "web") return null;
  try {
    const status = await messaging().requestPermission();
    const ok = status === messaging.AuthorizationStatus.AUTHORIZED || status === messaging.AuthorizationStatus.PROVISIONAL;
    if (!ok) return null;
    return await messaging().getToken(); // send this to your server
  } catch (e) {
    console.log("FCM token error", e);
    return null;
  }
}

export function onTokenChange(cb: (t: string) => void) {
  if (Platform.OS === "web") return () => {};
  return messaging().onTokenRefresh(cb); // equivalent of onRegistered()
}
