import "./global.css";
import { applyFont } from "./src/lib/font";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { GluestackUIProvider } from "@gluestack-ui/themed";
import { config } from "@gluestack-ui/config";
import { Toaster } from "sonner-native";
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import * as SplashScreen from "expo-splash-screen";
import { Bell, ClipboardList, LayoutGrid, List, User } from "lucide-react-native";
import { AppProvider, useApp } from "./src/lib/store";
import { Sentry } from "./src/lib/sentry";
import Login from "./src/screens/Auth";
import Account from "./src/screens/Account";
import { Home, NewRequest, Success } from "./src/screens/Manager";
import { Overview, AllRequests, Review } from "./src/screens/Approver";
import { Details, Notifications } from "./src/screens/Shared";

SplashScreen.preventAutoHideAsync().catch(() => {});
applyFont();
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const tabOpts = (Icon: any) => ({ tabBarIcon: ({ color }: any) => <Icon size={22} color={color} /> });
const screenOpts: any = { headerShown: false, tabBarActiveTintColor: "#2563EB", tabBarInactiveTintColor: "#475569", tabBarLabelStyle: { fontSize: 11, fontWeight: "500" }, tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6 } };

const ManagerTabs = () => (
  <Tab.Navigator screenOptions={screenOpts}>
    <Tab.Screen name="Requests" component={Home} options={tabOpts(ClipboardList)} />
    <Tab.Screen name="Notifications" component={Notifications} options={tabOpts(Bell)} />
    <Tab.Screen name="Account" component={Account} options={tabOpts(User)} />
  </Tab.Navigator>
);
const ApproverTabs = () => (
  <Tab.Navigator screenOptions={screenOpts}>
    <Tab.Screen name="Overview" component={Overview} options={tabOpts(LayoutGrid)} />
    <Tab.Screen name="All requests" component={AllRequests} options={tabOpts(List)} />
    <Tab.Screen name="Account" component={Account} options={tabOpts(User)} />
  </Tab.Navigator>
);

function Routes() {
  const { user } = useApp();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? <Stack.Screen name="Login" component={Login} /> : (
        <>
          <Stack.Screen name="Main" component={user.role === "manager" ? ManagerTabs : ApproverTabs} />
          <Stack.Screen name="Notifications" component={Notifications} />
          <Stack.Screen name="Details" component={Details} />
          <Stack.Screen name="NewRequest" component={NewRequest} options={{ presentation: "modal" }} />
          <Stack.Screen name="Success" component={Success} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Review" component={Review} />
        </>
      )}
    </Stack.Navigator>
  );
}

function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  React.useEffect(() => { if (fontsLoaded) SplashScreen.hideAsync().catch(() => {}); }, [fontsLoaded]);
  if (!fontsLoaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GluestackUIProvider config={config}>
          <AppProvider>
            <NavigationContainer>
              <StatusBar style="dark" />
              <Routes />
            </NavigationContainer>
            <Toaster />
          </AppProvider>
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
export default Sentry.wrap(App);
