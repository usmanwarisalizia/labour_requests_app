// Web stub — @react-native-firebase/messaging is native-only
const messaging = () => ({
  requestPermission: async () => 0,
  getToken: async () => null,
  onTokenRefresh: () => () => {},
});
messaging.AuthorizationStatus = { AUTHORIZED: 1, PROVISIONAL: 2 };
export default messaging;
