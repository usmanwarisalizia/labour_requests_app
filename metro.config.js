const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Alias native-only packages to web stubs when bundling for web
const webStubs = path.resolve(__dirname, "web-stubs");
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web") {
    const stubs = {
      "@react-native-firebase/app": path.join(webStubs, "firebase-app.js"),
      "@react-native-firebase/messaging": path.join(webStubs, "firebase-messaging.js"),
      "@sentry/react-native": path.join(webStubs, "sentry-react-native.js"),
      "expo-file-system": path.join(webStubs, "expo-file-system.js"),
      "expo-notifications": path.join(webStubs, "expo-notifications.js"),
    };
    if (stubs[moduleName]) {
      return { filePath: stubs[moduleName], type: "sourceFile" };
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
