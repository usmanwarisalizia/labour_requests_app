# Labour Requests (React Native / Expo)

Frontend for the Al-Noor "Labour Requests" app: project managers request workers, approvers review and decide.
Stack: Expo 52, NativeWind 4, gluestack-ui, lucide-react-native, sonner-native, Reanimated 3, Sentry, Firebase push.

## Run
    npm install --legacy-peer-deps
    cp .env.example .env
    npx expo start        # scan with Expo Go, or press a / i

## Demo accounts (password: password1)
- Project manager: ahmed.raza@alnoorbuild.com
- Approver:        omar.siddiqui@alnoorbuild.com

## Admin email (Formspree)
Every submitted request and every approve/decline posts to https://formspree.io/f/mjyrwobd (set in `.env`),
which emails usmanwaris1999@gmail.com. See `src/lib/formspree.ts`.

## Push notifications
`src/lib/notifications.ts` (expo-notifications) runs in Expo Go builds and returns the device token.
`src/lib/firebase.ts` uses @react-native-firebase/messaging (FCM token + refresh). It needs a dev build
(`npx expo prebuild` / EAS) plus google-services.json and GoogleService-Info.plist from your Firebase console.
The web snippets with `vapidKey` / `getToken(messaging)` are browser-only and do not work in React Native.

## Sentry
Put your DSN in EXPO_PUBLIC_SENTRY_DSN.

## Notes
- No sample requests are bundled: all counts (pending, approved, declined, totals, approval rate) are calculated from the requests you create. Data is saved on the device (AsyncStorage); no backend was requested.
- Edit the project list and labour types (with icons) in `src/lib/data.ts`.
- Project and labour pickers are searchable (project search matches name and location).
- Manager can edit pending requests, edit and resubmit declined ones, and delete any of their own requests (with confirmation).
- Help centre / Contact support opens an email to ahmed.raza@alnoorbuild.com (change `SUPPORT_EMAIL` in `src/lib/data.ts`).
- Font: Inter (`src/lib/font.ts`).
- Photos in the seed data are Unsplash URLs; swap for your own assets.
- Never commit .env, google-services.json or GoogleService-Info.plist.
