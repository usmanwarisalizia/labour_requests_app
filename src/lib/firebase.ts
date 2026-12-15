// Native Firebase — requires a dev build (npx expo prebuild + google-services.json).
// Guarded so the module is never imported in Expo Go / web where the native module is absent.
import { Platform } from "react-native";

let _messaging: any = null;
function getMessaging() {
  if (!_messaging) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      _messaging = require("@react-native-firebase/messaging").default;
    } catch {
      return null;
    }
  }
  return _messaging;
}

export async function getFcmToken(): Promise<string | null> {
  if (Platform.OS === "web") return null;
  try {
    const messaging = getMessaging();
    if (!messaging) return null;
    const status = await messaging().requestPermission();
    const ok =
      status === messaging.AuthorizationStatus.AUTHORIZED ||
      status === messaging.AuthorizationStatus.PROVISIONAL;
    if (!ok) return null;
    return await messaging().getToken();
  } catch (e) {
    console.log("FCM token error", e);
    return null;
  }
}

export function onTokenChange(cb: (t: string) => void) {
  if (Platform.OS === "web") return () => {};
  try {
    const messaging = getMessaging();
    if (!messaging) return () => {};
    return messaging().onTokenRefresh(cb);
  } catch {
    return () => {};
  }
}
